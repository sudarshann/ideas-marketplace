import crypto from "crypto";

export interface VerifyPaymentParams {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

export function verifyPaymentSignature({
  razorpay_order_id,
  razorpay_payment_id,
  razorpay_signature,
}: VerifyPaymentParams): boolean {
  const secret = process.env.RAZORPAY_KEY_SECRET;

  // Mock mode: accept mock signatures
  if (!secret) {
    return (
      razorpay_order_id.startsWith("order_mock_") &&
      razorpay_payment_id.startsWith("pay_mock_") &&
      razorpay_signature === "mock_signature"
    );
  }

  const body = `${razorpay_order_id}|${razorpay_payment_id}`;

  const expectedSignature = crypto
    .createHmac("sha256", secret)
    .update(body)
    .digest("hex");

  return crypto.timingSafeEqual(
    Buffer.from(expectedSignature),
    Buffer.from(razorpay_signature)
  );
}
