import { notFound } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { IdeaGrid } from "@/components/ideas/idea-grid";
import { MapPin, Star } from "lucide-react";
import type { Classification } from "@/types";
import type { IdeaCardData } from "@/components/ideas/idea-card";

interface PageProps {
  params: Promise<{ id: string }>;
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function getTrustLabel(score: number): string {
  if (score >= 80) return "High";
  if (score >= 50) return "Medium";
  return "Low";
}

export default async function PublicProfilePage({ params }: PageProps) {
  const { id } = await params;
  const supabase = await createClient();

  // Fetch profile
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id, full_name, avatar_url, bio, role, location, trust_score, created_at")
    .eq("id", id)
    .single();

  if (profileError || !profile) {
    notFound();
  }

  // Fetch active ideas by this user
  const { data: rawIdeas } = await supabase
    .from("ideas")
    .select(
      "id, title, title_ta, classification, snippet, price_paise, media_urls"
    )
    .eq("seller_id", id)
    .eq("status", "published")
    .order("created_at", { ascending: false })
    .limit(12);

  const ideas: IdeaCardData[] = (rawIdeas ?? []).map((idea) => ({
    id: idea.id,
    title: idea.title,
    title_ta: idea.title_ta ?? undefined,
    classification: idea.classification as Classification,
    snippet: idea.snippet,
    price_paise: idea.price_paise,
    media_urls: idea.media_urls as string[] | undefined,
    seller: {
      id: profile.id,
      full_name: profile.full_name,
      avatar_url: profile.avatar_url,
    },
  }));

  // Fetch reviews for ideas by this user
  const ideaIds = ideas.map((i) => i.id);
  let avgRating: number | null = null;
  let reviewCount = 0;

  if (ideaIds.length > 0) {
    const { data: reviews } = await supabase
      .from("reviews")
      .select("rating")
      .in("idea_id", ideaIds);

    if (reviews && reviews.length > 0) {
      reviewCount = reviews.length;
      const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
      avgRating = Math.round((sum / reviewCount) * 10) / 10;
    }
  }

  const memberDate = new Date(profile.created_at).toLocaleDateString();

  return (
    <main className="container mx-auto max-w-4xl px-4 py-8">
      <nav className="mb-6">
        <Link
          href="/marketplace"
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          ← Back to Marketplace
        </Link>
      </nav>

      {/* Profile header */}
      <Card className="mb-8">
        <CardContent className="flex flex-col items-center gap-4 p-6 sm:flex-row sm:items-start">
          <Avatar className="h-20 w-20">
            <AvatarImage
              src={profile.avatar_url ?? undefined}
              alt={profile.full_name}
            />
            <AvatarFallback className="text-lg">
              {getInitials(profile.full_name) || "?"}
            </AvatarFallback>
          </Avatar>

          <div className="flex-1 space-y-2 text-center sm:text-left">
            <div className="flex flex-col items-center gap-2 sm:flex-row">
              <h1 className="text-xl font-semibold">{profile.full_name}</h1>
              <Badge variant="secondary" className="capitalize">
                {profile.role}
              </Badge>
            </div>

            {profile.bio && (
              <p className="text-sm text-muted-foreground leading-relaxed">
                {profile.bio}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-center gap-4 text-sm text-muted-foreground sm:justify-start">
              {profile.location && (
                <span className="flex items-center gap-1">
                  <MapPin className="size-3.5" />
                  {profile.location}
                </span>
              )}
              {avgRating !== null && (
                <span className="flex items-center gap-1">
                  <Star className="size-3.5 fill-yellow-400 text-yellow-400" />
                  {avgRating} ({reviewCount})
                </span>
              )}
              <span>Member since {memberDate}</span>
            </div>

            {/* Trust score */}
            <div className="max-w-xs pt-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Trust Score</span>
                <span className="font-medium">
                  {profile.trust_score}/100 · {getTrustLabel(profile.trust_score)}
                </span>
              </div>
              <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{ width: `${profile.trust_score}%` }}
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Active listings */}
      <section className="mb-8">
        <h2 className="mb-4 text-lg font-semibold">Active Listings</h2>
        {ideas.length > 0 ? (
          <IdeaGrid ideas={ideas} />
        ) : (
          <p className="text-sm text-muted-foreground">
            No active listings yet.
          </p>
        )}
      </section>

      {/* Reviews placeholder */}
      <section>
        <h2 className="mb-4 text-lg font-semibold">Reviews</h2>
        <Card>
          <CardContent className="flex min-h-[100px] items-center justify-center p-6">
            <p className="text-sm text-muted-foreground">
              Reviews will appear here once available.
            </p>
          </CardContent>
        </Card>
      </section>
    </main>
  );
}
