"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export interface ServiceFormData {
  service_type: "legal" | "financial" | "marketing" | "technical";
  title: string;
  description: string;
  price: number;
}

export async function createService(data: ServiceFormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { error } = await supabase.from("partner_services").insert({
    partner_id: user.id,
    service_type: data.service_type,
    title: data.title,
    description: data.description,
    price: Math.round(data.price * 100),
    active: true,
  });

  if (error) throw new Error(error.message);
  revalidatePath("/partner/services");
}

export async function updateService(id: string, data: ServiceFormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { error } = await supabase
    .from("partner_services")
    .update({
      service_type: data.service_type,
      title: data.title,
      description: data.description,
      price: Math.round(data.price * 100),
    })
    .eq("id", id)
    .eq("partner_id", user.id);

  if (error) throw new Error(error.message);
  revalidatePath("/partner/services");
}

export async function deleteService(id: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { error } = await supabase
    .from("partner_services")
    .delete()
    .eq("id", id)
    .eq("partner_id", user.id);

  if (error) throw new Error(error.message);
  revalidatePath("/partner/services");
}

export async function toggleServiceActive(id: string, active: boolean) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { error } = await supabase
    .from("partner_services")
    .update({ active })
    .eq("id", id)
    .eq("partner_id", user.id);

  if (error) throw new Error(error.message);
  revalidatePath("/partner/services");
}
