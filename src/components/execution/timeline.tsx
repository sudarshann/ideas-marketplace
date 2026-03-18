"use client";

import { useTranslation } from "@/hooks/use-translation";
import { Badge } from "@/components/ui/badge";
import type { TranslationKey } from "@/lib/i18n/translations";
import type { ExecutionMilestone } from "@/types";

const STATUS_COLOR: Record<string, string> = {
  pending: "bg-gray-400",
  in_progress: "bg-blue-500",
  completed: "bg-green-500",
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

interface TimelineProps {
  milestones: ExecutionMilestone[];
}

export function Timeline({ milestones }: TimelineProps) {
  const { t } = useTranslation();

  if (milestones.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        {t("execution.noMilestonesMessage" as TranslationKey)}
      </p>
    );
  }

  return (
    <div className="space-y-1">
      <h3 className="mb-3 text-sm font-medium">
        {t("execution.timeline" as TranslationKey)}
      </h3>
      <ol className="relative border-l border-muted-foreground/25 ml-3">
        {milestones.map((ms) => {
          const dotColor = STATUS_COLOR[ms.status] ?? "bg-gray-400";
          const labelKey = STATUS_LABEL[ms.status] ?? ms.status;
          const variant = STATUS_VARIANT[ms.status] ?? "secondary";

          return (
            <li key={ms.id} className="mb-6 ml-6 last:mb-0">
              <span
                className={`absolute -left-2 flex h-4 w-4 items-center justify-center rounded-full ring-4 ring-background ${dotColor}`}
              />
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">{ms.title}</span>
                  <Badge
                    variant={variant}
                    className={
                      ms.status === "completed"
                        ? "border-green-500 text-green-700"
                        : ""
                    }
                  >
                    {t(labelKey as TranslationKey)}
                  </Badge>
                </div>
                {ms.description && (
                  <p className="text-xs text-muted-foreground">
                    {ms.description}
                  </p>
                )}
                {ms.due_date && (
                  <p className="text-xs text-muted-foreground">
                    {t("execution.dueDate" as TranslationKey)}:{" "}
                    {new Date(ms.due_date).toLocaleDateString()}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
