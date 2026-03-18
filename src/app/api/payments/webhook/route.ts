import { NextRequest, NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "node:crypto";
import { createAdminClient } from "@/lib/supabase/admin";
import { notifyPaymentComplete } from "@/lib/notifications/create-notification";

/**
 * Razorpay webhook handler for async payment events.
 * Uses the service role client to bypass RLS since webhooks
 * are server-to-server calls with no user session.
 */
export async function POST(request: NextRequest) {
  try {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
    if (!secret) {
      console.error("Missing RAZORPAY_WEBHOOK_SECRET");
      return NextResponse.json(
        { error: "Webhook not configured" },
        { status: 500 }
      );
    }

    const rawBody = await request.text();
    const signature = request.headers.get("x-razorpay-signature");

    if (!signature) {
      return NextResponse.json(
        { error: "Missing signature" },
        { status: 400 }
      );
    }

    // Verify webhook signature
    const expected = createHmac("sha256", secret)
      .update(rawBody)
      .digest("hex");

    const isValid = timingSafeEqual(
      Buffer.from(expected),
      Buffer.from(signature)
    );

    if (!isValid) {
      return NextResponse.json(
        { error: "Invalid signature" },
        { status: 400 }
      );
    }


    const payload = JSON.parse(rawBody);
    const event = payload.event as string;

    if (event === "payment.captured") {
      await handlePaymentCaptured(payload);
    } else if (event === "payment.failed") {
      await handlePaymentFailed(payload);
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Webhook error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

async function handlePaymentCaptured(payload: Record<string, unknown>) {
  const supabase = createAdminClient();
  const payment = (payload.payload as Record<string, unknown>)?.payment as
    | Record<string, unknown>
    | undefined;
  const entity = (payment?.entity as Record<string, unknown>) ?? {};

  const orderId = entity.order_id as string;
  const paymentId = entity.id as string;

  if (!orderId) return;

  const { data: transaction } = await supabase
    .from("transactions")
    .select("id, idea_id, buyer_id, seller_id, seller_amount_paise, status, ideas(title)")
    .eq("razorpay_order_id", orderId)
    .single();

  if (!transaction || transaction.status === "captured") return;

  // Update transaction to captured
  await supabase
    .from("transactions")
    .update({
      status: "captured",
      razorpay_payment_id: paymentId,
      razorpay_payload: payload,
      updated_at: new Date().toISOString(),
    })
    .eq("id", transaction.id);

  // Insert purchase record (ignore duplicate errors)
  await supabase.from("purchases").upsert(
    {
      buyer_id: transaction.buyer_id,
      idea_id: transaction.idea_id,
      transaction_id: transaction.id,
    },
    { onConflict: "buyer_id,idea_id" }
  );

  // Credit seller balance
  if (transaction.seller_id && transaction.seller_amount_paise) {
    await supabase.rpc("increment_balance", {
      user_id: transaction.seller_id,
      amount: transaction.seller_amount_paise,
    });
  }

  // Notify buyer and seller
  const ideaTitle =
    (transaction.ideas as unknown as { title: string } | null)?.title ??
    "an idea";
  if (transaction.buyer_id && transaction.seller_id) {
    await notifyPaymentComplete(
      transaction.buyer_id,
      transaction.seller_id,
      ideaTitle,
    );
  }
}

async function handlePaymentFailed(payload: Record<string, unknown>) {
  const supabase = createAdminClient();
  const payment = (payload.payload as Record<string, unknown>)?.payment as
    | Record<string, unknown>
    | undefined;
  const entity = (payment?.entity as Record<string, unknown>) ?? {};

  const orderId = entity.order_id as string;
  if (!orderId) return;

  await supabase
    .from("transactions")
    .update({
      status: "failed",
      razorpay_payload: payload,
      updated_at: new Date().toISOString(),
    })
    .eq("razorpay_order_id", orderId);
}
