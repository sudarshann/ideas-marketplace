-- Migration: Full-text search RPC and additional GIN indexes
-- The fts TSVECTOR column and idx_ideas_fts GIN index already exist (00001).
-- This adds GIN indexes on description columns and a full-text search RPC.

-- GIN index on English description for direct tsvector queries
CREATE INDEX IF NOT EXISTS idx_ideas_description_fts
  ON public.ideas
  USING gin(to_tsvector('english', coalesce(description, '')));

-- GIN index on Tamil description
CREATE INDEX IF NOT EXISTS idx_ideas_description_ta_fts
  ON public.ideas
  USING gin(to_tsvector('simple', coalesce(description_ta, '')));

-- Full-text search RPC using the stored fts column
CREATE OR REPLACE FUNCTION public.search_ideas_by_text(
  query_text text,
  match_count int DEFAULT 20,
  match_offset int DEFAULT 0,
  filter_classification text DEFAULT NULL,
  filter_category text DEFAULT NULL,
  filter_min_price int DEFAULT NULL,
  filter_max_price int DEFAULT NULL,
  filter_language text DEFAULT NULL
)
RETURNS TABLE (
  id uuid,
  title text,
  title_ta text,
  classification text,
  category text,
  description text,
  description_ta text,
  price_paise int,
  currency text,
  status text,
  seller_id uuid,
  rank real,
  created_at timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  tsquery_val tsquery;
BEGIN
  tsquery_val := websearch_to_tsquery('english', query_text);

  RETURN QUERY
  SELECT
    i.id,
    i.title,
    i.title_ta,
    i.classification,
    i.category,
    i.description,
    i.description_ta,
    i.price_paise,
    i.currency,
    i.status,
    i.seller_id,
    ts_rank(i.fts, tsquery_val)::real AS rank,
    i.created_at
  FROM public.ideas i
  WHERE i.status = 'published'
    AND i.fts @@ tsquery_val
    AND (filter_classification IS NULL OR i.classification = filter_classification)
    AND (filter_category IS NULL OR i.category = filter_category)
    AND (filter_min_price IS NULL OR i.price_paise >= filter_min_price)
    AND (filter_max_price IS NULL OR i.price_paise <= filter_max_price)
  ORDER BY ts_rank(i.fts, tsquery_val) DESC
  LIMIT match_count
  OFFSET match_offset;
END;
$$;
