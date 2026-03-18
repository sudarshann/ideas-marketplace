"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { IdeaFormData } from "@/components/ideas/idea-form";

export async function createIdea(data: IdeaFormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { error } = await supabase.from("ideas").insert({
    seller_id: user.id,
    title: data.title,
    title_ta: data.title_ta,
    description: data.description,
    description_ta: data.description_ta,
    classification: data.classification,
    category: data.category,
    snippet: data.description.slice(0, 200),
    full_content: data.description,
    language: "en",
    pricing_tier: "builder",
    price_paise: Math.round(data.price * 100),
    media_urls: data.media_urls,
    status: "draft",
  });

  if (error) throw new Error(error.message);
  revalidatePath("/my-ideas");
}

export async function updateIdea(ideaId: string, data: IdeaFormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { error } = await supabase
    .from("ideas")
    .update({
      title: data.title,
      title_ta: data.title_ta,
      description: data.description,
      description_ta: data.description_ta,
      classification: data.classification,
      category: data.category,
      snippet: data.description.slice(0, 200),
      full_content: data.description,
      price_paise: Math.round(data.price * 100),
      media_urls: data.media_urls,
      updated_at: new Date().toISOString(),
    })
    .eq("id", ideaId)
    .eq("seller_id", user.id);

  if (error) throw new Error(error.message);
  revalidatePath("/my-ideas");
}

export async function deleteIdea(ideaId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { error } = await supabase
    .from("ideas")
    .delete()
    .eq("id", ideaId)
    .eq("seller_id", user.id);

  if (error) throw new Error(error.message);
  revalidatePath("/my-ideas");
}

export async function updateIdeaStatus(ideaId: string, status: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const allowed = ["draft", "archived"];
  if (!allowed.includes(status)) throw new Error("Invalid status transition");

  const { error } = await supabase
    .from("ideas")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", ideaId)
    .eq("seller_id", user.id);

  if (error) throw new Error(error.message);
  revalidatePath("/my-ideas");
}
