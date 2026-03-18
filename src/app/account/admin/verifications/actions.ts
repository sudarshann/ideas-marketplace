"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { notifyVerificationUpdate } from "@/lib/notifications/create-notification";
import type { VerificationStatus } from "@/types";

export async function updateVerificationStatus(
  verificationId: string,
  status: VerificationStatus,
  notes: string
) {
  const supabase = await createClient();

  // Verify current user is admin
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthorized" };

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (!profile || profile.role !== "admin") {
    return { error: "Forbidden" };
  }

  const updateData: Record<string, unknown> = {
    status,
    verifier_notes: notes || null,
  };

  if (status === "verified") {
    updateData.verified_at = new Date().toISOString();
  }

  // Fetch verification to get profile_id and type before updating
  const { data: verification } = await supabase
    .from("trust_verifications")
    .select("profile_id, verification_type")
    .eq("id", verificationId)
    .single();


  const { error } = await supabase
    .from("trust_verifications")
    .update(updateData)
    .eq("id", verificationId);

  if (error) return { error: error.message };

  // Trust score recalculation is triggered automatically
  // via the DB trigger on_verification_update_recalc_trust

  // Notify the user about the verification decision
  if (verification?.profile_id) {
    notifyVerificationUpdate(
      verification.profile_id,
      verification.verification_type,
      status,
    ).catch((err) => console.error("Verification notification error:", err));
  }

  revalidatePath("/admin/verifications");
  return { success: true };
}

export interface VerificationWithProfile {
  id: string;
  profile_id: string;
  verification_type: string;
  status: string;
  verified_at: string | null;
  verifier_notes: string | null;
  created_at: string;
  profiles: {
    full_name: string;
    avatar_url: string | null;
    trust_score: number;
  };
}

export async function fetchVerifications(
  statusFilter: VerificationStatus | "all" = "all"
) {
  const supabase = await createClient();

  let query = supabase
    .from("trust_verifications")
    .select(
      "id, profile_id, verification_type, status, verified_at, verifier_notes, created_at, profiles(full_name, avatar_url, trust_score)"
    )
    .order("created_at", { ascending: false });

  if (statusFilter !== "all") {
    query = query.eq("status", statusFilter);
  }

  const { data, error } = await query;

  if (error) return { data: [], error: error.message };
  return { data: (data ?? []) as unknown as VerificationWithProfile[] };
}
