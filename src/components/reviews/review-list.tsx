"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useTranslation } from "@/hooks/use-translation";
import { StarRating } from "./star-rating";

interface Review {
  id: string;
  rating: number;
  comment: string;
  comment_ta: string;
  created_at: string;
  reviewer: { full_name: string; avatar_url: string | null } | null;
}

interface ReviewListProps {
  ideaId: string;
  refreshKey?: number;
}

export function ReviewList({ ideaId, refreshKey }: ReviewListProps) {
  const { t, language } = useTranslation();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = createClient();

    supabase
      .from("reviews")
      .select("id, rating, comment, comment_ta, created_at, reviewer:profiles!reviewer_id(full_name, avatar_url)")
      .eq("idea_id", ideaId)
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        setReviews((data as unknown as Review[]) ?? []);
        setLoading(false);
      });
  }, [ideaId, refreshKey]);

  if (loading) {
    return <p className="text-sm text-muted-foreground">{t("common.loading")}</p>;
  }

  if (reviews.length === 0) {
    return <p className="text-sm text-muted-foreground">{t("review.noReviews")}</p>;
  }

  return (
    <div className="space-y-4">
      {reviews.map((review) => {
        const displayComment =
          language === "ta" && review.comment_ta
            ? review.comment_ta
            : review.comment;

        return (
          <div key={review.id} className="rounded-lg border p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">
                  {review.reviewer?.full_name || "Anonymous"}
                </span>
                <StarRating value={review.rating} readonly size="sm" />
              </div>
              <time className="text-xs text-muted-foreground">
                {new Date(review.created_at).toLocaleDateString()}
              </time>
            </div>
            {displayComment && (
              <p className="mt-2 text-sm text-muted-foreground">
                {displayComment}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
