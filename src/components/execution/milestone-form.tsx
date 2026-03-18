"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Plus, Save } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useTranslation } from "@/hooks/use-translation";
import type { TranslationKey } from "@/lib/i18n/translations";
import type { ExecutionMilestone } from "@/types";
import { createMilestone, updateMilestone } from "./actions";
import { toast } from "sonner";

interface MilestoneFormProps {
  planId: string;
  milestone?: ExecutionMilestone;
  onSuccess?: () => void;
}

export function MilestoneForm({ planId, milestone, onSuccess }: MilestoneFormProps) {
  const { t } = useTranslation();
  const [isPending, startTransition] = useTransition();
  const [title, setTitle] = useState(milestone?.title ?? "");
  const [description, setDescription] = useState(milestone?.description ?? "");
  const [dueDate, setDueDate] = useState(milestone?.due_date ?? "");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;

    startTransition(async () => {
      const result = milestone
        ? await updateMilestone(milestone.id, { title, description, dueDate: dueDate || undefined })
        : await createMilestone({ planId, title, description: description || undefined, dueDate: dueDate || undefined });

      if (result.success) {
        if (!milestone) {
          setTitle("");
          setDescription("");
          setDueDate("");
        }
        onSuccess?.();
      } else {
        toast.error(t((result.error ?? "execution.milestoneCreateError") as TranslationKey));
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div>
        <Label htmlFor="ms-title" className="mb-1.5 block">
          {t("execution.milestoneTitle" as TranslationKey)}
        </Label>
        <Input
          id="ms-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={t("execution.milestoneTitle" as TranslationKey)}
          required
        />
      </div>
      <div>
        <Label htmlFor="ms-desc" className="mb-1.5 block">
          {t("execution.milestoneDescription" as TranslationKey)}
        </Label>
        <Textarea
          id="ms-desc"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder={t("execution.milestoneDescription" as TranslationKey)}
          rows={2}
        />
      </div>
      <div>
        <Label htmlFor="ms-due" className="mb-1.5 block">
          {t("execution.milestoneDueDate" as TranslationKey)}
        </Label>
        <Input
          id="ms-due"
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
        />
      </div>
      <Button type="submit" size="sm" disabled={isPending || !title.trim()} className="gap-2">
        {isPending
          ? t("common.loading")
          : milestone
            ? t("common.save")
            : t("execution.addMilestone" as TranslationKey)}
      </Button>
    </form>
  );
}
