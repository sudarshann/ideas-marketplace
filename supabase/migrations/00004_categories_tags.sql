-- Migration: Create categories and idea_tags tables
-- Task 3.3: Discovery and categorization support
-- categories: hierarchical category tree with bilingual names
-- idea_tags: flexible tagging for ideas

-- ============================================================
-- Categories table (hierarchical with self-referencing parent)
-- ============================================================
CREATE TABLE public.categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  name_ta TEXT NOT NULL DEFAULT '',
  slug TEXT NOT NULL UNIQUE,
  parent_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_categories_slug ON public.categories(slug);
CREATE INDEX idx_categories_parent_id ON public.categories(parent_id);

ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

-- Public read: anyone can browse categories
CREATE POLICY "Anyone can view categories"
  ON public.categories FOR SELECT
  USING (true);

-- Admin write: only admins can insert categories
CREATE POLICY "Admins can insert categories"
  ON public.categories FOR INSERT
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- Admin write: only admins can update categories
CREATE POLICY "Admins can update categories"
  ON public.categories FOR UPDATE
  USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- Admin write: only admins can delete categories
CREATE POLICY "Admins can delete categories"
  ON public.categories FOR DELETE
  USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- ============================================================
-- Idea tags join table (idea_id + tag text)
-- ============================================================
CREATE TABLE public.idea_tags (
  idea_id UUID NOT NULL REFERENCES public.ideas(id) ON DELETE CASCADE,
  tag TEXT NOT NULL,
  PRIMARY KEY (idea_id, tag)
);

CREATE INDEX idx_idea_tags_tag ON public.idea_tags(tag);
CREATE INDEX idx_idea_tags_idea_id ON public.idea_tags(idea_id);

ALTER TABLE public.idea_tags ENABLE ROW LEVEL SECURITY;

-- Public read: anyone can see tags on ideas
CREATE POLICY "Anyone can view idea tags"
  ON public.idea_tags FOR SELECT
  USING (true);

-- Sellers can add tags to their own ideas
CREATE POLICY "Sellers can insert tags on own ideas"
  ON public.idea_tags FOR INSERT
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.ideas WHERE id = idea_id AND seller_id = auth.uid())
  );

-- Sellers can update tags on their own ideas
CREATE POLICY "Sellers can update tags on own ideas"
  ON public.idea_tags FOR UPDATE
  USING (
    EXISTS (SELECT 1 FROM public.ideas WHERE id = idea_id AND seller_id = auth.uid())
  );

-- Sellers can remove tags from their own ideas
CREATE POLICY "Sellers can delete tags on own ideas"
  ON public.idea_tags FOR DELETE
  USING (
    EXISTS (SELECT 1 FROM public.ideas WHERE id = idea_id AND seller_id = auth.uid())
  );
