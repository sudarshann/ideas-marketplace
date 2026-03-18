"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useTranslation } from "@/hooks/use-translation";
import { useAuthStore } from "@/stores/auth-store";
import { createClient } from "@/lib/supabase/client";
import { IdeaForm, type IdeaFormData } from "@/components/ideas";
import { updateIdea } from "../../actions";

interface Category {
  id: string;
  name: string;
  name_ta: string;
}

export default function EditIdeaPage() {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const { session } = useAuthStore();
  const router = useRouter();
  const [initialData, setInitialData] = useState<Partial<IdeaFormData> | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!session?.user?.id || !id) return;
    const supabase = createClient();

    Promise.all([
      supabase
        .from("ideas")
        .select("title, title_ta, description, description_ta, classification, category, price_paise, media_urls")
        .eq("id", id)
        .eq("seller_id", session.user.id)
        .single(),
      supabase.from("categories").select("id, name, name_ta").order("name"),
    ]).then(([ideaRes, catRes]) => {
      if (ideaRes.data) {
        const d = ideaRes.data as any;
        setInitialData({
          title: d.title,
          title_ta: d.title_ta ?? "",
          description: d.description ?? d.full_content ?? "",
          description_ta: d.description_ta ?? "",
          classification: d.classification,
          category: d.category,
          price: d.price_paise / 100,
          media_urls: d.media_urls ?? [],
        });
      }
      setCategories((catRes.data as Category[]) ?? []);
      setLoading(false);
    });
  }, [session?.user?.id, id]);


  async function handleSubmit(data: IdeaFormData) {
    await updateIdea(id, data);
    router.push("/my-ideas");
  }

  if (loading) {
    return <p className="text-muted-foreground">{t("common.loading")}</p>;
  }

  if (!initialData || !session?.user?.id) {
    return <p className="text-muted-foreground">{t("common.noResults")}</p>;
  }

  return (
    <div className="max-w-2xl">
      <IdeaForm
        mode="edit"
        sellerId={session.user.id}
        ideaId={id}
        initialData={initialData}
        onSubmit={handleSubmit}
        categories={categories}
      />
    </div>
  );
}
