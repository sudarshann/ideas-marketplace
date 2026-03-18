-- Migration: Create upsert_idea_analytics RPC function
-- Task 24.1: Analytics tracking Edge Function support
-- Requirements: Analytics tracking

CREATE OR REPLACE FUNCTION public.upsert_idea_analytics(
  p_idea_id UUID,
  p_date DATE,
  p_column TEXT
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  IF p_column NOT IN ('views', 'saves', 'inquiries') THEN
    RAISE EXCEPTION 'Invalid column: %', p_column;
  END IF;

  EXECUTE format(
    'INSERT INTO public.idea_analytics (idea_id, date, %I)
     VALUES ($1, $2, 1)
     ON CONFLICT (idea_id, date)
     DO UPDATE SET %I = idea_analytics.%I + 1',
    p_column, p_column, p_column
  ) USING p_idea_id, p_date;
END;
$$;
