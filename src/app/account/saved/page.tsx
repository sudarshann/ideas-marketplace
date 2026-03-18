"use client";

import { useEffect, useState } from "react";
import { Bookmark } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useAuthStore } from "@/stores/auth-store";
import { useTranslation } from "@/hooks/use-translation";
import { IdeaGrid } from "@/components/ideas/idea-grid";
import type { IdeaCardData } from "@/components/ideas/idea-card";

export default function SavedIdeasPage() {
  const { t } = useTranslation();
  const session = useAuthStore((s) => s.session);
  const [ideas, setIdeas] = useState<IdeaCardData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!session?.user?.id) return;

    async function fetchSaved() {
      const supabase = createClient();
      const { data } = await supabase
        .from("saved_ideas")
        .select(
          `idea_id, ideas:idea_id (
            id, title, title_ta, classification, snippet,
            price_paise, media_urls,
            seller:seller_id ( id, full_name, avatar_url )
          )`
        )
        .eq("user_id", session!.user.id)
        .order("created_at", { ascending: false });

      if (data) {
        const mapped: IdeaCardData[] = data
          .map((row: Record<string, unknown>) => row.ideas as IdeaCardData | null)
          .filter(Boolean) as IdeaCardData[];
        setIdeas(mapped);
      }
      setLoading(false);
    }

    fetchSaved();
  }, [session?.user?.id]);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Bookmark className="h-5 w-5" />
        <h1 className="text-2xl font-bold tracking-tight">
          {t("save.pageTitle")}
        </h1>
      </div>

      {loading ? (
        <p className="text-sm text-muted-foreground">{t("common.loading")}</p>
      ) : (
        <IdeaGrid ideas={ideas} />
      )}
    </div>
  );
}
