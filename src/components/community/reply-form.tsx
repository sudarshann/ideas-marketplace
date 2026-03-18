"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Send } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useTranslation } from "@/hooks/use-translation";
import { useAuthStore } from "@/stores/auth-store";
import type { TranslationKey } from "@/lib/i18n/translations";
import { toast } from "sonner";
import { createReply } from "./actions";

interface ReplyFormProps {
  discussionId: string;
  onReplyAdded?: () => void;
}

export function ReplyForm({ discussionId, onReplyAdded }: ReplyFormProps) {
  const { t } = useTranslation();
  const session = useAuthStore((s) => s.session);
  const [body, setBody] = useState("");
  const [bodyTa, setBodyTa] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!session) {
    return (
      <p className="text-sm text-muted-foreground">
        {t("community.loginRequired" as TranslationKey)}
      </p>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!body.trim()) return;

    setSubmitting(true);
    const result = await createReply({
      discussionId,
      body,
      bodyTa,
    });
    setSubmitting(false);

    if (result.success) {
      toast.success(t("community.replyAdded" as TranslationKey));
      setBody("");
      setBodyTa("");
      onReplyAdded?.();
    } else {
      toast.error(t(result.error as TranslationKey));
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div>
        <Label htmlFor="reply-en" className="mb-1.5 block">
          {t("community.replyEn" as TranslationKey)}
        </Label>
        <Textarea
          id="reply-en"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={3}
          placeholder={t("community.replyEn" as TranslationKey)}
          required
        />
      </div>

      <div>
        <Label htmlFor="reply-ta" className="mb-1.5 block">
          {t("community.replyTa" as TranslationKey)}
        </Label>
        <Textarea
          id="reply-ta"
          value={bodyTa}
          onChange={(e) => setBodyTa(e.target.value)}
          rows={3}
          placeholder={t("community.replyTa" as TranslationKey)}
        />
      </div>

      <Button type="submit" disabled={submitting || !body.trim()} className="gap-2">
        {submitting ? t("common.loading") : <><Send className="size-5" />{t("community.postReply" as TranslationKey)}</>}
      </Button>
    </form>
  );
}
