"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Plus, ArrowLeft } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTranslation } from "@/hooks/use-translation";
import { useAuthStore } from "@/stores/auth-store";
import { createClient } from "@/lib/supabase/client";
import type { TranslationKey } from "@/lib/i18n/translations";
import { toast } from "sonner";
import { createPlan } from "./actions";

interface IdeaOption {
  id: string;
  title: string;
}

interface PlanFormProps {
  onSuccess?: () => void;
}

export function PlanForm({ onSuccess }: PlanFormProps) {
  const { t } = useTranslation();
  const router = useRouter();
  const { session } = useAuthStore();
  const [title, setTitle] = useState("");
  const [ideaId, setIdeaId] = useState("");
  const [ideas, setIdeas] = useState<IdeaOption[]>([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!session?.user?.id) return;
    const supabase = createClient();
    supabase
      .from("ideas")
      .select("id, title")
      .eq("seller_id", session.user.id)
      .order("created_at", { ascending: false })
      .then(({ data }) => setIdeas(data ?? []));
  }, [session?.user?.id]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!ideaId) return;
    setSubmitting(true);

    const result = await createPlan({ ideaId, title });
    setSubmitting(false);

    if (result.success) {
      toast.success(t("execution.title" as TranslationKey));
      if (onSuccess) onSuccess();
      else router.push(`/execution/${result.id}`);
    } else {
      toast.error(t((result.error ?? "execution.createError") as TranslationKey));
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="plan-title" className="mb-1.5 block">
          {t("execution.planTitle" as TranslationKey)}
        </Label>
        <Input
          id="plan-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={t("execution.planTitle" as TranslationKey)}
          required
        />
      </div>

      <div>
        <Label htmlFor="idea-select" className="mb-1.5 block">
          {t("execution.selectIdea" as TranslationKey)}
        </Label>
        <Select value={ideaId} onValueChange={(v) => setIdeaId(v ?? "")}>
          <SelectTrigger>
            <SelectValue placeholder={t("execution.selectIdea" as TranslationKey)} />
          </SelectTrigger>
          <SelectContent>
            {ideas.map((idea) => (
              <SelectItem key={idea.id} value={idea.id}>
                {idea.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex gap-2">
        <Button type="submit" disabled={submitting || !ideaId} className="gap-2">
          {submitting ? t("common.loading") : <><Plus className="size-5" />{t("common.create")}</>}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()} className="gap-2">
          <ArrowLeft className="size-5" />{t("common.cancel")}
        </Button>
      </div>
    </form>
  );
}
