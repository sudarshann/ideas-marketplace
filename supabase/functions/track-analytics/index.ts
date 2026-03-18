import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const VALID_EVENT_TYPES = ["view", "save", "inquiry"] as const;
type EventType = (typeof VALID_EVENT_TYPES)[number];

interface TrackAnalyticsRequest {
  idea_id: string;
  event_type: EventType;
}

const COLUMN_MAP: Record<EventType, string> = {
  view: "views",
  save: "saves",
  inquiry: "inquiries",
};

serve(async (req: Request) => {
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  // Validate JWT from Authorization header
  const authHeader = req.headers.get("Authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return new Response(
      JSON.stringify({ error: "Missing or invalid Authorization header" }),
      { status: 401, headers: { "Content-Type": "application/json" } }
    );
  }

  const token = authHeader.replace("Bearer ", "");

  const supabaseAuth = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_ANON_KEY")!,
    { global: { headers: { Authorization: `Bearer ${token}` } } }
  );

  const {
    data: { user },
    error: userError,
  } = await supabaseAuth.auth.getUser();

  if (userError || !user) {
    return new Response(
      JSON.stringify({ error: "Invalid or expired token" }),
      { status: 401, headers: { "Content-Type": "application/json" } }
    );
  }

  // Parse and validate request body
  let body: TrackAnalyticsRequest;
  try {
    body = await req.json();
  } catch {
    return new Response(
      JSON.stringify({ error: "Invalid JSON body" }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }

  const { idea_id, event_type } = body;

  if (!idea_id) {
    return new Response(
      JSON.stringify({ error: "idea_id is required" }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }

  if (!event_type || !VALID_EVENT_TYPES.includes(event_type)) {
    return new Response(
      JSON.stringify({
        error: `event_type must be one of: ${VALID_EVENT_TYPES.join(", ")}`,
      }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }

  // Use service role client for DB operations (bypasses RLS)
  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  );

  // Verify the idea exists
  const { data: idea, error: ideaError } = await supabase
    .from("ideas")
    .select("id")
    .eq("id", idea_id)
    .single();

  if (ideaError || !idea) {
    return new Response(
      JSON.stringify({ error: "Idea not found" }),
      { status: 404, headers: { "Content-Type": "application/json" } }
    );
  }

  // Upsert analytics: INSERT or INCREMENT on conflict
  const column = COLUMN_MAP[event_type];
  const today = new Date().toISOString().split("T")[0];

  const { error: rpcError } = await supabase.rpc(
    "upsert_idea_analytics",
    { p_idea_id: idea_id, p_date: today, p_column: column }
  );

  if (rpcError) {
    return new Response(
      JSON.stringify({
        error: "Failed to track analytics",
        details: rpcError.message,
      }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }

  return new Response(
    JSON.stringify({ ok: true, idea_id, event_type, date: today }),
    { status: 200, headers: { "Content-Type": "application/json" } }
  );
});
