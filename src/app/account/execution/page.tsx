"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useTranslation } from "@/hooks/use-translation";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { useAuthStore } from "@/stores/auth-store";
import { createClient } from "@/lib/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { TranslationKey } from "@/lib/i18n/translations";
import { deletePlan } from "@/components/execution/actions";
import { PlanForm } from "@/components/execution";

interface PlanRow {
  id: string;
  title: string;
  status: string;
  created_at: string;
  idea: { title: string } | null;
}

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

export default function ExecutionPlansPage() {
  const { t } = useTranslation();
  const { session } = useAuthStore();
  const [plans, setPlans] = useState<PlanRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);


  useEffect(() => {
    if (!session?.user?.id) return;
    const supabase = createClient();
    supabase
      .from("execution_plans")
      .select("id, title, status, created_at, idea:ideas(title)")
      .eq("owner_id", session.user.id)
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        setPlans((data as unknown as PlanRow[]) ?? []);
        setLoading(false);
      });
  }, [session?.user?.id]);

  async function handleDelete(id: string) {
    if (!confirm("Are you sure?")) return;
    await deletePlan(id);
    setPlans((prev) => prev.filter((p) => p.id !== id));
  }

  if (loading) {
    return <p className="text-muted-foreground">{t("common.loading")}</p>;
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">
          {t("execution.title" as TranslationKey)}
        </h1>
        <Button onClick={() => setShowForm((v) => !v)} className="cursor-pointer gap-2">
          <Plus className="size-5" />{t("execution.newPlan" as TranslationKey)}
        </Button>
      </div>

      {showForm && (
        <div className="rounded-lg border p-4">
          <PlanForm
            onSuccess={() => {
              setShowForm(false);
              // Refetch plans
              const supabase = createClient();
              supabase
                .from("execution_plans")
                .select("id, title, status, created_at, idea:ideas(title)")
                .eq("owner_id", session!.user.id)
                .order("created_at", { ascending: false })
                .then(({ data }) =>
                  setPlans((data as unknown as PlanRow[]) ?? [])
                );
            }}
          />
        </div>
      )}

      {plans.length === 0 ? (
        <p className="text-muted-foreground">
          {t("execution.empty" as TranslationKey)}
        </p>
      ) : (
        <div className="flex flex-col gap-3">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className="flex items-center justify-between rounded-lg border p-4"
            >
              <div className="flex flex-col gap-1">
                <Link
                  href={`/execution/${plan.id}`}
                  className="font-medium hover:underline"
                >
                  {plan.title}
                </Link>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Badge variant={STATUS_VARIANT[plan.status] ?? "secondary"}>
                    {t((STATUS_KEY[plan.status] ?? plan.status) as TranslationKey)}
                  </Badge>
                  {plan.idea && <span>{plan.idea.title}</span>}
                  <span>
                    {new Date(plan.created_at).toLocaleDateString()}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Link href={`/execution/${plan.id}`}>
                  <Button variant="outline" size="sm" className="cursor-pointer gap-2">
                    <Pencil className="size-4" />{t("common.edit")}
                  </Button>
                </Link>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => handleDelete(plan.id)}
                >
                  <Trash2 className="size-4" />{t("common.delete")}
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
