-- Migration: Enterprise accounts, partner services, and partner bookings
-- Task 22.1: Create enterprise and partner tables
-- Requirements: Enterprise extensions, partner services

-- ============================================================
-- Enums
-- ============================================================
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'company_size') THEN
    CREATE TYPE company_size AS ENUM ('1-10', '11-50', '51-200', '201-500', '500+');
  END IF;
END
$$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'subscription_tier') THEN
    CREATE TYPE subscription_tier AS ENUM ('basic', 'pro', 'enterprise');
  END IF;
END
$$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'partner_service_type') THEN
    CREATE TYPE partner_service_type AS ENUM ('legal', 'financial', 'marketing', 'technical');
  END IF;
END
$$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'partner_booking_status') THEN
    CREATE TYPE partner_booking_status AS ENUM ('pending', 'confirmed', 'completed', 'cancelled');
  END IF;
END
$$;

-- ============================================================
-- enterprise_accounts table
-- ============================================================
CREATE TABLE public.enterprise_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  company_name TEXT NOT NULL,
  company_size company_size NOT NULL DEFAULT '1-10',
  industry TEXT NOT NULL DEFAULT '',
  verified BOOLEAN NOT NULL DEFAULT FALSE,
  subscription_tier subscription_tier NOT NULL DEFAULT 'basic',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.enterprise_accounts ENABLE ROW LEVEL SECURITY;

-- Enterprise users can view their own account
CREATE POLICY "Enterprise users can view own account"
  ON public.enterprise_accounts FOR SELECT
  USING (auth.uid() = profile_id);

-- Enterprise users can create their own account
CREATE POLICY "Enterprise users can insert own account"
  ON public.enterprise_accounts FOR INSERT
  WITH CHECK (auth.uid() = profile_id);

-- Enterprise users can update their own account
CREATE POLICY "Enterprise users can update own account"
  ON public.enterprise_accounts FOR UPDATE
  USING (auth.uid() = profile_id);

-- Enterprise users can delete their own account
CREATE POLICY "Enterprise users can delete own account"
  ON public.enterprise_accounts FOR DELETE
  USING (auth.uid() = profile_id);

-- Admins can view all enterprise accounts
CREATE POLICY "Admins can view all enterprise accounts"
  ON public.enterprise_accounts FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- ============================================================
-- partner_services table
-- ============================================================
CREATE TABLE public.partner_services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  partner_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  service_type partner_service_type NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  price INTEGER NOT NULL CHECK (price >= 0),
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.partner_services ENABLE ROW LEVEL SECURITY;

-- Anyone can read active partner services
CREATE POLICY "Anyone can view active partner services"
  ON public.partner_services FOR SELECT
  USING (active = true);

-- Partners can view all their own services (including inactive)
CREATE POLICY "Partners can view own services"
  ON public.partner_services FOR SELECT
  USING (auth.uid() = partner_id);

-- Partners can create their own services
CREATE POLICY "Partners can insert own services"
  ON public.partner_services FOR INSERT
  WITH CHECK (auth.uid() = partner_id);

-- Partners can update their own services
CREATE POLICY "Partners can update own services"
  ON public.partner_services FOR UPDATE
  USING (auth.uid() = partner_id);

-- Partners can delete their own services
CREATE POLICY "Partners can delete own services"
  ON public.partner_services FOR DELETE
  USING (auth.uid() = partner_id);

-- ============================================================
-- partner_bookings table
-- ============================================================
CREATE TABLE public.partner_bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  service_id UUID NOT NULL REFERENCES public.partner_services(id) ON DELETE CASCADE,
  client_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  status partner_booking_status NOT NULL DEFAULT 'pending',
  razorpay_order_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.partner_bookings ENABLE ROW LEVEL SECURITY;

-- Clients can view their own bookings
CREATE POLICY "Clients can view own bookings"
  ON public.partner_bookings FOR SELECT
  USING (auth.uid() = client_id);

-- Partners can view bookings for their services
CREATE POLICY "Partners can view bookings for own services"
  ON public.partner_bookings FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.partner_services ps
      WHERE ps.id = service_id AND ps.partner_id = auth.uid()
    )
  );

-- Clients can create bookings
CREATE POLICY "Clients can insert bookings"
  ON public.partner_bookings FOR INSERT
  WITH CHECK (auth.uid() = client_id);

-- Partners can update booking status for their services
CREATE POLICY "Partners can update bookings for own services"
  ON public.partner_bookings FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.partner_services ps
      WHERE ps.id = service_id AND ps.partner_id = auth.uid()
    )
  );

-- ============================================================
-- Indexes
-- ============================================================
CREATE INDEX idx_enterprise_accounts_profile_id ON public.enterprise_accounts(profile_id);
CREATE INDEX idx_partner_services_partner_id ON public.partner_services(partner_id);
CREATE INDEX idx_partner_services_service_type ON public.partner_services(service_type);
CREATE INDEX idx_partner_services_active ON public.partner_services(active);
CREATE INDEX idx_partner_bookings_service_id ON public.partner_bookings(service_id);
CREATE INDEX idx_partner_bookings_client_id ON public.partner_bookings(client_id);
CREATE INDEX idx_partner_bookings_status ON public.partner_bookings(status);
