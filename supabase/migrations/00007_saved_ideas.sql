-- Migration: Create saved_ideas table for wishlist/bookmarks
-- Task 3.6: Users can bookmark ideas for later reference.
-- RLS: Users can CRUD their own saved ideas only.

-- ============================================================
-- Saved Ideas (bookmarks/wishlist) table
-- ============================================================
CREATE TABLE public.saved_ideas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  idea_id UUID NOT NULL REFERENCES public.ideas(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),

  -- Prevent duplicate bookmarks for the same user + idea
  UNIQUE (user_id, idea_id)
);

-- Indexes for common query patterns
CREATE INDEX idx_saved_ideas_user_id ON public.saved_ideas(user_id);
CREATE INDEX idx_saved_ideas_idea_id ON public.saved_ideas(idea_id);

-- ============================================================
-- Row Level Security
-- ============================================================
ALTER TABLE public.saved_ideas ENABLE ROW LEVEL SECURITY;

-- Users can view their own saved ideas
CREATE POLICY "Users can view own saved ideas"
  ON public.saved_ideas FOR SELECT
  USING (auth.uid() = user_id);

-- Users can bookmark ideas
CREATE POLICY "Users can insert own saved ideas"
  ON public.saved_ideas FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can remove their own bookmarks
CREATE POLICY "Users can delete own saved ideas"
  ON public.saved_ideas FOR DELETE
  USING (auth.uid() = user_id);
