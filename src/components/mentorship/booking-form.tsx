"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useTranslation } from "@/hooks/use-translation";
import { useRazorpay } from "@/hooks/use-razorpay";
import { useAuthStore } from "@/stores/auth-store";
import { toast } from "sonner";

interface BookingFormProps {
  onSuccess?: () => void;
  onError?: (msg: string) => void;
  mentorProfileId: string;
  mentorName: string;
  hourlyRate: number;
}

export function BookingForm({ mentorProfileId, mentorName, hourlyRate, onSuccess, onError }: BookingFormProps) {
  const { t } = useTranslation();
  const { openCheckout } = useRazorpay();
  const { session } = useAuthStore();
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [duration, setDuration] = useState(60);
  const [topic, setTopic] = useState("");
  const [loading, setLoading] = useState(false);

  const totalAmount = Math.round((hourlyRate * duration) / 60);
  const totalPaise = totalAmount * 100;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!session) {
      toast.error(t("payment.loginRequired"));
      return;
    }
    if (!date || !time) {
      toast.error(t("mentorship.selectDateTime"));
      return;
    }

    setLoading(true);
    try {
      const scheduledAt = new Date(`${date}T${time}`).toISOString();
      const res = await fetch("/api/mentorship/book", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mentor_profile_id: mentorProfileId,
          scheduled_at: scheduledAt,
          duration_minutes: duration,
          notes: topic,
        }),
      });


      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Booking failed");

      await openCheckout({
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!,
        amount: totalPaise,
        currency: "INR",
        name: t("common.appName"),
        description: `${t("mentorship.sessionWith")} ${mentorName}`,
        order_id: data.razorpay_order_id,
        handler: async (response) => {
          const verifyRes = await fetch("/api/payments/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(response),
          });
          if (verifyRes.ok) {
            toast.success(t("mentorship.bookingSuccess"));
            onSuccess?.();
          } else {
            toast.error(t("mentorship.bookingFailed"));
          }
        },
      });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Booking failed");
      const errMsg = err instanceof Error ? err.message : "Booking failed";
      onError?.(errMsg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>{t("mentorship.date")}</Label>
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} required min={new Date().toISOString().split("T")[0]} />
        </div>
        <div>
          <Label>{t("mentorship.time")}</Label>
          <Input type="time" value={time} onChange={(e) => setTime(e.target.value)} required />
        </div>
      </div>
      <div>
        <Label>{t("mentorship.duration")}</Label>
        <select className="w-full rounded-md border px-3 py-2" value={duration} onChange={(e) => setDuration(Number(e.target.value))}>
          <option value={30}>30 min</option>
          <option value={60}>60 min</option>
          <option value={90}>90 min</option>
        </select>
      </div>
      <div>
        <Label>{t("mentorship.topic")}</Label>
        <Textarea value={topic} onChange={(e) => setTopic(e.target.value)} placeholder={t("mentorship.topicPlaceholder")} />
      </div>
      <div className="flex items-center justify-between pt-2">
        <span className="text-lg font-semibold">₹{totalAmount}</span>
        <Button type="submit" disabled={loading}>{loading ? t("common.loading") : t("mentorship.bookSession")}</Button>
      </div>
    </form>
  );
}
