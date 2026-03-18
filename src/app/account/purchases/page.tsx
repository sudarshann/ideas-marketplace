"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useTranslation } from "@/hooks/use-translation";
import { createClient } from "@/lib/supabase/client";
import type { TransactionStatus } from "@/types";

interface PurchaseRow {
  id: string;
  purchased_at: string;
  idea: { id: string; title: string; price_paise: number } | null;
  transaction: { id: string; status: TransactionStatus; razorpay_payment_id: string | null } | null;
}

const STATUS_VARIANT: Record<TransactionStatus, "default" | "secondary" | "destructive" | "outline"> = {
  created: "outline",
  captured: "default",
  failed: "destructive",
  refunded: "secondary",
};

export default function PurchasesPage() {
  const { t } = useTranslation();
  const [purchases, setPurchases] = useState<PurchaseRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        setLoading(false);
        return;
      }

      const { data } = await supabase
        .from("purchases")
        .select("id, purchased_at, idea:ideas(id, title, price_paise), transaction:transactions(id, status, razorpay_payment_id)")
        .eq("buyer_id", user.id)
        .order("purchased_at", { ascending: false });

      setPurchases((data as PurchaseRow[] | null) ?? []);
      setLoading(false);
    }

    load();
  }, []);


  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-muted-foreground">
        Loading…
      </div>
    );
  }

  return (
    <div className="max-w-3xl space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">
        {t("purchases.pageTitle")}
      </h1>

      {purchases.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <ShoppingBag className="size-10 text-muted-foreground" />
            <p className="text-muted-foreground">{t("purchases.empty")}</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {purchases.map((p) => (
            <Card key={p.id} className="cursor-pointer transition-shadow hover:shadow-md">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-base font-medium">
                  {p.idea ? (
                    <Link href={`/marketplace/${p.idea.id}`} className="hover:underline">
                      {p.idea.title}
                    </Link>
                  ) : (
                    "Idea unavailable"
                  )}
                </CardTitle>
                {p.transaction && (
                  <Badge variant={STATUS_VARIANT[p.transaction.status]}>
                    {t(`purchases.status.${p.transaction.status}` as Parameters<typeof t>[0])}
                  </Badge>
                )}
              </CardHeader>
              <CardContent className="flex items-center justify-between text-sm text-muted-foreground">
                <span>
                  {new Date(p.purchased_at).toLocaleDateString()}
                </span>
                {p.idea && (
                  <span className="font-medium text-foreground">
                    ₹{(p.idea.price_paise / 100).toLocaleString("en-IN")}
                  </span>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
