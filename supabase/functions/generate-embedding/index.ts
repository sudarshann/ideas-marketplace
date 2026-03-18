import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const OPENAI_API_URL = "https://api.openai.com/v1/embeddings";
const EMBEDDING_MODEL = "text-embedding-ada-002";

interface EmbeddingRequest {
  idea_id: string;
}

serve(async (req: Request) => {
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  const openaiKey = Deno.env.get("OPENAI_API_KEY");
  if (!openaiKey) {
    return new Response(
      JSON.stringify({ error: "OPENAI_API_KEY not configured" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  );

  let body: EmbeddingRequest;
  try {
    body = await req.json();
  } catch {
    return new Response(
      JSON.stringify({ error: "Invalid JSON body" }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }

  const { idea_id } = body;
  if (!idea_id) {
    return new Response(
      JSON.stringify({ error: "idea_id is required" }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }


  // Fetch the idea content
  const { data: idea, error: fetchError } = await supabase
    .from("ideas")
    .select("title, title_ta, description, description_ta")
    .eq("id", idea_id)
    .single();

  if (fetchError || !idea) {
    return new Response(
      JSON.stringify({ error: "Idea not found", details: fetchError?.message }),
      { status: 404, headers: { "Content-Type": "application/json" } }
    );
  }

  // Combine text fields into a single string for embedding
  const parts = [
    idea.title,
    idea.title_ta,
    idea.description,
    idea.description_ta,
  ].filter(Boolean);

  const inputText = parts.join(" ").trim();
  if (!inputText) {
    return new Response(
      JSON.stringify({ error: "Idea has no text content to embed" }),
      { status: 422, headers: { "Content-Type": "application/json" } }
    );
  }

  // Call OpenAI embeddings API
  const openaiRes = await fetch(OPENAI_API_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${openaiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ input: inputText, model: EMBEDDING_MODEL }),
  });

  if (!openaiRes.ok) {
    const errBody = await openaiRes.text();
    return new Response(
      JSON.stringify({ error: "OpenAI API error", details: errBody }),
      { status: 502, headers: { "Content-Type": "application/json" } }
    );
  }

  const openaiData = await openaiRes.json();
  const embedding = openaiData?.data?.[0]?.embedding;
  if (!embedding || !Array.isArray(embedding)) {
    return new Response(
      JSON.stringify({ error: "Invalid embedding response from OpenAI" }),
      { status: 502, headers: { "Content-Type": "application/json" } }
    );
  }

  // Store the embedding vector on the idea row
  const { error: updateError } = await supabase
    .from("ideas")
    .update({ embedding: JSON.stringify(embedding) })
    .eq("id", idea_id);

  if (updateError) {
    return new Response(
      JSON.stringify({ error: "Failed to store embedding", details: updateError.message }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }

  return new Response(
    JSON.stringify({ ok: true, idea_id, dimensions: embedding.length }),
    { status: 200, headers: { "Content-Type": "application/json" } }
  );
});
