-- Migration: Create reviews table for ratings and feedback
-- Task 3.5: Reviews and ratings (trust engine basics)
-- Allows authenticated users to leave one review per idea.
-- Public read access for all reviews.

-- ============================================================
-- Reviews table
-- ============================================================
CREATE TABLE public.reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  idea_id UUID NOT NULL REFERENCES public.ideas(id) ON DELETE CASCADE,
  reviewer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT DEFAULT '',
  comment_ta TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW(),

  -- One review per user per idea
  UNIQUE (idea_id, reviewer_id)
);

-- Indexes for common query patterns
CREATE INDEX idx_reviews_idea_id ON public.reviews(idea_id);
CREATE INDEX idx_reviews_reviewer_id ON public.reviews(reviewer_id);
CREATE INDEX idx_reviews_rating ON public.reviews(rating);

-- ============================================================
-- Row Level Security
-- ============================================================
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

-- Anyone can read reviews (public read)
CREATE POLICY "Anyone can view reviews"
  ON public.reviews FOR SELECT
  USING (true);

-- Authenticated users can insert a review (unique constraint enforces one per idea per user)
CREATE POLICY "Authenticated users can insert reviews"
  ON public.reviews FOR INSERT
  WITH CHECK (auth.uid() = reviewer_id);
