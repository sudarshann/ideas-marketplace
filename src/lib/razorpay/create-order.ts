import { razorpay, isMockMode } from "./client";
import crypto from "crypto";

export interface CreateOrderParams {
  /** Amount in paise (e.g. 50000 = ₹500) */
  amount: number;
  /** Currency code, defaults to INR */
  currency?: string;
  /** Unique receipt identifier for this order */
  receipt: string;
  /** Optional notes to attach to the order */
  notes?: Record<string, string>;
}

export interface RazorpayOrder {
  id: string;
  entity: string;
  amount: number;
  amount_paid: number;
  amount_due: number;
  currency: string;
  receipt: string;
  status: string;
  created_at: number;
}

export async function createOrder({
  amount,
  currency = "INR",
  receipt,
  notes,
}: CreateOrderParams): Promise<RazorpayOrder> {
  if (!Number.isInteger(amount) || amount <= 0) {
    throw new Error("Amount must be a positive integer (in paise)");
  }

  if (!receipt) {
    throw new Error("Receipt is required");
  }

  if (isMockMode) {
    const mockId = `order_mock_${crypto.randomBytes(8).toString("hex")}`;
    return {
      id: mockId,
      entity: "order",
      amount,
      amount_paid: 0,
      amount_due: amount,
      currency,
      receipt,
      status: "created",
      created_at: Math.floor(Date.now() / 1000),
    };
  }

  const order = await razorpay.orders.create({
    amount,
    currency,
    receipt,
    ...(notes && { notes }),
  });

  return order as unknown as RazorpayOrder;
}
