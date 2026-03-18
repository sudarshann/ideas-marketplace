import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { MentorsContent } from "./mentors-content";

const PAGE_SIZE = 12;

interface SearchParams {
  expertise?: string;
  minRate?: string;
  maxRate?: string;
}

export default async function MentorsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const supabase = await createClient();

  // Fetch all mentor profiles joined with profiles
  let query = supabase
    .from("mentor_profiles")
    .select(
      "id, profile_id, expertise, hourly_rate, verified, bio_extended, profile:profiles!mentor_profiles_profile_id_fkey(id, full_name, avatar_url, bio)",
    );

  // Filter by hourly rate range
  if (params.minRate) {
    const min = parseInt(params.minRate, 10);
    if (!isNaN(min)) query = query.gte("hourly_rate", min);
  }
  if (params.maxRate) {
    const max = parseInt(params.maxRate, 10);
    if (!isNaN(max)) query = query.lte("hourly_rate", max);
  }

  query = query.order("verified", { ascending: false }).order("hourly_rate");

  const { data: mentors } = await query;

  // Flatten joined profile relation
  const mappedMentors = (mentors ?? []).map((m) => ({
    ...m,
    profile: Array.isArray(m.profile) ? m.profile[0] : m.profile,
  }));

  // Client-side expertise filtering (jsonb array)
  const filtered = params.expertise
    ? mappedMentors.filter((m) =>
        (m.expertise as string[]).some(
          (e: string) => e.toLowerCase() === params.expertise!.toLowerCase(),
        ),
      )
    : mappedMentors;

  // Collect unique expertise tags for filter dropdown
  const tagSet = new Set<string>();
  (mentors ?? []).forEach((m) => {
    (m.expertise as string[]).forEach((tag: string) => tagSet.add(tag));
  });
  const expertiseTags = Array.from(tagSet).sort();

  return (
    <Suspense>
      <MentorsContent mentors={filtered as any} expertiseTags={expertiseTags} />
    </Suspense>
  );
}
