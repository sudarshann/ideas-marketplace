"use client";

import { useState, useEffect, useCallback } from "react";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/stores/auth-store";
import { createClient } from "@/lib/supabase/client";
import { useTranslation } from "@/hooks/use-translation";
import { toast } from "sonner";

interface SaveButtonProps {
  ideaId: string;
  /** Compact mode renders a small icon-only button (for cards) */
  compact?: boolean;
}

export function SaveButton({ ideaId, compact = false }: SaveButtonProps) {
  const { t } = useTranslation();
  const session = useAuthStore((s) => s.session);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  // Check if the idea is already saved on mount
  useEffect(() => {
    if (!session?.user?.id) return;
    const supabase = createClient();
    supabase
      .from("saved_ideas")
      .select("id")
      .eq("user_id", session.user.id)
      .eq("idea_id", ideaId)
      .maybeSingle()
      .then(({ data }) => {
        if (data) setSaved(true);
      });
  }, [session?.user?.id, ideaId]);

  const toggle = useCallback(async () => {
    if (!session?.user?.id) {
      toast.error(t("save.loginRequired"));
      return;
    }
    if (loading) return;

    const prev = saved;
    // Optimistic update
    setSaved(!prev);
    setLoading(true);

    const supabase = createClient();

    try {
      if (prev) {
        // Remove bookmark
        const { error } = await supabase
          .from("saved_ideas")
          .delete()
          .eq("user_id", session.user.id)
          .eq("idea_id", ideaId);
        if (error) throw error;
        toast.success(t("save.removed"));
      } else {
        // Add bookmark
        const { error } = await supabase
          .from("saved_ideas")
          .insert({ user_id: session.user.id, idea_id: ideaId });
        if (error) throw error;
        toast.success(t("save.added"));
      }
    } catch {
      // Revert optimistic update
      setSaved(prev);
      toast.error(t("save.error"));
    } finally {
      setLoading(false);
    }
  }, [session?.user?.id, ideaId, saved, loading, t]);

  if (compact) {
    return (
      <button
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          toggle();
        }}
        disabled={loading}
        className="rounded-full p-1.5 transition-colors hover:bg-muted"
        aria-label={saved ? t("save.unsave") : t("save.saveIdea")}
      >
        <Heart
          className={`h-4 w-4 ${saved ? "fill-red-500 text-red-500" : "text-muted-foreground"}`}
        />
      </button>
    );
  }

  return (
    <Button
      variant={saved ? "default" : "outline"}
      size="sm"
      onClick={toggle}
      disabled={loading}
    >
      <Heart
        className={`mr-1.5 h-4 w-4 ${saved ? "fill-current" : ""}`}
      />
      {saved ? t("save.saved") : t("save.saveIdea")}
    </Button>
  );
}
