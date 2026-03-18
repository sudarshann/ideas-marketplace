-- Migration: Analytics, trust verifications tables
-- Task 22.2: Create analytics and trust engine tables

-- ============================================================
-- Enums
-- ============================================================
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'verification_type') THEN
    CREATE TYPE verification_type AS ENUM ('identity', 'business', 'financial');
  END IF;
END
$$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'verification_status') THEN
    CREATE TYPE verification_status AS ENUM ('pending', 'verified', 'rejected');
  END IF;
END
$$;

-- ============================================================
-- idea_analytics table
-- ============================================================
CREATE TABLE IF NOT EXISTS public.idea_analytics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  idea_id UUID NOT NULL REFERENCES public.ideas(id) ON DELETE CASCADE,
  views INTEGER NOT NULL DEFAULT 0,
  saves INTEGER NOT NULL DEFAULT 0,
  inquiries INTEGER NOT NULL DEFAULT 0,
  date DATE NOT NULL DEFAULT CURRENT_DATE
);

ALTER TABLE public.idea_analytics ENABLE ROW LEVEL SECURITY;


-- Sellers can read analytics for their own ideas
DO $$ BEGIN
CREATE POLICY "Sellers can view own idea analytics"
  ON public.idea_analytics FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.ideas
      WHERE ideas.id = idea_analytics.idea_id AND ideas.seller_id = auth.uid()
    )
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- Admins can view all analytics
DO $$ BEGIN
CREATE POLICY "Admins can view all idea analytics"
  ON public.idea_analytics FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
CREATE POLICY "Admins can insert idea analytics"
  ON public.idea_analytics FOR INSERT
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
CREATE POLICY "Admins can update idea analytics"
  ON public.idea_analytics FOR UPDATE
  USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- ============================================================
-- trust_verifications table
-- ============================================================
CREATE TABLE IF NOT EXISTS public.trust_verifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  verification_type verification_type NOT NULL,
  status verification_status NOT NULL DEFAULT 'pending',
  verified_at TIMESTAMPTZ,
  verifier_notes TEXT
);

ALTER TABLE public.trust_verifications ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
CREATE POLICY "Users can view own verifications"
  ON public.trust_verifications FOR SELECT
  USING (auth.uid() = profile_id);
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
CREATE POLICY "Users can request verifications"
  ON public.trust_verifications FOR INSERT
  WITH CHECK (auth.uid() = profile_id);
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
CREATE POLICY "Admins can view all verifications"
  ON public.trust_verifications FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
CREATE POLICY "Admins can update verifications"
  ON public.trust_verifications FOR UPDATE
  USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
CREATE POLICY "Admins can delete verifications"
  ON public.trust_verifications FOR DELETE
  USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- ============================================================
-- Enhance existing notifications table with link column
-- ============================================================
ALTER TABLE public.notifications
  ADD COLUMN IF NOT EXISTS link TEXT,
  ADD COLUMN IF NOT EXISTS read BOOLEAN NOT NULL DEFAULT FALSE;

-- ============================================================
-- Indexes (IF NOT EXISTS)
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_idea_analytics_idea_id ON public.idea_analytics(idea_id);
CREATE INDEX IF NOT EXISTS idx_idea_analytics_date ON public.idea_analytics(date);
CREATE UNIQUE INDEX IF NOT EXISTS idx_idea_analytics_idea_date ON public.idea_analytics(idea_id, date);

CREATE INDEX IF NOT EXISTS idx_trust_verifications_profile_id ON public.trust_verifications(profile_id);
CREATE INDEX IF NOT EXISTS idx_trust_verifications_status ON public.trust_verifications(status);
