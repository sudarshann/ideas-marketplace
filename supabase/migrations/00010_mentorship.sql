-- Migration: Mentorship tables
-- Task 15.1: mentor_profiles and mentorship_sessions with RLS
-- Requirements: Mentorship marketplace

-- ============================================================
-- Session status enum
-- ============================================================
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'mentorship_session_status') THEN
    CREATE TYPE mentorship_session_status AS ENUM ('requested', 'accepted', 'completed', 'cancelled');
  END IF;
END
$$;

-- ============================================================
-- mentor_profiles table
-- ============================================================
CREATE TABLE public.mentor_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  expertise JSONB NOT NULL DEFAULT '[]'::jsonb,
  hourly_rate INTEGER NOT NULL DEFAULT 0 CHECK (hourly_rate >= 0),
  availability JSONB NOT NULL DEFAULT '{}'::jsonb,
  bio_extended TEXT DEFAULT '',
  verified BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.mentor_profiles ENABLE ROW LEVEL SECURITY;

-- Anyone can browse mentor profiles
CREATE POLICY "Anyone can view mentor profiles"
  ON public.mentor_profiles FOR SELECT
  USING (true);

-- Mentors can create their own profile
CREATE POLICY "Mentors can insert own profile"
  ON public.mentor_profiles FOR INSERT
  WITH CHECK (auth.uid() = profile_id);

-- Mentors can update their own profile
CREATE POLICY "Mentors can update own profile"
  ON public.mentor_profiles FOR UPDATE
  USING (auth.uid() = profile_id);

-- Mentors can delete their own profile
CREATE POLICY "Mentors can delete own profile"
  ON public.mentor_profiles FOR DELETE
  USING (auth.uid() = profile_id);

-- ============================================================
-- mentorship_sessions table
-- ============================================================
CREATE TABLE public.mentorship_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mentor_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  mentee_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  idea_id UUID REFERENCES public.ideas(id) ON DELETE SET NULL,
  status mentorship_session_status NOT NULL DEFAULT 'requested',
  scheduled_at TIMESTAMPTZ,
  duration_minutes INTEGER NOT NULL DEFAULT 60 CHECK (duration_minutes > 0),
  notes TEXT DEFAULT '',
  razorpay_order_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.mentorship_sessions ENABLE ROW LEVEL SECURITY;

-- Both mentor and mentee can view their sessions
CREATE POLICY "Mentors can view own sessions"
  ON public.mentorship_sessions FOR SELECT
  USING (auth.uid() = mentor_id);

CREATE POLICY "Mentees can view own sessions"
  ON public.mentorship_sessions FOR SELECT
  USING (auth.uid() = mentee_id);

-- Mentees can request sessions (insert)
CREATE POLICY "Mentees can request sessions"
  ON public.mentorship_sessions FOR INSERT
  WITH CHECK (auth.uid() = mentee_id);

-- Mentors can update session status (accept/complete/cancel)
CREATE POLICY "Mentors can update own sessions"
  ON public.mentorship_sessions FOR UPDATE
  USING (auth.uid() = mentor_id);

-- Mentees can update their own sessions (cancel)
CREATE POLICY "Mentees can update own sessions"
  ON public.mentorship_sessions FOR UPDATE
  USING (auth.uid() = mentee_id);

-- ============================================================
-- Indexes
-- ============================================================
CREATE INDEX idx_mentor_profiles_profile_id ON public.mentor_profiles(profile_id);
CREATE INDEX idx_mentorship_sessions_mentor_id ON public.mentorship_sessions(mentor_id);
CREATE INDEX idx_mentorship_sessions_mentee_id ON public.mentorship_sessions(mentee_id);
CREATE INDEX idx_mentorship_sessions_status ON public.mentorship_sessions(status);
CREATE INDEX idx_mentorship_sessions_scheduled_at ON public.mentorship_sessions(scheduled_at);
