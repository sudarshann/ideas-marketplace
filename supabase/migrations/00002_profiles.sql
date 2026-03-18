-- Migration: Enhance profiles table for marketplace requirements
-- Adds missing columns (location, trust_score) and expands role enum
-- to support buyer, seller, mentor, admin roles per task 3.1

-- Add location column for user profiles
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS location TEXT DEFAULT '';

-- Add trust_score column (0-100 scale, used by trust engine)
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS trust_score INTEGER NOT NULL DEFAULT 0
  CHECK (trust_score >= 0 AND trust_score <= 100);

-- Expand role constraint to include buyer and mentor roles
-- Drop existing check constraint and recreate with expanded values
ALTER TABLE public.profiles
  DROP CONSTRAINT IF EXISTS profiles_role_check;

ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_role_check
  CHECK (role IN ('user', 'buyer', 'seller', 'mentor', 'admin'));

-- Ensure the auto-create trigger also sets default trust_score
-- Update handle_new_user to include location default
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, avatar_url, location, trust_score)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', ''),
    NEW.raw_user_meta_data ->> 'avatar_url',
    '',
    0
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Add index on role for role-based queries
CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);

-- Add index on trust_score for leaderboard/sorting queries
CREATE INDEX IF NOT EXISTS idx_profiles_trust_score ON public.profiles(trust_score);
