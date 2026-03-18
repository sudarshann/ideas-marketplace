import type { SupabaseClient } from "@supabase/supabase-js";

const OPENAI_API_URL = "https://api.openai.com/v1/embeddings";
const EMBEDDING_MODEL = "text-embedding-ada-002";
const SIMILARITY_THRESHOLD = 0.5;
const DEFAULT_LIMIT = 20;

export interface SemanticSearchOptions {
  classification?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  language?: string;
  limit?: number;
  offset?: number;
}

export interface SearchResult {
  id: string;
  title: string;
  title_ta: string;
  classification: string;
  category: string;
  description: string;
  description_ta: string;
  price_paise: number;
  currency: string;
  status: string;
  seller_id: string;
  similarity: number;
  created_at: string;
}

/**
 * Generate an embedding vector for the given text via OpenAI API.
 */
export async function generateQueryEmbedding(
  text: string
): Promise<number[]> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error("OPENAI_API_KEY is not configured");
  }

  const response = await fetch(OPENAI_API_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ input: text, model: EMBEDDING_MODEL }),
  });

  if (!response.ok) {
    const errBody = await response.text();
    throw new Error(`OpenAI API error (${response.status}): ${errBody}`);
  }

  const data = await response.json();
  const embedding = data?.data?.[0]?.embedding;

  if (!embedding || !Array.isArray(embedding)) {
    throw new Error("Invalid embedding response from OpenAI");
  }

  return embedding as number[];
}

/**
 * Execute cosine similarity search on ideas.embedding via pgvector RPC.
 */
export async function semanticSearch(
  supabase: SupabaseClient,
  embedding: number[],
  options: SemanticSearchOptions = {}
): Promise<SearchResult[]> {
  const {
    classification,
    category,
    minPrice,
    maxPrice,
    language,
    limit = DEFAULT_LIMIT,
    offset = 0,
  } = options;

  const { data, error } = await supabase.rpc("search_ideas_by_embedding", {
    query_embedding: JSON.stringify(embedding),
    similarity_threshold: SIMILARITY_THRESHOLD,
    match_count: limit,
    match_offset: offset,
    filter_classification: classification ?? null,
    filter_category: category ?? null,
    filter_min_price: minPrice ?? null,
    filter_max_price: maxPrice ?? null,
    filter_language: language ?? null,
  });

  if (error) {
    throw new Error(`Semantic search failed: ${error.message}`);
  }

  return (data ?? []) as SearchResult[];
}
