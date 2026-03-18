"use client";

import { useCallback, useEffect, useRef, useState } from "react";

declare global {
  interface Window {
    Razorpay: new (options: RazorpayOptions) => RazorpayInstance;
  }
}

export interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description?: string;
  order_id: string;
  prefill?: { name?: string; email?: string; contact?: string };
  theme?: { color?: string };
  handler: (response: RazorpayResponse) => void;
  modal?: { ondismiss?: () => void };
}

export interface RazorpayResponse {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

interface RazorpayInstance {
  open: () => void;
  close: () => void;
}

const RAZORPAY_SCRIPT_URL = "https://checkout.razorpay.com/v1/checkout.js";

function loadScript(src: string): Promise<boolean> {
  return new Promise((resolve) => {
    if (document.querySelector(`script[src="${src}"]`)) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = src;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function useRazorpay() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const instanceRef = useRef<RazorpayInstance | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined" && window.Razorpay) {
      setIsLoaded(true);
    }
  }, []);

  const loadRazorpay = useCallback(async (): Promise<boolean> => {
    if (isLoaded) return true;
    setIsLoading(true);
    const loaded = await loadScript(RAZORPAY_SCRIPT_URL);
    setIsLoaded(loaded);
    setIsLoading(false);
    return loaded;
  }, [isLoaded]);

  const openCheckout = useCallback(
    async (options: RazorpayOptions): Promise<void> => {
      const ready = await loadRazorpay();
      if (!ready) throw new Error("Failed to load Razorpay SDK");

      instanceRef.current?.close();
      const rzp = new window.Razorpay(options);
      instanceRef.current = rzp;
      rzp.open();
    },
    [loadRazorpay]
  );

  return { isLoaded, isLoading, openCheckout };
}
