import Razorpay from "razorpay";

const hasKeys = process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET;

export const isMockMode = !hasKeys;

export const razorpay = hasKeys
  ? new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID!,
      key_secret: process.env.RAZORPAY_KEY_SECRET!,
    })
  : (null as unknown as Razorpay);
