-- Migration: Create RPC function for semantic search using pgvector cosine similarity
-- Called from the search API route via supabase.rpc('search_ideas_by_embedding', ...)

CREATE OR REPLACE FUNCTION public.search_ideas_by_embedding(
  query_embedding vector(1536),
  similarity_threshold float DEFAULT 0.5,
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
  similarity float,
  created_at timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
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
    (1 - (i.embedding <=> query_embedding))::float AS similarity,
    i.created_at
  FROM public.ideas i
  WHERE i.status = 'published'
    AND i.embedding IS NOT NULL
    AND (1 - (i.embedding <=> query_embedding)) >= similarity_threshold
    AND (filter_classification IS NULL OR i.classification = filter_classification)
    AND (filter_category IS NULL OR i.category = filter_category)
    AND (filter_min_price IS NULL OR i.price_paise >= filter_min_price)
    AND (filter_max_price IS NULL OR i.price_paise <= filter_max_price)
  ORDER BY i.embedding <=> query_embedding ASC
  LIMIT match_count
  OFFSET match_offset;
END;
$$;
