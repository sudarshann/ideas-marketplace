-- Migration: Execution tracking tables
-- Task 15.3: execution_plans and execution_milestones with RLS
-- Requirements: Execution tracking

-- ============================================================
-- Execution plan status enum
-- ============================================================
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'execution_plan_status') THEN
    CREATE TYPE execution_plan_status AS ENUM ('planning', 'in_progress', 'completed', 'paused');
  END IF;
END
$$;

-- ============================================================
-- Execution milestone status enum
-- ============================================================
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'execution_milestone_status') THEN
    CREATE TYPE execution_milestone_status AS ENUM ('pending', 'in_progress', 'completed');
  END IF;
END
$$;

-- ============================================================
-- execution_plans table
-- ============================================================
CREATE TABLE public.execution_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  idea_id UUID NOT NULL REFERENCES public.ideas(id) ON DELETE CASCADE,
  owner_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  status execution_plan_status NOT NULL DEFAULT 'planning',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.execution_plans ENABLE ROW LEVEL SECURITY;


-- Owner can view their own plans
CREATE POLICY "Owners can view own plans"
  ON public.execution_plans FOR SELECT
  TO authenticated
  USING (auth.uid() = owner_id);

-- Owner can create plans
CREATE POLICY "Owners can create plans"
  ON public.execution_plans FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = owner_id);

-- Owner can update their own plans
CREATE POLICY "Owners can update own plans"
  ON public.execution_plans FOR UPDATE
  TO authenticated
  USING (auth.uid() = owner_id);

-- Owner can delete their own plans
CREATE POLICY "Owners can delete own plans"
  ON public.execution_plans FOR DELETE
  TO authenticated
  USING (auth.uid() = owner_id);

-- ============================================================
-- plan_collaborators table (for collaborator read access)
-- ============================================================
CREATE TABLE public.plan_collaborators (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_id UUID NOT NULL REFERENCES public.execution_plans(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT unique_plan_collaborator UNIQUE (plan_id, user_id)
);

ALTER TABLE public.plan_collaborators ENABLE ROW LEVEL SECURITY;

-- Owner of the plan can manage collaborators
CREATE POLICY "Plan owners can manage collaborators"
  ON public.plan_collaborators FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.execution_plans
      WHERE id = plan_collaborators.plan_id AND owner_id = auth.uid()
    )
  );

-- Collaborators can view their own membership
CREATE POLICY "Collaborators can view own membership"
  ON public.plan_collaborators FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Collaborators can read plans they are added to
CREATE POLICY "Collaborators can view shared plans"
  ON public.execution_plans FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.plan_collaborators
      WHERE plan_id = execution_plans.id AND user_id = auth.uid()
    )
  );


-- ============================================================
-- execution_milestones table
-- ============================================================
CREATE TABLE public.execution_milestones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_id UUID NOT NULL REFERENCES public.execution_plans(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  due_date DATE,
  status execution_milestone_status NOT NULL DEFAULT 'pending',
  order_index INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.execution_milestones ENABLE ROW LEVEL SECURITY;

-- Owner of the plan can CRUD milestones
CREATE POLICY "Plan owners can view milestones"
  ON public.execution_milestones FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.execution_plans
      WHERE id = execution_milestones.plan_id AND owner_id = auth.uid()
    )
  );

CREATE POLICY "Plan owners can create milestones"
  ON public.execution_milestones FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.execution_plans
      WHERE id = execution_milestones.plan_id AND owner_id = auth.uid()
    )
  );

CREATE POLICY "Plan owners can update milestones"
  ON public.execution_milestones FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.execution_plans
      WHERE id = execution_milestones.plan_id AND owner_id = auth.uid()
    )
  );

CREATE POLICY "Plan owners can delete milestones"
  ON public.execution_milestones FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.execution_plans
      WHERE id = execution_milestones.plan_id AND owner_id = auth.uid()
    )
  );

-- Collaborators can read milestones of shared plans
CREATE POLICY "Collaborators can view milestones"
  ON public.execution_milestones FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.plan_collaborators
      WHERE plan_id = execution_milestones.plan_id AND user_id = auth.uid()
    )
  );

-- ============================================================
-- Indexes
-- ============================================================
CREATE INDEX idx_execution_plans_idea_id ON public.execution_plans(idea_id);
CREATE INDEX idx_execution_plans_owner_id ON public.execution_plans(owner_id);
CREATE INDEX idx_execution_plans_status ON public.execution_plans(status);

CREATE INDEX idx_plan_collaborators_plan_id ON public.plan_collaborators(plan_id);
CREATE INDEX idx_plan_collaborators_user_id ON public.plan_collaborators(user_id);

CREATE INDEX idx_execution_milestones_plan_id ON public.execution_milestones(plan_id);
CREATE INDEX idx_execution_milestones_status ON public.execution_milestones(status);
CREATE INDEX idx_execution_milestones_order_index ON public.execution_milestones(plan_id, order_index);
CREATE INDEX idx_execution_milestones_due_date ON public.execution_milestones(due_date);
