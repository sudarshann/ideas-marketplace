"use client";

import { CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/hooks/use-translation";

export type PaymentState = "success" | "failed" | "pending";

export interface PaymentStatusProps {
  status: PaymentState;
  message?: string;
  onRetry?: () => void;
  onContinue?: () => void;
}

const icons: Record<PaymentState, React.ReactNode> = {
  success: <CheckCircle2 className="h-12 w-12 text-green-500" />,
  failed: <XCircle className="h-12 w-12 text-red-500" />,
  pending: <Loader2 className="h-12 w-12 animate-spin text-yellow-500" />,
};

export function PaymentStatus({
  status,
  message,
  onRetry,
  onContinue,
}: PaymentStatusProps) {
  const { t } = useTranslation();

  const titleMap: Record<PaymentState, string> = {
    success: t("payment.success"),
    failed: t("payment.failed"),
    pending: t("payment.pending"),
  };

  const descMap: Record<PaymentState, string> = {
    success: t("payment.successDesc"),
    failed: t("payment.failedDesc"),
    pending: t("payment.pendingDesc"),
  };

  return (
    <div className="flex flex-col items-center gap-4 rounded-lg border p-6 text-center">
      {icons[status]}
      <h3 className="text-lg font-semibold">{titleMap[status]}</h3>
      <p className="text-sm text-muted-foreground">
        {message || descMap[status]}
      </p>

      <div className="flex gap-2">
        {status === "failed" && onRetry && (
          <Button variant="outline" onClick={onRetry}>
            {t("payment.retry")}
          </Button>
        )}
        {status === "success" && onContinue && (
          <Button onClick={onContinue}>
            {t("payment.viewPurchase")}
          </Button>
        )}
      </div>
    </div>
  );
}
