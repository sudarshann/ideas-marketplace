"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Lightbulb, Plus } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/hooks/use-translation";
import { createClient } from "@/lib/supabase/client";
import type { Idea, IdeaStatus } from "@/types";

const STATUS_VARIANT: Record<IdeaStatus, "default" | "secondary" | "destructive" | "outline"> = {
  draft: "outline",
  pending_review: "secondary",
  published: "default",
  rejected: "destructive",
  changes_requested: "secondary",
  archived: "outline",
};

export default function MyIdeasPage() {
  const { t } = useTranslation();
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        setLoading(false);
        return;
      }

      const { data } = await supabase
        .from("ideas")
        .select("*")
        .eq("seller_id", user.id)
        .order("created_at", { ascending: false });

      setIdeas((data as Idea[] | null) ?? []);
      setLoading(false);
    }

    load();
  }, []);


  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-muted-foreground">
        Loading…
      </div>
    );
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">
          {t("nav.myIdeas")}
        </h1>
        <Link href="/account/my-ideas/new">
          <Button size="sm" className="cursor-pointer gap-2">
            <Plus className="size-4" />
            {t("myIdeas.newIdea")}
          </Button>
        </Link>
      </div>

      {ideas.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <Lightbulb className="size-10 text-muted-foreground" />
            <p className="text-muted-foreground">{t("myIdeas.empty")}</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {ideas.map((idea) => (
            <Card key={idea.id} className="cursor-pointer transition-shadow hover:shadow-md">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-base font-medium">
                  <Link href={`/marketplace/${idea.id}`} className="hover:underline">
                    {idea.title}
                  </Link>
                </CardTitle>
                <Badge variant={STATUS_VARIANT[idea.status]}>
                  {idea.status.replace("_", " ")}
                </Badge>
              </CardHeader>
              <CardContent className="flex items-center justify-between text-sm text-muted-foreground">
                <span>{idea.category} · {idea.classification}</span>
                <span className="font-medium text-foreground">
                  ₹{(idea.price_paise / 100).toLocaleString("en-IN")}
                </span>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
