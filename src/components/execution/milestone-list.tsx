"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/hooks/use-translation";
import type { TranslationKey } from "@/lib/i18n/translations";
import type { ExecutionMilestone } from "@/types";
import { MilestoneForm } from "./milestone-form";
import { MilestoneStatus } from "./milestone-status";
import { deleteMilestone, reorderMilestones } from "./actions";
import { toast } from "sonner";
import { ArrowUp, ArrowDown, Pencil, Trash2, X, Plus } from "lucide-react";

interface MilestoneListProps {
  planId: string;
  milestones: ExecutionMilestone[];
  onUpdate?: () => void;
}

export function MilestoneList({ planId, milestones, onUpdate }: MilestoneListProps) {
  const { t } = useTranslation();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);

  async function handleSwap(index: number, direction: "up" | "down") {
    const swapIdx = direction === "up" ? index - 1 : index + 1;
    if (swapIdx < 0 || swapIdx >= milestones.length) return;

    const ordered = milestones.map((m) => m.id);
    [ordered[index], ordered[swapIdx]] = [ordered[swapIdx], ordered[index]];

    const result = await reorderMilestones(planId, ordered);
    if (result.success) {
      onUpdate?.();
    } else {
      toast.error(t((result.error ?? "execution.milestoneUpdateError") as TranslationKey));
    }
  }

  async function handleDelete(id: string) {
    const result = await deleteMilestone(id, planId);
    if (result.success) {
      onUpdate?.();
    } else {
      toast.error(t((result.error ?? "execution.deleteError") as TranslationKey));
    }
  }

  return (
    <div className="flex flex-col gap-2">
      {milestones.map((ms, idx) => (
        <div key={ms.id}>
          {editingId === ms.id ? (
            <div className="rounded-lg border p-3">
              <MilestoneForm
                planId={planId}
                milestone={ms}
                onSuccess={() => { setEditingId(null); onUpdate?.(); }}
              />
              <Button
                variant="ghost"
                size="sm"
                className="mt-2 gap-2"
                onClick={() => setEditingId(null)}
              >
                <X className="size-4" />{t("common.cancel")}
              </Button>
            </div>
          ) : (
            <div className="flex items-center justify-between rounded-lg border p-3">
              <div className="flex flex-col gap-0.5 min-w-0 flex-1">
                <span className="font-medium">{ms.title}</span>
                {ms.description && (
                  <span className="text-sm text-muted-foreground truncate">
                    {ms.description}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1.5 ml-2 shrink-0">
                {ms.due_date && (
                  <span className="text-xs text-muted-foreground">
                    {new Date(ms.due_date).toLocaleDateString()}
                  </span>
                )}
                <MilestoneStatus
                  milestoneId={ms.id}
                  planId={planId}
                  currentStatus={ms.status}
                  onStatusChange={onUpdate}
                />
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-7"
                  disabled={idx === 0}
                  onClick={() => handleSwap(idx, "up")}
                  title={t("execution.moveUp" as TranslationKey)}
                >
                  <ArrowUp className="size-3.5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-7"
                  disabled={idx === milestones.length - 1}
                  onClick={() => handleSwap(idx, "down")}
                  title={t("execution.moveDown" as TranslationKey)}
                >
                  <ArrowDown className="size-3.5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-7"
                  onClick={() => setEditingId(ms.id)}
                >
                  <Pencil className="size-3.5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-7 text-destructive"
                  onClick={() => handleDelete(ms.id)}
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
            </div>
          )}
        </div>
      ))}

      {milestones.length === 0 && !showAdd && (
        <p className="text-muted-foreground">
          {t("execution.noMilestones" as TranslationKey)}
        </p>
      )}

      {showAdd ? (
        <div className="rounded-lg border p-3">
          <MilestoneForm
            planId={planId}
            onSuccess={() => { setShowAdd(false); onUpdate?.(); }}
          />
          <Button
            variant="ghost"
            size="sm"
            className="mt-2 gap-2"
            onClick={() => setShowAdd(false)}
          >
            <X className="size-4" />{t("common.cancel")}
          </Button>
        </div>
      ) : (
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowAdd(true)}
          className="self-start gap-2"
        >
          <Plus className="size-4" />{t("execution.addMilestone" as TranslationKey)}
        </Button>
      )}
    </div>
  );
}
