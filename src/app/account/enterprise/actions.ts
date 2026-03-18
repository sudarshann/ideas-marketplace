"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type CompanySize = "1-10" | "11-50" | "51-200" | "201-500" | "500+";
export type SubscriptionTier = "basic" | "pro" | "enterprise";

export interface EnterpriseFormData {
  company_name: string;
  company_size: CompanySize;
  industry: string;
}

export interface EnterpriseAccount {
  id: string;
  profile_id: string;
  company_name: string;
  company_size: CompanySize;
  industry: string;
  verified: boolean;
  subscription_tier: SubscriptionTier;
  created_at: string;
}

export async function getEnterpriseAccount(): Promise<EnterpriseAccount | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from("enterprise_accounts")
    .select("*")
    .eq("profile_id", user.id)
    .maybeSingle();

  return data as EnterpriseAccount | null;
}

export async function createEnterpriseAccount(data: EnterpriseFormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { error } = await supabase.from("enterprise_accounts").insert({
    profile_id: user.id,
    company_name: data.company_name,
    company_size: data.company_size,
    industry: data.industry,
  });

  if (error) throw new Error(error.message);
  revalidatePath("/enterprise");
}

export async function updateEnterpriseAccount(data: EnterpriseFormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { error } = await supabase
    .from("enterprise_accounts")
    .update({
      company_name: data.company_name,
      company_size: data.company_size,
      industry: data.industry,
    })
    .eq("profile_id", user.id);

  if (error) throw new Error(error.message);
  revalidatePath("/enterprise");
}
