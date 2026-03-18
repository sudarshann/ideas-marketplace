import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  parseCSV,
  validateRow,
  REQUIRED_COLUMNS,
  type RowError,
} from "@/lib/csv/parse-csv";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Verify enterprise account
    const { data: enterprise } = await supabase
      .from("enterprise_accounts")
      .select("id")
      .eq("profile_id", user.id)
      .single();

    if (!enterprise) {
      return NextResponse.json(
        { error: "Enterprise account required" },
        { status: 403 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file || !file.name.endsWith(".csv")) {
      return NextResponse.json(
        { error: "A valid CSV file is required" },
        { status: 400 }
      );
    }

    const text = await file.text();
    const rows = parseCSV(text);

    if (rows.length < 2) {
      return NextResponse.json(
        { error: "CSV must have a header row and at least one data row" },
        { status: 400 }
      );
    }

    const headers = rows[0].map((h) => h.toLowerCase().replace(/\s+/g, "_"));
    const missing = REQUIRED_COLUMNS.filter((c) => !headers.includes(c));
    if (missing.length > 0) {
      return NextResponse.json(
        { error: `Missing columns: ${missing.join(", ")}` },
        { status: 400 }
      );
    }

    const dataRows = rows.slice(1);
    const records = dataRows.map((row) => {
      const record: Record<string, string> = {};
      headers.forEach((h, i) => {
        record[h] = row[i] ?? "";
      });
      return record;
    });

    const rowErrors: RowError[] = [];
    const validIdeas: Array<{
      seller_id: string;
      title: string;
      title_ta: string;
      description: string;
      description_ta: string;
      classification: string;
      category: string;
      price: number;
      currency: string;
      status: string;
    }> = [];

    records.forEach((record, i) => {
      const err = validateRow(record, i);
      if (err) {
        rowErrors.push(err);
      } else {
        validIdeas.push({
          seller_id: user.id,
          title: record.title,
          title_ta: record.title_ta || "",
          description: record.description,
          description_ta: record.description_ta || "",
          classification: record.classification,
          category: record.category,
          price: Number(record.price),
          currency: "INR",
          status: "draft",
        });
      }
    });

    let insertedCount = 0;
    if (validIdeas.length > 0) {
      const { data, error } = await supabase
        .from("ideas")
        .insert(validIdeas)
        .select("id");

      if (error) {
        return NextResponse.json(
          { error: `Database error: ${error.message}` },
          { status: 500 }
        );
      }
      insertedCount = data?.length ?? 0;
    }

    return NextResponse.json({
      total: records.length,
      success: insertedCount,
      errors: rowErrors.length,
      rowErrors,
    });
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
