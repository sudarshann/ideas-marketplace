"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useTranslation } from "@/hooks/use-translation";
import { useAuthStore } from "@/stores/auth-store";
import { createClient } from "@/lib/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { TranslationKey } from "@/lib/i18n/translations";
import type { ExecutionMilestone } from "@/types";
import { updatePlan } from "@/components/execution/actions";
import { MilestoneList } from "@/components/execution/milestone-list";
import { ProgressBar } from "@/components/execution/progress-bar";
import { Timeline } from "@/components/execution/timeline";
import { toast } from "sonner";
import { ArrowLeft, Save, X, Pencil } from "lucide-react";

const STATUSES = ["planning", "in_progress", "completed", "paused"] as const;

const STATUS_VARIANT: Record<
  string,
  "default" | "secondary" | "destructive" | "outline"
> = {
  planning: "secondary",
  in_progress: "default",
  completed: "outline",
  paused: "destructive",
};

const STATUS_KEY: Record<string, string> = {
  planning: "execution.planning",
  in_progress: "execution.inProgress",
  completed: "execution.completed",
  paused: "execution.paused",
};

interface PlanDetail {
  id: string;
  title: string;
  status: string;
  created_at: string;
  idea: { title: string } | null;
}


export default function ExecutionPlanDetailPage() {
  const { t } = useTranslation();
  const params = useParams();
  const { session } = useAuthStore();
  const planId = params.id as string;

  const [plan, setPlan] = useState<PlanDetail | null>(null);
  const [milestones, setMilestones] = useState<ExecutionMilestone[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editStatus, setEditStatus] = useState("");
  const [saving, setSaving] = useState(false);

  const fetchData = useCallback(() => {
    if (!session?.user?.id || !planId) return;
    const supabase = createClient();

    Promise.all([
      supabase
        .from("execution_plans")
        .select("id, title, status, created_at, idea:ideas(title)")
        .eq("id", planId)
        .single(),
      supabase
        .from("execution_milestones")
        .select("*")
        .eq("plan_id", planId)
        .order("order_index", { ascending: true }),
    ]).then(([planRes, msRes]) => {
      const p = planRes.data as unknown as PlanDetail | null;
      setPlan(p);
      if (p) {
        setEditTitle(p.title);
        setEditStatus(p.status);
      }
      setMilestones((msRes.data as ExecutionMilestone[]) ?? []);
      setLoading(false);
    });
  }, [session?.user?.id, planId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  function handleMilestoneUpdate() {
    fetchData();
  }

  async function handleSave() {
    if (!plan) return;
    setSaving(true);
    const result = await updatePlan(plan.id, {
      title: editTitle,
      status: editStatus,
    });
    setSaving(false);
    if (result.success) {
      setPlan({ ...plan, title: editTitle, status: editStatus });
      setEditing(false);
      toast.success(t("common.save"));
    } else {
      toast.error(t((result.error ?? "execution.updateError") as TranslationKey));
    }
  }

  if (loading) {
    return <p className="text-muted-foreground">{t("common.loading")}</p>;
  }

  if (!plan) {
    return <p className="text-muted-foreground">Plan not found</p>;
  }


  return (
    <div className="flex flex-col gap-6">
      <Link
        href="/account/execution"
        className="flex items-center gap-1 text-sm text-muted-foreground hover:underline"
      >
        <ArrowLeft className="size-4" />
        {t("execution.backToPlans" as TranslationKey)}
      </Link>

      <div className="flex items-start justify-between">
        <div className="flex flex-col gap-1">
          {editing ? (
            <div className="space-y-3">
              <div>
                <Label className="mb-1.5 block">
                  {t("execution.planTitle" as TranslationKey)}
                </Label>
                <Input
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                />
              </div>
              <div>
                <Label className="mb-1.5 block">
                  {t("execution.status" as TranslationKey)}
                </Label>
                <Select value={editStatus} onValueChange={(v) => setEditStatus(v ?? "planning")}>
                  <SelectTrigger className="w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STATUSES.map((s) => (
                      <SelectItem key={s} value={s}>
                        {t(STATUS_KEY[s] as TranslationKey)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex gap-2">
                <Button onClick={handleSave} disabled={saving} size="sm">
                  {saving ? t("common.loading") : <><Save className="size-4" />{t("common.save")}</>}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setEditing(false)}
                >
                  <X className="size-4" />{t("common.cancel")}
                </Button>
              </div>
            </div>
          ) : (
            <>
              <h1 className="text-2xl font-semibold">{plan.title}</h1>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Badge variant={STATUS_VARIANT[plan.status] ?? "secondary"}>
                  {t((STATUS_KEY[plan.status] ?? plan.status) as TranslationKey)}
                </Badge>
                {plan.idea && (
                  <span>
                    {t("execution.idea" as TranslationKey)}: {plan.idea.title}
                  </span>
                )}
              </div>
            </>
          )}
        </div>
        {!editing && (
          <Button variant="outline" size="sm" onClick={() => setEditing(true)} className="cursor-pointer gap-2">
            <Pencil className="size-4" />{t("common.edit")}
          </Button>
        )}
      </div>

      <ProgressBar milestones={milestones} />

      <div>
        <h2 className="mb-3 text-lg font-medium">
          {t("execution.milestones" as TranslationKey)}
        </h2>
        <MilestoneList
          planId={planId}
          milestones={milestones}
          onUpdate={handleMilestoneUpdate}
        />
      </div>

      <Timeline milestones={milestones} />
    </div>
  );
}
