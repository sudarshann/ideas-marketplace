import type { SupabaseClient } from "@supabase/supabase-js";

export interface TextSearchOptions {
  classification?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  language?: string;
  limit?: number;
  offset?: number;
}

export interface TextSearchResult {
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
  rank: number;
  created_at: string;
}

const DEFAULT_LIMIT = 20;

/**
 * Execute full-text search on ideas using the stored fts tsvector column.
 * Calls the search_ideas_by_text RPC function.
 */
export async function textSearch(
  supabase: SupabaseClient,
  query: string,
  options: TextSearchOptions = {}
): Promise<TextSearchResult[]> {
  const {
    classification,
    category,
    minPrice,
    maxPrice,
    language,
    limit = DEFAULT_LIMIT,
    offset = 0,
  } = options;

  const { data, error } = await supabase.rpc("search_ideas_by_text", {
    query_text: query,
    match_count: limit,
    match_offset: offset,
    filter_classification: classification ?? null,
    filter_category: category ?? null,
    filter_min_price: minPrice ?? null,
    filter_max_price: maxPrice ?? null,
    filter_language: language ?? null,
  });

  if (error) {
    throw new Error(`Text search failed: ${error.message}`);
  }

  return (data ?? []) as TextSearchResult[];
}
