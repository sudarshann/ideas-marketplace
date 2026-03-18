"use server";

import { createClient } from "@/lib/supabase/server";
import { notifyNewReview } from "@/lib/notifications/create-notification";

interface SubmitReviewInput {
  ideaId: string;
  rating: number;
  comment: string;
  commentTa: string;
}

interface SubmitReviewResult {
  success: boolean;
  error?: string;
}

export async function submitReview(
  input: SubmitReviewInput
): Promise<SubmitReviewResult> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "review.loginRequired" };
  }

  // Validate rating
  if (!input.rating || input.rating < 1 || input.rating > 5) {
    return { success: false, error: "review.ratingRequired" };
  }

  // Check if user has purchased this idea
  const { data: purchase } = await supabase
    .from("transactions")
    .select("id")
    .eq("buyer_id", user.id)
    .eq("idea_id", input.ideaId)
    .eq("status", "captured")
    .maybeSingle();

  if (!purchase) {
    return { success: false, error: "review.purchaseRequired" };
  }


  // Check if user already reviewed this idea (DB unique constraint also enforces this)
  const { data: existing } = await supabase
    .from("reviews")
    .select("id")
    .eq("reviewer_id", user.id)
    .eq("idea_id", input.ideaId)
    .maybeSingle();

  if (existing) {
    return { success: false, error: "review.alreadyReviewed" };
  }

  // Insert review
  const { error } = await supabase.from("reviews").insert({
    idea_id: input.ideaId,
    reviewer_id: user.id,
    rating: input.rating,
    comment: input.comment.trim(),
    comment_ta: input.commentTa.trim(),
  });

  if (error) {
    return { success: false, error: "review.error" };
  }

  // Notify the seller about the new review
  const { data: idea } = await supabase
    .from("ideas")
    .select("seller_id, title")
    .eq("id", input.ideaId)
    .single();

  if (idea?.seller_id) {
    notifyNewReview(idea.seller_id, idea.title, input.rating).catch((err) =>
      console.error("Review notification error:", err)
    );
  }

  return { success: true };
}
