"use client";

import { useTranslation } from "@/hooks/use-translation";
import type { TranslationKey } from "@/lib/i18n/translations";
import type { ExecutionMilestone } from "@/types";

interface ProgressBarProps {
  milestones: ExecutionMilestone[];
}

export function ProgressBar({ milestones }: ProgressBarProps) {
  const { t } = useTranslation();

  if (milestones.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        {t("execution.noMilestonesMessage" as TranslationKey)}
      </p>
    );
  }

  const completed = milestones.filter((m) => m.status === "completed").length;
  const total = milestones.length;
  const percent = Math.round((completed / total) * 100);

  const label = t("execution.milestonesCompleted" as TranslationKey)
    .replace("{completed}", String(completed))
    .replace("{total}", String(total));

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium">
          {t("execution.progress" as TranslationKey)}
        </span>
        <span className="text-muted-foreground">{percent}%</span>
      </div>
      <div className="h-2.5 w-full rounded-full bg-muted">
        <div
          className="h-2.5 rounded-full bg-primary transition-all"
          style={{ width: `${percent}%` }}
        />
      </div>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  );
}
