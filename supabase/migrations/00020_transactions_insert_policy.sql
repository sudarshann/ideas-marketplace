-- Migration: Add INSERT policy on transactions for buyers
-- Fixes RLS violation when creating orders via /api/payments/create-order

CREATE POLICY "Buyers can insert own transactions"
  ON public.transactions FOR INSERT
  WITH CHECK (auth.uid() = buyer_id);
