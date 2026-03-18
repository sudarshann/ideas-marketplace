-- Migration: Community tables
-- Task 15.2: discussions, discussion_replies, discussion_votes with RLS
-- Requirements: Community features

-- ============================================================
-- Discussion category enum
-- ============================================================
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'discussion_category') THEN
    CREATE TYPE discussion_category AS ENUM ('general', 'feedback', 'collaboration', 'question');
  END IF;
END
$$;

-- ============================================================
-- discussions table
-- ============================================================
CREATE TABLE public.discussions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  idea_id UUID REFERENCES public.ideas(id) ON DELETE SET NULL,
  author_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  title_ta TEXT,
  body TEXT NOT NULL,
  body_ta TEXT,
  category discussion_category NOT NULL DEFAULT 'general',
  pinned BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.discussions ENABLE ROW LEVEL SECURITY;

-- Authenticated users can read all discussions
CREATE POLICY "Authenticated users can view discussions"
  ON public.discussions FOR SELECT
  TO authenticated
  USING (true);

-- Authenticated users can create discussions
CREATE POLICY "Authenticated users can create discussions"
  ON public.discussions FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = author_id);

-- Authors can update their own discussions
CREATE POLICY "Authors can update own discussions"
  ON public.discussions FOR UPDATE
  TO authenticated
  USING (auth.uid() = author_id);

-- Authors can delete their own discussions
CREATE POLICY "Authors can delete own discussions"
  ON public.discussions FOR DELETE
  TO authenticated
  USING (auth.uid() = author_id);


-- ============================================================
-- discussion_replies table
-- ============================================================
CREATE TABLE public.discussion_replies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  discussion_id UUID NOT NULL REFERENCES public.discussions(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  body TEXT NOT NULL,
  body_ta TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.discussion_replies ENABLE ROW LEVEL SECURITY;

-- Authenticated users can read all replies
CREATE POLICY "Authenticated users can view replies"
  ON public.discussion_replies FOR SELECT
  TO authenticated
  USING (true);

-- Authenticated users can create replies
CREATE POLICY "Authenticated users can create replies"
  ON public.discussion_replies FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = author_id);

-- Authors can update their own replies
CREATE POLICY "Authors can update own replies"
  ON public.discussion_replies FOR UPDATE
  TO authenticated
  USING (auth.uid() = author_id);

-- Authors can delete their own replies
CREATE POLICY "Authors can delete own replies"
  ON public.discussion_replies FOR DELETE
  TO authenticated
  USING (auth.uid() = author_id);

-- ============================================================
-- discussion_votes table
-- ============================================================
CREATE TABLE public.discussion_votes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  discussion_id UUID REFERENCES public.discussions(id) ON DELETE CASCADE,
  reply_id UUID REFERENCES public.discussion_replies(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  vote SMALLINT NOT NULL CHECK (vote IN (1, -1)),
  CONSTRAINT vote_target_check CHECK (
    (discussion_id IS NOT NULL AND reply_id IS NULL) OR
    (discussion_id IS NULL AND reply_id IS NOT NULL)
  ),
  CONSTRAINT unique_discussion_vote UNIQUE (discussion_id, user_id),
  CONSTRAINT unique_reply_vote UNIQUE (reply_id, user_id)
);

ALTER TABLE public.discussion_votes ENABLE ROW LEVEL SECURITY;

-- Authenticated users can read all votes
CREATE POLICY "Authenticated users can view votes"
  ON public.discussion_votes FOR SELECT
  TO authenticated
  USING (true);

-- Authenticated users can create votes
CREATE POLICY "Authenticated users can create votes"
  ON public.discussion_votes FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Users can update their own votes
CREATE POLICY "Users can update own votes"
  ON public.discussion_votes FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

-- Users can delete their own votes
CREATE POLICY "Users can delete own votes"
  ON public.discussion_votes FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- ============================================================
-- Indexes
-- ============================================================
CREATE INDEX idx_discussions_idea_id ON public.discussions(idea_id);
CREATE INDEX idx_discussions_author_id ON public.discussions(author_id);
CREATE INDEX idx_discussions_category ON public.discussions(category);
CREATE INDEX idx_discussions_pinned ON public.discussions(pinned);
CREATE INDEX idx_discussions_created_at ON public.discussions(created_at DESC);

CREATE INDEX idx_discussion_replies_discussion_id ON public.discussion_replies(discussion_id);
CREATE INDEX idx_discussion_replies_author_id ON public.discussion_replies(author_id);

CREATE INDEX idx_discussion_votes_discussion_id ON public.discussion_votes(discussion_id);
CREATE INDEX idx_discussion_votes_reply_id ON public.discussion_votes(reply_id);
CREATE INDEX idx_discussion_votes_user_id ON public.discussion_votes(user_id);
