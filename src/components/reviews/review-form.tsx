"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useTranslation } from "@/hooks/use-translation";
import { useAuthStore } from "@/stores/auth-store";
import { toast } from "sonner";
import { StarRating } from "./star-rating";
import { submitReview } from "./actions";

interface ReviewFormProps {
  ideaId: string;
  hasPurchased: boolean;
  hasReviewed: boolean;
  onReviewSubmitted?: () => void;
}

export function ReviewForm({
  ideaId,
  hasPurchased,
  hasReviewed,
  onReviewSubmitted,
}: ReviewFormProps) {
  const { t } = useTranslation();
  const session = useAuthStore((s) => s.session);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [commentTa, setCommentTa] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!session) {
    return (
      <p className="text-sm text-muted-foreground">{t("review.loginRequired")}</p>
    );
  }

  if (!hasPurchased) {
    return (
      <p className="text-sm text-muted-foreground">{t("review.purchaseRequired")}</p>
    );
  }

  if (hasReviewed) {
    return (
      <p className="text-sm text-muted-foreground">{t("review.alreadyReviewed")}</p>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (rating === 0) {
      toast.error(t("review.ratingRequired"));
      return;
    }

    setSubmitting(true);
    const result = await submitReview({
      ideaId,
      rating,
      comment,
      commentTa,
    });

    setSubmitting(false);

    if (result.success) {
      toast.success(t("review.success"));
      setRating(0);
      setComment("");
      setCommentTa("");
      onReviewSubmitted?.();
    } else {
      toast.error(t(result.error as Parameters<typeof t>[0]));
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label className="mb-1.5 block">{t("review.rating")}</Label>
        <StarRating value={rating} onChange={setRating} />
      </div>

      <div>
        <Label htmlFor="comment-en" className="mb-1.5 block">
          {t("review.commentEn")}
        </Label>
        <Textarea
          id="comment-en"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          rows={3}
          placeholder={t("review.commentEn")}
        />
      </div>

      <div>
        <Label htmlFor="comment-ta" className="mb-1.5 block">
          {t("review.commentTa")}
        </Label>
        <Textarea
          id="comment-ta"
          value={commentTa}
          onChange={(e) => setCommentTa(e.target.value)}
          rows={3}
          placeholder={t("review.commentTa")}
        />
      </div>

      <Button type="submit" disabled={submitting || rating === 0}>
        {submitting ? t("review.submitting") : t("review.submit")}
      </Button>
    </form>
  );
}
