"use client";

import { useTransition } from "react";
import { Badge } from "@/components/ui/badge";
import { useTranslation } from "@/hooks/use-translation";
import type { TranslationKey } from "@/lib/i18n/translations";
import { updateMilestoneStatus } from "./actions";
import { toast } from "sonner";

const STATUS_CYCLE: Record<string, string> = {
  pending: "in_progress",
  in_progress: "completed",
  completed: "pending",
};

const STATUS_LABEL: Record<string, string> = {
  pending: "execution.pending",
  in_progress: "execution.inProgress",
  completed: "execution.completed",
};

const STATUS_VARIANT: Record<string, "secondary" | "default" | "outline"> = {
  pending: "secondary",
  in_progress: "default",
  completed: "outline",
};

interface MilestoneStatusProps {
  milestoneId: string;
  planId: string;
  currentStatus: string;
  onStatusChange?: () => void;
}

export function MilestoneStatus({
  milestoneId,
  planId,
  currentStatus,
  onStatusChange,
}: MilestoneStatusProps) {
  const { t } = useTranslation();
  const [isPending, startTransition] = useTransition();

  function handleClick() {
    const nextStatus = STATUS_CYCLE[currentStatus] ?? "pending";
    startTransition(async () => {
      const result = await updateMilestoneStatus(milestoneId, nextStatus, planId);
      if (result.success) {
        onStatusChange?.();
      } else {
        toast.error(t((result.error ?? "execution.milestoneUpdateError") as TranslationKey));
      }
    });
  }

  const variant = STATUS_VARIANT[currentStatus] ?? "secondary";
  const label = STATUS_LABEL[currentStatus] ?? currentStatus;

  return (
    <Badge
      variant={variant}
      className={`cursor-pointer select-none ${currentStatus === "completed" ? "border-green-500 text-green-700" : ""} ${isPending ? "opacity-50" : ""}`}
      onClick={handleClick}
    >
      {t(label as TranslationKey)}
    </Badge>
  );
}
