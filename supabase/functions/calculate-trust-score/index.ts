import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import {
  calcProfileCompleteness,
  calcVerificationScore,
  calcReviewScore,
  calcTransactionScore,
  calcAccountAgeScore,
  computeTrustScore,
  type ProfileRow,
  type ReviewRow,
} from "../_shared/trust-score.ts";

interface TrustScoreRequest {
  profile_id: string;
}

serve(async (req: Request) => {
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  );

  let body: TrustScoreRequest;
  try {
    body = await req.json();
  } catch {
    return new Response(
      JSON.stringify({ error: "Invalid JSON body" }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }

  const { profile_id } = body;
  if (!profile_id) {
    return new Response(
      JSON.stringify({ error: "profile_id is required" }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }

  // 1. Fetch profile
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id, full_name, bio, avatar_url, phone, location, created_at")
    .eq("id", profile_id)
    .single();

  if (profileError || !profile) {
    return new Response(
      JSON.stringify({ error: "Profile not found", details: profileError?.message }),
      { status: 404, headers: { "Content-Type": "application/json" } }
    );
  }

  // 2. Fetch verifications
  const { data: verifications } = await supabase
    .from("trust_verifications")
    .select("verification_type, status")
    .eq("profile_id", profile_id);

  // 3. Fetch reviews received as a seller (reviews on the user's ideas)
  const { data: sellerIdeas } = await supabase
    .from("ideas")
    .select("id")
    .eq("seller_id", profile_id);

  const ideaIds = (sellerIdeas ?? []).map((i: { id: string }) => i.id);

  let reviews: ReviewRow[] = [];
  if (ideaIds.length > 0) {
    const { data: reviewData } = await supabase
      .from("reviews")
      .select("rating")
      .in("idea_id", ideaIds);
    reviews = reviewData ?? [];
  }

  // 4. Count completed transactions as seller
  let transactionCount = 0;
  if (ideaIds.length > 0) {
    const { count } = await supabase
      .from("transactions")
      .select("id", { count: "exact", head: true })
      .in("idea_id", ideaIds)
      .eq("status", "captured");
    transactionCount = count ?? 0;
  }

  // 5. Compute component scores
  const components = {
    profileCompleteness: calcProfileCompleteness(profile as ProfileRow),
    verificationStatus: calcVerificationScore(verifications ?? []),
    reviewAverage: calcReviewScore(reviews),
    transactionCount: calcTransactionScore(transactionCount),
    accountAge: calcAccountAgeScore(profile.created_at),
  };

  const trustScore = computeTrustScore(components);

  // 6. Store computed score in profiles.trust_score
  const { error: updateError } = await supabase
    .from("profiles")
    .update({ trust_score: trustScore })
    .eq("id", profile_id);

  if (updateError) {
    return new Response(
      JSON.stringify({ error: "Failed to update trust score", details: updateError.message }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }

  return new Response(
    JSON.stringify({
      ok: true,
      profile_id,
      trust_score: trustScore,
      components,
    }),
    { status: 200, headers: { "Content-Type": "application/json" } }
  );
});
