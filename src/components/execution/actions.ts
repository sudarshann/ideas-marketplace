"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

interface ActionResult {
  success: boolean;
  error?: string;
  id?: string;
}

export async function createPlan(input: {
  ideaId: string;
  title: string;
}): Promise<ActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "community.loginRequired" };
  if (!input.title.trim())
    return { success: false, error: "execution.createError" };

  const { data, error } = await supabase
    .from("execution_plans")
    .insert({
      idea_id: input.ideaId,
      owner_id: user.id,
      title: input.title.trim(),
      status: "planning",
    })
    .select("id")
    .single();

  if (error) return { success: false, error: "execution.createError" };
  revalidatePath("/execution");
  return { success: true, id: data.id };
}

export async function updatePlan(
  id: string,
  input: { title: string; status: string }
): Promise<ActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "community.loginRequired" };

  const { error } = await supabase
    .from("execution_plans")
    .update({
      title: input.title.trim(),
      status: input.status,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("owner_id", user.id);

  if (error) return { success: false, error: "execution.updateError" };
  revalidatePath("/execution");
  revalidatePath(`/execution/${id}`);
  return { success: true };
}

export async function deletePlan(id: string): Promise<ActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "community.loginRequired" };

  const { error } = await supabase
    .from("execution_plans")
    .delete()
    .eq("id", id)
    .eq("owner_id", user.id);

  if (error) return { success: false, error: "execution.deleteError" };
  revalidatePath("/execution");
  return { success: true };
}



export async function createMilestone(input: {
  planId: string;
  title: string;
  description?: string;
  dueDate?: string;
}): Promise<ActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "community.loginRequired" };
  if (!input.title.trim())
    return { success: false, error: "execution.milestoneCreateError" };

  const { data: existing } = await supabase
    .from("execution_milestones")
    .select("order_index")
    .eq("plan_id", input.planId)
    .order("order_index", { ascending: false })
    .limit(1);

  const nextIndex = existing && existing.length > 0 ? existing[0].order_index + 1 : 0;

  const { data, error } = await supabase
    .from("execution_milestones")
    .insert({
      plan_id: input.planId,
      title: input.title.trim(),
      description: input.description?.trim() ?? "",
      due_date: input.dueDate || null,
      status: "pending",
      order_index: nextIndex,
    })
    .select("id")
    .single();

  if (error) return { success: false, error: "execution.milestoneCreateError" };
  revalidatePath(`/execution/${input.planId}`);
  return { success: true, id: data.id };
}

export async function updateMilestone(
  id: string,
  input: { title: string; description: string; dueDate?: string }
): Promise<ActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "community.loginRequired" };

  const { data: milestone } = await supabase
    .from("execution_milestones")
    .select("plan_id")
    .eq("id", id)
    .single();

  if (!milestone) return { success: false, error: "execution.milestoneUpdateError" };

  const { error } = await supabase
    .from("execution_milestones")
    .update({
      title: input.title.trim(),
      description: input.description.trim(),
      due_date: input.dueDate || null,
    })
    .eq("id", id);

  if (error) return { success: false, error: "execution.milestoneUpdateError" };
  revalidatePath(`/execution/${milestone.plan_id}`);
  return { success: true };
}

export async function deleteMilestone(
  id: string,
  planId: string
): Promise<ActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "community.loginRequired" };

  const { error } = await supabase
    .from("execution_milestones")
    .delete()
    .eq("id", id);

  if (error) return { success: false, error: "execution.deleteError" };
  revalidatePath(`/execution/${planId}`);
  return { success: true };
}

export async function updateMilestoneStatus(
  id: string,
  status: string,
  planId: string
): Promise<ActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "community.loginRequired" };

  const { error } = await supabase
    .from("execution_milestones")
    .update({ status })
    .eq("id", id);

  if (error) return { success: false, error: "execution.milestoneUpdateError" };
  revalidatePath(`/execution/${planId}`);
  return { success: true };
}

export async function reorderMilestones(
  planId: string,
  orderedIds: string[]
): Promise<ActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "community.loginRequired" };

  const updates = orderedIds.map((id, index) =>
    supabase
      .from("execution_milestones")
      .update({ order_index: index })
      .eq("id", id)
      .eq("plan_id", planId)
  );

  const results = await Promise.all(updates);
  const hasError = results.some((r) => r.error);

  if (hasError) return { success: false, error: "execution.milestoneUpdateError" };
  revalidatePath(`/execution/${planId}`);
  return { success: true };
}
