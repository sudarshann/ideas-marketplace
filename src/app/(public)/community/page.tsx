import { createClient } from "@/lib/supabase/server";
import { CommunityContent } from "./community-content";

const CATEGORIES = ["all", "general", "feedback", "collaboration", "question"];

interface Props {
  searchParams: Promise<{ category?: string; sort?: string; page?: string }>;
}

export default async function CommunityPage({ searchParams }: Props) {
  const params = await searchParams;
  const category = CATEGORIES.includes(params.category || "") ? params.category! : "all";
  const sort = params.sort === "popular" ? "popular" : "recent";
  const page = Math.max(1, parseInt(params.page || "1", 10));
  const perPage = 20;

  const supabase = await createClient();

  // Get current user (may be null for anonymous visitors)
  const { data: { user } } = await supabase.auth.getUser();

  let query = supabase
    .from("discussions")
    .select("id, title, title_ta, body, body_ta, category, pinned, created_at, profiles:author_id(full_name, avatar_url)", { count: "exact" });

  if (category !== "all") query = query.eq("category", category);
  if (sort === "popular") {
    query = query.order("pinned", { ascending: false }).order("created_at", { ascending: false });
  } else {
    query = query.order("pinned", { ascending: false }).order("created_at", { ascending: false });
  }

  query = query.range((page - 1) * perPage, page * perPage - 1);
  const { data, count } = await query;

  const discussionIds = (data || []).map((d) => d.id);

  // Fetch vote counts for all discussions on this page
  let voteCounts: Record<string, number> = {};
  if (discussionIds.length > 0) {
    const { data: votes } = await supabase
      .from("discussion_votes")
      .select("discussion_id, vote")
      .in("discussion_id", discussionIds);

    if (votes) {
      for (const v of votes) {
        if (v.discussion_id) {
          voteCounts[v.discussion_id] = (voteCounts[v.discussion_id] || 0) + v.vote;
        }
      }
    }
  }


  // Fetch current user's votes (if logged in)
  let userVotes: Record<string, 1 | -1> = {};
  if (user && discussionIds.length > 0) {
    const { data: myVotes } = await supabase
      .from("discussion_votes")
      .select("discussion_id, vote")
      .eq("user_id", user.id)
      .in("discussion_id", discussionIds);

    if (myVotes) {
      for (const v of myVotes) {
        if (v.discussion_id) {
          userVotes[v.discussion_id] = v.vote as 1 | -1;
        }
      }
    }
  }

  const discussions = (data || []).map((d) => ({
    ...d,
    author: Array.isArray(d.profiles) ? d.profiles[0] : d.profiles,
    reply_count: 0,
    vote_count: voteCounts[d.id] || 0,
    user_vote: userVotes[d.id] || null,
  }));

  return (
    <CommunityContent
      discussions={discussions}
      category={category}
      sort={sort}
      page={page}
      totalCount={count || 0}
      perPage={perPage}
    />
  );
}
