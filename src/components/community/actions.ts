"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

type DiscussionCategory = "general" | "feedback" | "collaboration" | "question";

interface CreateDiscussionInput {
  title: string;
  titleTa: string;
  body: string;
  bodyTa: string;
  category: DiscussionCategory;
  ideaId?: string;
}

interface ActionResult {
  success: boolean;
  error?: string;
  id?: string;
}

export async function createDiscussion(
  input: CreateDiscussionInput
): Promise<ActionResult> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "community.loginRequired" };
  if (!input.title.trim()) return { success: false, error: "community.titleRequired" };
  if (!input.body.trim()) return { success: false, error: "community.bodyRequired" };

  const { data, error } = await supabase
    .from("discussions")
    .insert({
      author_id: user.id,
      title: input.title.trim(),
      title_ta: input.titleTa.trim() || null,
      body: input.body.trim(),
      body_ta: input.bodyTa.trim() || null,
      category: input.category,
      idea_id: input.ideaId || null,
    })
    .select("id")
    .single();
  if (error) return { success: false, error: "community.createError" };
  revalidatePath("/community");
  return { success: true, id: data.id };
}

export async function updateDiscussion(
  id: string,
  input: Omit<CreateDiscussionInput, "ideaId">
): Promise<ActionResult> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "community.loginRequired" };
  if (!input.title.trim()) return { success: false, error: "community.titleRequired" };
  if (!input.body.trim()) return { success: false, error: "community.bodyRequired" };

  const { error } = await supabase
    .from("discussions")
    .update({
      title: input.title.trim(),
      title_ta: input.titleTa.trim() || null,
      body: input.body.trim(),
      body_ta: input.bodyTa.trim() || null,
      category: input.category,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("author_id", user.id);
  if (error) return { success: false, error: "community.updateError" };
  revalidatePath("/community");
  revalidatePath(`/community/${id}`);
  return { success: true };
}

export async function deleteDiscussion(id: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "community.loginRequired" };
  const { error } = await supabase
    .from("discussions").delete().eq("id", id).eq("author_id", user.id);
  if (error) return { success: false, error: "community.deleteError" };
  revalidatePath("/community");
  return { success: true };
}

export async function createReply(input: {
  discussionId: string;
  body: string;
  bodyTa: string;
}): Promise<ActionResult> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "community.loginRequired" };
  if (!input.body.trim()) return { success: false, error: "community.replyRequired" };
  const { data, error } = await supabase
    .from("discussion_replies")
    .insert({
      discussion_id: input.discussionId,
      author_id: user.id,
      body: input.body.trim(),
      body_ta: input.bodyTa.trim() || null,
    })
    .select("id")
    .single();
  if (error) return { success: false, error: "community.replyError" };
  revalidatePath(`/community/${input.discussionId}`);
  return { success: true, id: data.id };
}

export async function deleteReply(
  replyId: string, discussionId: string
): Promise<ActionResult> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "community.loginRequired" };
  const { error } = await supabase
    .from("discussion_replies").delete().eq("id", replyId).eq("author_id", user.id);
  if (error) return { success: false, error: "community.deleteError" };
  revalidatePath(`/community/${discussionId}`);
  return { success: true };
}

export async function upsertVote(input: {
  discussionId?: string;
  replyId?: string;
  vote: 1 | -1;
}): Promise<{ success: boolean; error?: string; voteCount?: number }> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "community.loginRequired" };
  if (!input.discussionId && !input.replyId) {
    return { success: false, error: "community.voteError" };
  }
  const matchFilter: Record<string, string> = { user_id: user.id };
  if (input.discussionId) matchFilter.discussion_id = input.discussionId;
  if (input.replyId) matchFilter.reply_id = input.replyId;

  const { data: existing } = await supabase
    .from("discussion_votes").select("id, vote").match(matchFilter).maybeSingle();

  if (existing && existing.vote === input.vote) {
    const { error } = await supabase
      .from("discussion_votes").delete().eq("id", existing.id);
    if (error) return { success: false, error: "community.voteError" };
  } else if (existing) {
    const { error } = await supabase
      .from("discussion_votes").update({ vote: input.vote }).eq("id", existing.id);
    if (error) return { success: false, error: "community.voteError" };
  } else {
    const { error } = await supabase.from("discussion_votes").insert({
      discussion_id: input.discussionId || null,
      reply_id: input.replyId || null,
      user_id: user.id,
      vote: input.vote,
    });
    if (error) return { success: false, error: "community.voteError" };
  }

  const col = input.discussionId ? "discussion_id" : "reply_id";
  const val = input.discussionId || input.replyId!;
  const { data: votes } = await supabase
    .from("discussion_votes").select("vote").eq(col, val);
  const voteCount = (votes || []).reduce((sum, v) => sum + v.vote, 0);
  if (input.discussionId) {
    revalidatePath("/community");
    revalidatePath(`/community/${input.discussionId}`);
  }
  return { success: true, voteCount };
}
