"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/hooks/use-translation";
import { useRazorpay, type RazorpayResponse } from "@/hooks/use-razorpay";
import { useAuthStore } from "@/stores/auth-store";

export interface BuyButtonProps {
  ideaId: string;
  ideaTitle: string;
  pricePaise: number;
  disabled?: boolean;
  onSuccess?: (paymentId: string) => void;
  onFailure?: (error: string) => void;
}

type BuyState = "idle" | "creating" | "checkout" | "verifying";

export function BuyButton({
  ideaId,
  ideaTitle,
  pricePaise,
  disabled,
  onSuccess,
  onFailure,
}: BuyButtonProps) {
  const { t } = useTranslation();
  const { openCheckout } = useRazorpay();
  const profile = useAuthStore((s) => s.profile);
  const session = useAuthStore((s) => s.session);
  const router = useRouter();
  const [state, setState] = useState<BuyState>("idle");

  const isProcessing = state !== "idle";

  async function handleBuy() {
    if (!session) {
      router.push("/login");
      return;
    }

    try {
      // 1. Create order via API
      setState("creating");
      const res = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ideaId }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || t("payment.failed"));
      }

      const { orderId, amount, currency, keyId, mockMode } = await res.json();

      // 2. Mock mode — skip Razorpay, directly verify
      if (mockMode) {
        const mockResponse: RazorpayResponse = {
          razorpay_order_id: orderId,
          razorpay_payment_id: `pay_mock_${Date.now()}`,
          razorpay_signature: "mock_signature",
        };
        await verifyPayment(mockResponse);
        return;
      }

      // 3. Real Razorpay checkout
      setState("checkout");
      await openCheckout({
        key: keyId,
        amount,
        currency,
        name: t("payment.appName"),
        description: ideaTitle,
        order_id: orderId,
        prefill: {
          name: profile?.full_name,
          email: session.user.email,
          contact: profile?.phone ?? undefined,
        },
        theme: { color: "#18181b" },
        handler: async (response: RazorpayResponse) => {
          await verifyPayment(response);
        },
        modal: {
          ondismiss: () => setState("idle"),
        },
      });
    } catch (err) {
      setState("idle");
      const msg = err instanceof Error ? err.message : t("payment.failed");
      onFailure?.(msg);
    }
  }

  async function verifyPayment(response: RazorpayResponse) {
    try {
      setState("verifying");
      const res = await fetch("/api/payments/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(response),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || t("payment.failed"));
      }

      setState("idle");
      onSuccess?.(response.razorpay_payment_id);
    } catch (err) {
      setState("idle");
      const msg = err instanceof Error ? err.message : t("payment.failed");
      onFailure?.(msg);
    }
  }

  function getLabel(): string {
    switch (state) {
      case "creating":
      case "verifying":
        return t("payment.processing");
      case "checkout":
        return t("payment.processing");
      default:
        return `${t("payment.buy")} — ₹${(pricePaise / 100).toLocaleString("en-IN")}`;
    }
  }

  return (
    <Button
      className="w-full cursor-pointer"
      size="lg"
      onClick={handleBuy}
      disabled={disabled || isProcessing}
    >
      {getLabel()}
    </Button>
  );
}
