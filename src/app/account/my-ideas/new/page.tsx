"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslation } from "@/hooks/use-translation";
import { useAuthStore } from "@/stores/auth-store";
import { createClient } from "@/lib/supabase/client";
import { IdeaForm, type IdeaFormData } from "@/components/ideas";
import { createIdea } from "../actions";

interface Category {
  id: string;
  name: string;
  name_ta: string;
}

export default function NewIdeaPage() {
  const { t } = useTranslation();
  const { session } = useAuthStore();
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    const supabase = createClient();
    supabase
      .from("categories")
      .select("id, name, name_ta")
      .order("name")
      .then(({ data }) => setCategories((data as Category[]) ?? []));
  }, []);

  async function handleSubmit(data: IdeaFormData) {
    await createIdea(data);
    router.push("/my-ideas");
  }

  if (!session?.user?.id) return null;

  return (
    <div className="max-w-2xl">
      <IdeaForm
        mode="create"
        sellerId={session.user.id}
        onSubmit={handleSubmit}
        categories={categories}
      />
    </div>
  );
}
