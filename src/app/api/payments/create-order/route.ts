import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createOrder } from "@/lib/razorpay";
import { isMockMode } from "@/lib/razorpay/client";

const PLATFORM_FEE_PERCENT = 10;

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { ideaId } = body as { ideaId?: string };

    if (!ideaId) {
      return NextResponse.json(
        { error: "ideaId is required" },
        { status: 400 }
      );
    }

    // Fetch the idea and verify it's available for purchase
    const { data: idea, error: ideaError } = await supabase
      .from("ideas")
      .select("id, seller_id, price_paise, title, status")
      .eq("id", ideaId)
      .single();

    if (ideaError || !idea) {
      return NextResponse.json({ error: "Idea not found" }, { status: 404 });
    }

    if (idea.status !== "published") {
      return NextResponse.json(
        { error: "Idea is not available for purchase" },
        { status: 400 }
      );
    }

    if (idea.seller_id === user.id) {
      return NextResponse.json(
        { error: "You cannot purchase your own idea" },
        { status: 400 }
      );
    }

    // Check if already purchased
    const { data: existing } = await supabase
      .from("purchases")
      .select("id")
      .eq("buyer_id", user.id)
      .eq("idea_id", ideaId)
      .maybeSingle();

    if (existing) {
      return NextResponse.json(
        { error: "You have already purchased this idea" },
        { status: 400 }
      );
    }

    // Create order (real or mock)
    const order = await createOrder({
      amount: idea.price_paise,
      currency: "INR",
      receipt: `idea_${ideaId.slice(0, 8)}_${Date.now()}`,
      notes: { idea_id: ideaId, buyer_id: user.id },
    });

    // Calculate platform fee and seller amount
    const platformFee = Math.round(
      (idea.price_paise * PLATFORM_FEE_PERCENT) / 100
    );
    const sellerAmount = idea.price_paise - platformFee;

    // Insert pending transaction
    const adminClient = createAdminClient();
    const { error: txError } = await adminClient.from("transactions").insert({
      buyer_id: user.id,
      idea_id: ideaId,
      seller_id: idea.seller_id,
      razorpay_order_id: order.id,
      amount_paise: idea.price_paise,
      platform_fee_paise: platformFee,
      seller_amount_paise: sellerAmount,
      status: "created",
      currency: "INR",
    });

    if (txError) {
      console.error("Failed to insert transaction:", txError);
      return NextResponse.json(
        { error: "Failed to create transaction" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      orderId: order.id,
      amount: idea.price_paise,
      currency: "INR",
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ?? "mock_key",
      mockMode: isMockMode,
    });
  } catch (error) {
    console.error("Create order error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
