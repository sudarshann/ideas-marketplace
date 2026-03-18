"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useTranslation } from "@/hooks/use-translation";
import { useRazorpay } from "@/hooks/use-razorpay";
import { useAuthStore } from "@/stores/auth-store";
import { toast } from "sonner";

interface BookingFormProps {
  serviceId: string;
  serviceTitle: string;
  price: number;
  onSuccess?: () => void;
  onError?: (msg: string) => void;
}

export function BookingForm({
  serviceId,
  serviceTitle,
  price,
  onSuccess,
  onError,
}: BookingFormProps) {
  const { t } = useTranslation();
  const { openCheckout } = useRazorpay();
  const { session } = useAuthStore();
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);

  const amountPaise = Math.round(price * 100);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!session) {
      toast.error(t("payment.loginRequired"));
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/partner/book", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ service_id: serviceId, notes }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Booking failed");

      await openCheckout({
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!,
        amount: amountPaise,
        currency: "INR",
        name: t("common.appName"),
        description: serviceTitle,
        order_id: data.razorpay_order_id,
        handler: async (response) => {
          const verifyRes = await fetch("/api/payments/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(response),
          });
          if (verifyRes.ok) {
            toast.success(t("partner.bookingSuccess"));
            onSuccess?.();
          } else {
            toast.error(t("partner.bookingFailed"));
          }
        },
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Booking failed";
      toast.error(msg);
      onError?.(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="booking-notes">{t("partner.bookingNotes")}</Label>
        <Textarea
          id="booking-notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder={t("partner.bookingNotesPlaceholder")}
          rows={3}
        />
      </div>

      <div className="flex items-center justify-between pt-2">
        <span className="text-lg font-semibold">
          ₹{price.toLocaleString("en-IN")}
        </span>
        <Button type="submit" disabled={loading}>
          {loading ? t("common.loading") : t("partner.confirmBooking")}
        </Button>
      </div>
    </form>
  );
}
