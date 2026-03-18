-- Migration: Enhance ideas table for bilingual support and marketplace requirements
-- The ideas table already exists in 00001_initial_schema.sql.
-- This migration adds bilingual columns (title_ta, description, description_ta),
-- media_urls JSONB, and a DELETE policy for seller CRUD per task 3.2.

-- Add Tamil title column for bilingual support
ALTER TABLE public.ideas
  ADD COLUMN IF NOT EXISTS title_ta TEXT DEFAULT '';

-- Add English description column (full_content serves as primary, this is the public description)
ALTER TABLE public.ideas
  ADD COLUMN IF NOT EXISTS description TEXT DEFAULT '';

-- Add Tamil description column
ALTER TABLE public.ideas
  ADD COLUMN IF NOT EXISTS description_ta TEXT DEFAULT '';

-- Add media_urls JSONB column for storing image/document URLs
ALTER TABLE public.ideas
  ADD COLUMN IF NOT EXISTS media_urls JSONB DEFAULT '[]'::jsonb;

-- Add currency column with INR default
ALTER TABLE public.ideas
  ADD COLUMN IF NOT EXISTS currency TEXT NOT NULL DEFAULT 'INR';

-- Add DELETE policy so sellers can fully CRUD their own ideas
-- (SELECT, INSERT, UPDATE already exist in 00001)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'ideas' AND policyname = 'Sellers can delete own ideas'
  ) THEN
    CREATE POLICY "Sellers can delete own ideas"
      ON public.ideas FOR DELETE
      USING (auth.uid() = seller_id);
  END IF;
END
$$;
