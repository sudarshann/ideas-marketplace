import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { verifyPaymentSignature } from "@/lib/razorpay";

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
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
      body as {
        razorpay_order_id?: string;
        razorpay_payment_id?: string;
        razorpay_signature?: string;
      };

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json(
        { error: "Missing payment verification fields" },
        { status: 400 }
      );
    }

    // Verify the signature (works for both real and mock)
    const isValid = verifyPaymentSignature({
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    });

    if (!isValid) {
      return NextResponse.json(
        { error: "Invalid payment signature" },
        { status: 400 }
      );
    }

    // Fetch the transaction
    const { data: transaction, error: txError } = await supabase
      .from("transactions")
      .select("id, idea_id, seller_id, seller_amount_paise, status")
      .eq("razorpay_order_id", razorpay_order_id)
      .eq("buyer_id", user.id)
      .single();

    if (txError || !transaction) {
      return NextResponse.json(
        { error: "Transaction not found" },
        { status: 404 }
      );
    }

    if (transaction.status === "captured") {
      return NextResponse.json({ success: true, alreadyCaptured: true });
    }

    const adminClient = createAdminClient();
    // Update transaction status
    const { error: updateError } = await adminClient
      .from("transactions")
      .update({
        status: "captured",
        razorpay_payment_id,
        razorpay_payload: body,
        updated_at: new Date().toISOString(),
      })
      .eq("id", transaction.id);

    if (updateError) {
      console.error("Failed to update transaction:", updateError);
      return NextResponse.json(
        { error: "Failed to update transaction" },
        { status: 500 }
      );
    }

    // Insert purchase record
    const { error: purchaseError } = await adminClient
      .from("purchases")
      .insert({
        buyer_id: user.id,
        idea_id: transaction.idea_id,
        transaction_id: transaction.id,
      });

    if (purchaseError) {
      console.error("Failed to create purchase:", purchaseError);
    }

    // Fire-and-forget notification (don't block response)
    try {
      const { notifyPaymentComplete } = await import(
        "@/lib/notifications/create-notification"
      );
      if (transaction.seller_id) {
        notifyPaymentComplete(user.id, transaction.seller_id, "an idea").catch(
          (err: unknown) => console.error("Notification error:", err)
        );
      }
    } catch {
      // Notification system unavailable — not critical
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Verify payment error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
