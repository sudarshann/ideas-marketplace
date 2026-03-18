-- Migration: Trust score calculation triggers
-- Recalculate trust scores on profile update, new review, new transaction.
-- Uses a stub function that can be replaced with pg_net HTTP call in production.

-- ============================================================
-- Helper: invoke trust score calculation (stub for local dev)
-- ============================================================
CREATE OR REPLACE FUNCTION public.invoke_trust_score_calculation(p_profile_id UUID)
RETURNS VOID AS $$
BEGIN
  -- In production, this would call an Edge Function via pg_net.
  -- For local dev, this is a no-op stub.
  RETURN;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================
-- Trigger: recalculate on profile update
-- ============================================================
CREATE OR REPLACE FUNCTION public.trigger_trust_score_on_profile_update()
RETURNS TRIGGER AS $$
BEGIN
  IF (OLD.full_name IS DISTINCT FROM NEW.full_name)
    OR (OLD.bio IS DISTINCT FROM NEW.bio)
    OR (OLD.avatar_url IS DISTINCT FROM NEW.avatar_url)
    OR (OLD.phone IS DISTINCT FROM NEW.phone)
    OR (OLD.location IS DISTINCT FROM NEW.location)
  THEN
    PERFORM public.invoke_trust_score_calculation(NEW.id);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_profile_update_recalc_trust
  AFTER UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.trigger_trust_score_on_profile_update();


-- ============================================================
-- Trigger: recalculate on new review (for the seller)
-- ============================================================
CREATE OR REPLACE FUNCTION public.trigger_trust_score_on_new_review()
RETURNS TRIGGER AS $$
DECLARE
  v_seller_id UUID;
BEGIN
  SELECT ideas.seller_id INTO v_seller_id
  FROM public.ideas
  WHERE ideas.id = NEW.idea_id;

  IF v_seller_id IS NOT NULL THEN
    PERFORM public.invoke_trust_score_calculation(v_seller_id);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_review_insert_recalc_trust
  AFTER INSERT ON public.reviews
  FOR EACH ROW
  EXECUTE FUNCTION public.trigger_trust_score_on_new_review();

-- ============================================================
-- Trigger: recalculate on captured transaction (for the seller)
-- ============================================================
CREATE OR REPLACE FUNCTION public.trigger_trust_score_on_transaction()
RETURNS TRIGGER AS $$
DECLARE
  v_seller_id UUID;
BEGIN
  IF NEW.status = 'captured' AND (OLD.status IS DISTINCT FROM NEW.status) THEN
    SELECT ideas.seller_id INTO v_seller_id
    FROM public.ideas
    WHERE ideas.id = NEW.idea_id;

    IF v_seller_id IS NOT NULL THEN
      PERFORM public.invoke_trust_score_calculation(v_seller_id);
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_transaction_captured_recalc_trust
  AFTER UPDATE ON public.transactions
  FOR EACH ROW
  EXECUTE FUNCTION public.trigger_trust_score_on_transaction();

-- ============================================================
-- Trigger: recalculate on verification status change
-- ============================================================
CREATE OR REPLACE FUNCTION public.trigger_trust_score_on_verification()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status IS DISTINCT FROM OLD.status THEN
    PERFORM public.invoke_trust_score_calculation(NEW.profile_id);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_verification_update_recalc_trust
  AFTER UPDATE ON public.trust_verifications
  FOR EACH ROW
  EXECUTE FUNCTION public.trigger_trust_score_on_verification();
