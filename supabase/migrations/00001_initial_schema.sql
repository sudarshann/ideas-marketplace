-- Profiles (extends Supabase auth.users)
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL DEFAULT '',
  avatar_url TEXT,
  bio TEXT DEFAULT '',
  preferred_language TEXT NOT NULL DEFAULT 'en' CHECK (preferred_language IN ('en', 'ta')),
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin', 'seller')),
  phone TEXT,
  phone_verified BOOLEAN DEFAULT FALSE,
  bank_details JSONB DEFAULT '{}',
  balance_paise INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view any profile"
  ON public.profiles FOR SELECT USING (true);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- Auto-create profile on auth.users insert
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, avatar_url)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', ''),
    NEW.raw_user_meta_data ->> 'avatar_url'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Ideas
CREATE TABLE public.ideas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  classification TEXT NOT NULL CHECK (classification IN ('business', 'entrepreneur', 'startup')),
  category TEXT NOT NULL,
  snippet TEXT NOT NULL,
  full_content TEXT NOT NULL,
  language TEXT NOT NULL DEFAULT 'en' CHECK (language IN ('en', 'ta')),
  pricing_tier TEXT NOT NULL CHECK (pricing_tier IN ('student', 'builder', 'hni_operator')),
  price_paise INTEGER NOT NULL CHECK (price_paise > 0),
  status TEXT NOT NULL DEFAULT 'pending_review'
    CHECK (status IN ('draft', 'pending_review', 'published', 'rejected', 'changes_requested', 'archived')),
  view_count INTEGER DEFAULT 0,
  purchase_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.ideas ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view published ideas"
  ON public.ideas FOR SELECT USING (status = 'published');

CREATE POLICY "Sellers can view own ideas"
  ON public.ideas FOR SELECT USING (auth.uid() = seller_id);

CREATE POLICY "Admins can view all ideas"
  ON public.ideas FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Sellers can insert own ideas"
  ON public.ideas FOR INSERT WITH CHECK (auth.uid() = seller_id);

CREATE POLICY "Sellers can update own ideas"
  ON public.ideas FOR UPDATE USING (auth.uid() = seller_id);

CREATE POLICY "Admins can update any idea"
  ON public.ideas FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- Idea Revisions
CREATE TABLE public.idea_revisions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  idea_id UUID NOT NULL REFERENCES public.ideas(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  full_content TEXT NOT NULL,
  snippet TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending_review'
    CHECK (status IN ('pending_review', 'approved', 'rejected', 'changes_requested')),
  reviewer_notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.idea_revisions ENABLE ROW LEVEL SECURITY;

-- Idea Documents
CREATE TABLE public.idea_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  idea_id UUID NOT NULL REFERENCES public.ideas(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  storage_path TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  file_size INTEGER NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.idea_documents ENABLE ROW LEVEL SECURITY;

-- NOTE: SELECT policy for idea_documents moved after purchases table (dependency on public.purchases)

CREATE POLICY "Sellers can insert documents for own ideas"
  ON public.idea_documents FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM public.ideas WHERE id = idea_id AND seller_id = auth.uid())
  );


-- Transactions
CREATE TABLE public.transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  buyer_id UUID NOT NULL REFERENCES public.profiles(id),
  idea_id UUID NOT NULL REFERENCES public.ideas(id),
  razorpay_order_id TEXT NOT NULL UNIQUE,
  razorpay_payment_id TEXT,
  amount_paise INTEGER NOT NULL,
  platform_fee_paise INTEGER NOT NULL DEFAULT 0,
  seller_amount_paise INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'created'
    CHECK (status IN ('created', 'captured', 'failed', 'refunded')),
  currency TEXT NOT NULL DEFAULT 'INR',
  razorpay_payload JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own transactions"
  ON public.transactions FOR SELECT USING (auth.uid() = buyer_id);

-- Purchases
CREATE TABLE public.purchases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  buyer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  idea_id UUID NOT NULL REFERENCES public.ideas(id) ON DELETE CASCADE,
  transaction_id UUID NOT NULL REFERENCES public.transactions(id),
  purchased_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(buyer_id, idea_id)
);

ALTER TABLE public.purchases ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Buyers can view own purchases"
  ON public.purchases FOR SELECT USING (auth.uid() = buyer_id);

CREATE POLICY "Sellers can view purchases of their ideas"
  ON public.purchases FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.ideas WHERE id = idea_id AND seller_id = auth.uid())
  );


-- Deferred policy: idea_documents SELECT depends on purchases table
CREATE POLICY "Purchasers and sellers can view documents"
  ON public.idea_documents FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.ideas i
      WHERE i.id = idea_id AND (
        i.seller_id = auth.uid()
        OR EXISTS (SELECT 1 FROM public.purchases p WHERE p.idea_id = i.id AND p.buyer_id = auth.uid())
      )
    )
  );
-- Notifications
CREATE TABLE public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  metadata JSONB DEFAULT '{}',
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own notifications"
  ON public.notifications FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update own notifications"
  ON public.notifications FOR UPDATE USING (auth.uid() = user_id);

-- Payouts
CREATE TABLE public.payouts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id UUID NOT NULL REFERENCES public.profiles(id),
  amount_paise INTEGER NOT NULL CHECK (amount_paise > 0),
  status TEXT NOT NULL DEFAULT 'requested'
    CHECK (status IN ('requested', 'processing', 'completed', 'failed')),
  bank_reference TEXT,
  requested_at TIMESTAMPTZ DEFAULT NOW(),
  processed_at TIMESTAMPTZ
);

ALTER TABLE public.payouts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Sellers can view own payouts"
  ON public.payouts FOR SELECT USING (auth.uid() = seller_id);

CREATE POLICY "Sellers can request payouts"
  ON public.payouts FOR INSERT WITH CHECK (auth.uid() = seller_id);

-- Full-text search index
ALTER TABLE public.ideas ADD COLUMN fts TSVECTOR
  GENERATED ALWAYS AS (
    setweight(to_tsvector('english', coalesce(title, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(snippet, '')), 'B') ||
    setweight(to_tsvector('english', coalesce(category, '')), 'C')
  ) STORED;

CREATE INDEX idx_ideas_fts ON public.ideas USING gin(fts);
CREATE INDEX idx_ideas_status ON public.ideas(status);
CREATE INDEX idx_ideas_classification ON public.ideas(classification);
CREATE INDEX idx_ideas_pricing_tier ON public.ideas(pricing_tier);
CREATE INDEX idx_ideas_seller_id ON public.ideas(seller_id);
CREATE INDEX idx_purchases_buyer_id ON public.purchases(buyer_id);
CREATE INDEX idx_notifications_user_id ON public.notifications(user_id);
CREATE INDEX idx_transactions_razorpay_order ON public.transactions(razorpay_order_id);
