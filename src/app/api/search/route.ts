import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  generateQueryEmbedding,
  semanticSearch,
  type SearchResult,
} from "@/lib/search/semantic-search";
import { textSearch, type TextSearchResult } from "@/lib/search/text-search";

/** Weight for full-text search score in the blended result */
const FTS_WEIGHT = 0.4;
/** Weight for semantic search score in the blended result */
const SEMANTIC_WEIGHT = 0.6;

interface BlendedResult {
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
 * Merge text search and semantic search results with score blending.
 * Ideas appearing in both result sets get a combined score;
 * ideas in only one set use that score alone (weighted).
 */
function blendResults(
  textResults: TextSearchResult[],
  semanticResults: SearchResult[]
): BlendedResult[] {
  const maxRank = textResults.reduce((m, r) => Math.max(m, r.rank), 0) || 1;
  const map = new Map<string, BlendedResult & { _score: number }>();

  for (const r of textResults) {
    const normRank = r.rank / maxRank;
    map.set(r.id, {
      id: r.id,
      title: r.title,
      title_ta: r.title_ta,
      classification: r.classification,
      category: r.category,
      description: r.description,
      description_ta: r.description_ta,
      price_paise: r.price_paise,
      currency: r.currency,
      status: r.status,
      seller_id: r.seller_id,
      created_at: r.created_at,
      similarity: normRank * FTS_WEIGHT,
      _score: normRank * FTS_WEIGHT,
    });
  }


  for (const r of semanticResults) {
    const existing = map.get(r.id);
    if (existing) {
      existing._score += r.similarity * SEMANTIC_WEIGHT;
      existing.similarity = existing._score;
    } else {
      map.set(r.id, {
        id: r.id,
        title: r.title,
        title_ta: r.title_ta,
        classification: r.classification,
        category: r.category,
        description: r.description,
        description_ta: r.description_ta,
        price_paise: r.price_paise,
        currency: r.currency,
        status: r.status,
        seller_id: r.seller_id,
        created_at: r.created_at,
        similarity: r.similarity * SEMANTIC_WEIGHT,
        _score: r.similarity * SEMANTIC_WEIGHT,
      });
    }
  }

  return Array.from(map.values())
    .sort((a, b) => b._score - a._score)
    .map(({ _score, ...rest }) => rest);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      query, classification, category,
      minPrice, maxPrice, language, limit, offset,
    } = body as {
      query?: string;
      classification?: string;
      category?: string;
      minPrice?: number;
      maxPrice?: number;
      language?: string;
      limit?: number;
      offset?: number;
    };

    if (!query || typeof query !== "string" || query.trim().length === 0) {
      return NextResponse.json(
        { error: "query is required and must be a non-empty string" },
        { status: 400 }
      );
    }

    const trimmedQuery = query.trim();
    if (trimmedQuery.length > 500) {
      return NextResponse.json(
        { error: "query must be 500 characters or fewer" },
        { status: 400 }
      );
    }

    const searchLimit = Math.min(limit ?? 20, 50);
    const searchOffset = offset ?? 0;
    const filterOpts = { classification, category, minPrice, maxPrice, language };
    const supabase = createAdminClient();

    // Run text search (always available) and semantic search in parallel.
    // Semantic search may fail if OpenAI key is missing — fall back to text only.
    const textPromise = textSearch(supabase, trimmedQuery, {
      ...filterOpts, limit: searchLimit, offset: searchOffset,
    });

    let semanticResults: SearchResult[] = [];
    try {
      const embedding = await generateQueryEmbedding(trimmedQuery);
      semanticResults = await semanticSearch(supabase, embedding, {
        ...filterOpts, limit: searchLimit, offset: searchOffset,
      });
    } catch {
      // Semantic search unavailable — text search still provides results
    }

    const textResults = await textPromise;

    const results =
      semanticResults.length > 0
        ? blendResults(textResults, semanticResults)
        : textResults.map((r) => ({
            id: r.id,
            title: r.title,
            title_ta: r.title_ta,
            classification: r.classification,
            category: r.category,
            description: r.description,
            description_ta: r.description_ta,
            price_paise: r.price_paise,
            currency: r.currency,
            status: r.status,
            seller_id: r.seller_id,
            similarity: r.rank,
            created_at: r.created_at,
          }));

    return NextResponse.json({ results, count: results.length });
  } catch (error) {
    console.error("Search API error:", error);
    const message =
      error instanceof Error ? error.message : "Internal server error";

    if (message.includes("OPENAI_API_KEY")) {
      return NextResponse.json(
        { error: "Search service is not configured" },
        { status: 503 }
      );
    }

    return NextResponse.json(
      { error: "Search failed. Please try again." },
      { status: 500 }
    );
  }
}
