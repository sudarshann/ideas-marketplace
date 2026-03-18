import { notFound } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { IdeaDetail } from "@/components/ideas/idea-detail";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function IdeaDetailPage({ params }: PageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: idea, error } = await supabase
    .from("ideas")
    .select(
      `id, title, title_ta, description, description_ta, snippet,
       classification, category, price_paise, currency, media_urls, created_at,
       seller:profiles!ideas_seller_id_fkey(
         id, full_name, avatar_url, bio, location, trust_score
       )`
    )
    .eq("id", id)
    .eq("status", "published")
    .single();

  if (error || !idea) {
    notFound();
  }

  // Supabase returns joined relations as arrays; flatten to single object
  const seller = Array.isArray(idea.seller) ? idea.seller[0] : idea.seller;

  if (!seller) {
    notFound();
  }

  const ideaData = {
    id: idea.id,
    title: idea.title,
    title_ta: idea.title_ta ?? undefined,
    description: idea.description ?? idea.snippet,
    description_ta: idea.description_ta ?? undefined,
    snippet: idea.snippet,
    classification: idea.classification,
    category: idea.category,
    price_paise: idea.price_paise,
    currency: idea.currency ?? "INR",
    media_urls: idea.media_urls as string[] | undefined,
    created_at: idea.created_at,
    seller: {
      id: seller.id,
      full_name: seller.full_name,
      avatar_url: seller.avatar_url,
      bio: seller.bio ?? undefined,
      location: seller.location ?? undefined,
      trust_score: seller.trust_score ?? 0,
    },
  };

  return (
    <main className="container mx-auto max-w-6xl px-4 py-8">
      <nav className="mb-6">
        <Link
          href="/marketplace"
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          ← Back to Marketplace
        </Link>
      </nav>
      <IdeaDetail idea={ideaData} />
    </main>
  );
}
