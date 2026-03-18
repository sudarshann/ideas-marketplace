-- Migration: Enhance transactions table for payment tracking
-- Task 3.4: Payments and Razorpay integration
-- The transactions table already exists in 00001_initial_schema.sql.
-- This migration adds seller_id, the transaction_status enum, missing indexes,
-- and a seller-facing RLS policy.

-- ============================================================
-- Transaction status enum (for application-level use; the table
-- column keeps its existing TEXT + CHECK constraint from 00001)
-- ============================================================
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'transaction_status') THEN
    CREATE TYPE transaction_status AS ENUM ('pending', 'completed', 'failed', 'refunded');
  END IF;
END
$$;

-- ============================================================
-- Add missing columns
-- ============================================================

-- seller_id lets sellers query their own transactions directly
ALTER TABLE public.transactions
  ADD COLUMN IF NOT EXISTS seller_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE;

-- ============================================================
-- Indexes for common query patterns
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_transactions_buyer_id ON public.transactions(buyer_id);
CREATE INDEX IF NOT EXISTS idx_transactions_seller_id ON public.transactions(seller_id);
CREATE INDEX IF NOT EXISTS idx_transactions_idea_id ON public.transactions(idea_id);
CREATE INDEX IF NOT EXISTS idx_transactions_status ON public.transactions(status);
-- idx_transactions_razorpay_order already exists in 00001

-- ============================================================
-- Row Level Security — additional policies
-- ============================================================

-- Sellers can view transactions for their sold ideas
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'transactions' AND policyname = 'Sellers can view own transactions'
  ) THEN
    CREATE POLICY "Sellers can view own transactions"
      ON public.transactions FOR SELECT
      USING (auth.uid() = seller_id);
  END IF;
END
$$;
