# Business Ideas Marketplace — Design Document

## Overview

The Business Ideas Marketplace is a web-only platform where sellers list business ideas (classified as Business, Entrepreneur, or Startup) and buyers purchase access to the full content. The platform is built on a Supabase-centric backend (PostgreSQL, Auth, Storage, Realtime, Edge Functions) with a Next.js App Router frontend styled via Tailwind CSS + shadcn/ui.

Key design decisions:
- **Supabase as the unified backend**: Auth, database, storage, realtime, and edge functions all live in Supabase, minimizing infrastructure complexity.
- **RLS-first authorization**: All data access is governed by PostgreSQL Row Level Security policies — no application-level authorization middleware.
- **Edge Functions for server-side logic**: Payment webhooks, admin verification workflows, and payout processing run as Supabase Edge Functions (Deno/TypeScript).
- **pgvector for semantic search**: Combined with PostgreSQL full-text search for hybrid search results.
- **Razorpay for payments**: UPI AutoPay, cards, and e-mandates with webhook-driven confirmation.
- **Bilingual support**: Tamil + English with user-selectable preference stored in profile.

## Architecture

```mermaid
graph TB
    subgraph "Frontend — Vercel"
        A[Next.js App Router] --> B[shadcn/ui + Tailwind]
        A --> C[Zustand Stores]
        A --> D[Supabase Client SDK]
    end

    subgraph "Supabase Platform"
        D --> E[Supabase Auth]
        D --> F[PostgreSQL + RLS]
        D --> G[Supabase Storage]
        D --> H[Supabase Realtime]
        I[Edge Functions] --> F
        I --> G
        I --> J[Razorpay API]
        I --> K[Resend / MSG91]
    end

    subgraph "External Services"
        J
        K
        L[PostHog Analytics]
        M[Sentry Error Tracking]
        N[Cloudflare CDN]
    end

    A --> L
    A --> M
    N --> A
    J -->|Webhooks| I
```

### Request Flow

1. **Browser → Vercel (Next.js)**: SSR/SSG pages, API routes for BFF patterns
2. **Next.js → Supabase Client**: Direct queries with RLS enforcement via JWT
3. **Razorpay → Edge Function**: Payment webhooks verified via signature, then DB updates
4. **Edge Function → Supabase DB**: Service-role key for privileged operations (payouts, status changes)
5. **Supabase Realtime → Browser**: Postgres changes broadcast to subscribed clients

## Components and Interfaces

### Frontend Folder Structure

```
src/
├── app/                          # Next.js App Router
│   ├── (public)/                 # Public routes (no auth required)
│   │   ├── page.tsx              # Homepage — featured ideas
│   │   ├── ideas/
│   │   │   ├── page.tsx          # Browse/search ideas
│   │   │   └── [id]/
│   │   │       └── page.tsx      # Idea detail (public preview)
│   │   ├── login/page.tsx
│   │   ├── register/page.tsx
│   │   └── reset-password/page.tsx
│   ├── (dashboard)/              # Authenticated routes
│   │   ├── layout.tsx            # Dashboard shell with sidebar
│   │   ├── dashboard/page.tsx    # User dashboard
│   │   ├── ideas/
│   │   │   ├── new/page.tsx      # Create idea
│   │   │   └── [id]/edit/page.tsx# Edit idea
│   │   ├── purchases/page.tsx    # Purchase history
│   │   ├── earnings/page.tsx     # Seller earnings
│   │   ├── notifications/page.tsx
│   │   └── profile/page.tsx
│   ├── (admin)/                  # Admin routes
│   │   ├── layout.tsx
│   │   ├── review/page.tsx       # Pending submissions
│   │   ├── analytics/page.tsx
│   │   └── users/page.tsx
│   └── layout.tsx                # Root layout (providers, i18n)
├── components/
│   ├── ui/                       # shadcn/ui primitives (auto-generated)
│   ├── ideas/
│   │   ├── idea-card.tsx
│   │   ├── idea-form.tsx
│   │   ├── idea-preview.tsx
│   │   └── index.ts              # Barrel export
│   ├── search/
│   │   ├── search-bar.tsx
│   │   ├── search-filters.tsx
│   │   ├── search-results.tsx
│   │   └── index.ts
│   ├── payment/
│   │   ├── checkout-button.tsx
│   │   ├── payment-status.tsx
│   │   └── index.ts
│   ├── notifications/
│   │   ├── notification-bell.tsx
│   │   ├── notification-list.tsx
│   │   └── index.ts
│   └── layout/
│       ├── header.tsx
│       ├── sidebar.tsx
│       ├── footer.tsx
│       └── index.ts
├── lib/
│   ├── supabase/
│   │   ├── client.ts             # Browser Supabase client
│   │   ├── server.ts             # Server-side Supabase client
│   │   ├── middleware.ts         # Auth middleware for Next.js
│   │   └── index.ts
│   ├── razorpay/
│   │   ├── client.ts             # Razorpay checkout loader
│   │   └── index.ts
│   └── utils/
│       ├── format.ts             # Currency, date formatting
│       ├── validation.ts         # Zod schemas
│       └── index.ts
├── stores/
│   ├── auth-store.ts             # Auth state (Zustand)
│   ├── ideas-store.ts            # Ideas browsing state
│   ├── notifications-store.ts   # Notification state
│   └── index.ts
├── i18n/
│   ├── config.ts                 # i18n configuration
│   ├── en.json                   # English translations
│   ├── ta.json                   # Tamil translations
│   └── index.ts
└── types/
    ├── idea.ts
    ├── user.ts
    ├── payment.ts
    ├── notification.ts
    └── index.ts
```


### Key Component Interfaces

**IdeaCard** — Displays idea preview in listings
```typescript
interface IdeaCardProps {
  id: string;
  title: string;
  classification: 'business' | 'entrepreneur' | 'startup';
  snippet: string;
  pricingTier: 'student' | 'builder' | 'hni_operator';
  price: number;
  category: string;
  language: 'en' | 'ta';
  createdAt: string;
}
```

**IdeaForm** — Create/edit idea form
```typescript
interface IdeaFormProps {
  initialData?: Partial<Idea>;
  onSubmit: (data: IdeaFormData) => Promise<void>;
  mode: 'create' | 'edit';
}
```

**SearchBar** — Hybrid search input
```typescript
interface SearchBarProps {
  onSearch: (query: string) => void;
  placeholder?: string;
}
```

**CheckoutButton** — Initiates Razorpay payment
```typescript
interface CheckoutButtonProps {
  ideaId: string;
  amount: number;
  ideaTitle: string;
  onSuccess: (paymentId: string) => void;
  onFailure: (error: string) => void;
}
```

### Supabase Edge Functions

| Function | Trigger | Purpose |
|---|---|---|
| `payment-webhook` | POST from Razorpay | Verify signature, record transaction, grant access |
| `create-order` | POST from client | Create Razorpay order, return order_id |
| `process-payout` | POST from admin | Transfer seller earnings to bank account |
| `send-notification` | Internal trigger | Send email/SMS via Resend/MSG91 |
| `generate-embedding` | DB trigger on idea insert/update | Generate pgvector embedding for idea content |
| `admin-review` | POST from admin UI | Update idea status, notify seller |

### Edge Function Interface Example — `payment-webhook`

```typescript
// supabase/functions/payment-webhook/index.ts
import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { validateWebhookSignature } from "../_shared/razorpay.ts";

serve(async (req: Request) => {
  const body = await req.json();
  const signature = req.headers.get("x-razorpay-signature");

  if (!validateWebhookSignature(body, signature)) {
    return new Response("Invalid signature", { status: 400 });
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  );

  if (body.event === "payment.captured") {
    // Record transaction, grant access, credit seller
  }

  return new Response(JSON.stringify({ ok: true }), { status: 200 });
});
```

## Data Models

### Database Schema

```mermaid
erDiagram
    profiles ||--o{ ideas : "sells"
    profiles ||--o{ purchases : "buys"
    profiles ||--o{ notifications : "receives"
    profiles ||--o{ payouts : "requests"
    ideas ||--o{ idea_revisions : "has"
    ideas ||--o{ purchases : "purchased_via"
    ideas ||--o{ idea_documents : "has"
    ideas ||--o{ idea_embeddings : "has"
    purchases ||--|| transactions : "paid_via"

    profiles {
        uuid id PK
        text full_name
        text avatar_url
        text bio
        text preferred_language
        text role
        text phone
        boolean phone_verified
        jsonb bank_details
        integer balance_paise
        timestamptz created_at
        timestamptz updated_at
    }

    ideas {
        uuid id PK
        uuid seller_id FK
        text title
        text classification
        text category
        text snippet
        text full_content
        text language
        text pricing_tier
        integer price_paise
        text status
        integer view_count
        integer purchase_count
        timestamptz created_at
        timestamptz updated_at
    }

    idea_revisions {
        uuid id PK
        uuid idea_id FK
        text title
        text full_content
        text snippet
        text status
        text reviewer_notes
        timestamptz created_at
    }

    idea_documents {
        uuid id PK
        uuid idea_id FK
        text file_name
        text storage_path
        text mime_type
        integer file_size
        timestamptz created_at
    }

    idea_embeddings {
        uuid id PK
        uuid idea_id FK
        vector embedding
        timestamptz created_at
    }

    purchases {
        uuid id PK
        uuid buyer_id FK
        uuid idea_id FK
        uuid transaction_id FK
        timestamptz purchased_at
    }

    transactions {
        uuid id PK
        uuid buyer_id FK
        uuid idea_id FK
        text razorpay_order_id
        text razorpay_payment_id
        integer amount_paise
        integer platform_fee_paise
        integer seller_amount_paise
        text status
        text currency
        jsonb razorpay_payload
        timestamptz created_at
        timestamptz updated_at
    }

    notifications {
        uuid id PK
        uuid user_id FK
        text type
        text title
        text body
        jsonb metadata
        boolean is_read
        timestamptz created_at
    }

    payouts {
        uuid id PK
        uuid seller_id FK
        integer amount_paise
        text status
        text bank_reference
        timestamptz requested_at
        timestamptz processed_at
    }
```


### Table Definitions (SQL)

```sql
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

-- Idea Embeddings (pgvector)
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE public.idea_embeddings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  idea_id UUID NOT NULL REFERENCES public.ideas(id) ON DELETE CASCADE,
  embedding VECTOR(1536),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_idea_embeddings_vector ON public.idea_embeddings
  USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);

-- Purchases
CREATE TABLE public.purchases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  buyer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  idea_id UUID NOT NULL REFERENCES public.ideas(id) ON DELETE CASCADE,
  transaction_id UUID NOT NULL REFERENCES public.transactions(id),
  purchased_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(buyer_id, idea_id)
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
```

### Row Level Security (RLS) Policies

```sql
-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ideas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.idea_revisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.idea_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.purchases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payouts ENABLE ROW LEVEL SECURITY;

-- PROFILES
CREATE POLICY "Users can view any profile"
  ON public.profiles FOR SELECT USING (true);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- IDEAS
CREATE POLICY "Anyone can view published ideas"
  ON public.ideas FOR SELECT
  USING (status = 'published');

CREATE POLICY "Sellers can view own ideas (any status)"
  ON public.ideas FOR SELECT
  USING (auth.uid() = seller_id);

CREATE POLICY "Admins can view all ideas"
  ON public.ideas FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Sellers can insert own ideas"
  ON public.ideas FOR INSERT
  WITH CHECK (auth.uid() = seller_id);

CREATE POLICY "Sellers can update own ideas"
  ON public.ideas FOR UPDATE
  USING (auth.uid() = seller_id);

CREATE POLICY "Admins can update any idea"
  ON public.ideas FOR UPDATE
  USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- IDEA DOCUMENTS
CREATE POLICY "Purchasers and sellers can view documents"
  ON public.idea_documents FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.ideas i
      WHERE i.id = idea_id AND (
        i.seller_id = auth.uid()
        OR EXISTS (SELECT 1 FROM public.purchases p WHERE p.idea_id = i.id AND p.buyer_id = auth.uid())
      )
    )
  );

CREATE POLICY "Sellers can insert documents for own ideas"
  ON public.idea_documents FOR INSERT
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.ideas WHERE id = idea_id AND seller_id = auth.uid())
  );

-- PURCHASES
CREATE POLICY "Buyers can view own purchases"
  ON public.purchases FOR SELECT
  USING (auth.uid() = buyer_id);

CREATE POLICY "Sellers can view purchases of their ideas"
  ON public.purchases FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM public.ideas WHERE id = idea_id AND seller_id = auth.uid())
  );

-- TRANSACTIONS
CREATE POLICY "Users can view own transactions"
  ON public.transactions FOR SELECT
  USING (auth.uid() = buyer_id);

-- NOTIFICATIONS
CREATE POLICY "Users can view own notifications"
  ON public.notifications FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own notifications"
  ON public.notifications FOR UPDATE
  USING (auth.uid() = user_id);

-- PAYOUTS
CREATE POLICY "Sellers can view own payouts"
  ON public.payouts FOR SELECT
  USING (auth.uid() = seller_id);

CREATE POLICY "Sellers can request payouts"
  ON public.payouts FOR INSERT
  WITH CHECK (auth.uid() = seller_id);
```


### Authentication Flow

```mermaid
sequenceDiagram
    participant U as User
    participant N as Next.js
    participant SA as Supabase Auth
    participant DB as PostgreSQL

    U->>N: Register (email/password, Google, phone)
    N->>SA: signUp() / signInWithOAuth() / signInWithOtp()
    SA->>SA: Create auth.users record
    SA->>DB: Trigger → create profiles row
    SA-->>N: Session + JWT
    N-->>U: Redirect to dashboard

    U->>N: Login
    N->>SA: signInWithPassword() / signInWithOAuth()
    SA-->>N: Session + JWT (contains user.id, role via custom claims)
    N-->>U: Redirect to dashboard

    Note over N,DB: All subsequent queries include JWT.<br/>RLS policies use auth.uid() from JWT.
```

### Payment Flow

```mermaid
sequenceDiagram
    participant B as Buyer
    participant N as Next.js
    participant EF as Edge Function
    participant R as Razorpay
    participant DB as PostgreSQL

    B->>N: Click "Buy Idea"
    N->>EF: POST /create-order { ideaId }
    EF->>DB: Verify idea exists, get price
    EF->>R: Create Order (amount, currency: INR)
    R-->>EF: order_id
    EF->>DB: INSERT transaction (status: created)
    EF-->>N: { order_id, amount, key }
    N->>R: Open Razorpay Checkout
    B->>R: Complete payment
    R->>EF: POST /payment-webhook (payment.captured)
    EF->>EF: Verify HMAC signature
    EF->>DB: UPDATE transaction (status: captured)
    EF->>DB: INSERT purchase record
    EF->>DB: UPDATE seller balance
    EF->>DB: INSERT notification for seller
    EF-->>R: 200 OK
    N->>DB: Poll/subscribe for purchase status
    N-->>B: Show "Purchase Complete"
```

### Search Architecture

Hybrid search combining PostgreSQL full-text search and pgvector semantic search:

```sql
-- Hybrid search function
CREATE OR REPLACE FUNCTION search_ideas(
  query_text TEXT,
  query_embedding VECTOR(1536),
  filter_classification TEXT DEFAULT NULL,
  filter_category TEXT DEFAULT NULL,
  filter_min_price INTEGER DEFAULT NULL,
  filter_max_price INTEGER DEFAULT NULL,
  filter_language TEXT DEFAULT NULL,
  sort_by TEXT DEFAULT 'relevance',
  page_size INTEGER DEFAULT 20,
  page_offset INTEGER DEFAULT 0
)
RETURNS TABLE (
  id UUID,
  title TEXT,
  classification TEXT,
  snippet TEXT,
  pricing_tier TEXT,
  price_paise INTEGER,
  category TEXT,
  language TEXT,
  created_at TIMESTAMPTZ,
  view_count INTEGER,
  purchase_count INTEGER,
  fts_rank REAL,
  semantic_score REAL,
  combined_score REAL
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    i.id, i.title, i.classification, i.snippet,
    i.pricing_tier, i.price_paise, i.category, i.language,
    i.created_at, i.view_count, i.purchase_count,
    ts_rank(i.fts, websearch_to_tsquery('english', query_text)) AS fts_rank,
    1 - (e.embedding <=> query_embedding) AS semantic_score,
    (0.4 * ts_rank(i.fts, websearch_to_tsquery('english', query_text)) +
     0.6 * (1 - (e.embedding <=> query_embedding))) AS combined_score
  FROM public.ideas i
  LEFT JOIN public.idea_embeddings e ON e.idea_id = i.id
  WHERE i.status = 'published'
    AND (filter_classification IS NULL OR i.classification = filter_classification)
    AND (filter_category IS NULL OR i.category = filter_category)
    AND (filter_min_price IS NULL OR i.price_paise >= filter_min_price)
    AND (filter_max_price IS NULL OR i.price_paise <= filter_max_price)
    AND (filter_language IS NULL OR i.language = filter_language)
  ORDER BY
    CASE WHEN sort_by = 'relevance' THEN combined_score END DESC NULLS LAST,
    CASE WHEN sort_by = 'date' THEN i.created_at END DESC,
    CASE WHEN sort_by = 'popularity' THEN i.purchase_count END DESC
  LIMIT page_size OFFSET page_offset;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

### File Storage Design

- **Bucket**: `idea-documents` (private, no public access)
- **Path convention**: `{seller_id}/{idea_id}/{filename}`
- **Access**: Signed URLs generated by Edge Function, valid for 1 hour
- **Upload**: Direct upload via Supabase Storage SDK from client, with RLS on storage bucket
- **Allowed types**: PDF, PNG, JPG, JPEG (max 10MB per file)

```sql
-- Storage bucket policy (via Supabase dashboard or migration)
-- Sellers can upload to their own folder
CREATE POLICY "Sellers upload own documents"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'idea-documents'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- Sellers and purchasers can read
CREATE POLICY "Authorized users read documents"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'idea-documents'
    AND (
      (storage.foldername(name))[1] = auth.uid()::text
      OR EXISTS (
        SELECT 1 FROM public.purchases p
        JOIN public.idea_documents d ON d.idea_id = p.idea_id
        WHERE p.buyer_id = auth.uid()
        AND d.storage_path = name
      )
    )
  );
```

### Realtime Features

Supabase Realtime subscriptions for:

1. **Notifications**: Subscribe to `notifications` table filtered by `user_id = auth.uid()`
2. **Idea status changes**: Subscribe to `ideas` table filtered by `seller_id = auth.uid()` for status updates
3. **Purchase confirmations**: Subscribe to `purchases` table filtered by `buyer_id = auth.uid()`

```typescript
// Client-side realtime subscription example
const supabase = createClient(url, anonKey);

// Subscribe to new notifications
supabase
  .channel('user-notifications')
  .on(
    'postgres_changes',
    {
      event: 'INSERT',
      schema: 'public',
      table: 'notifications',
      filter: `user_id=eq.${userId}`,
    },
    (payload) => {
      notificationsStore.addNotification(payload.new);
    }
  )
  .subscribe();
```

### Key Query Patterns

```typescript
// Browse published ideas with filters
const { data: ideas } = await supabase
  .from('ideas')
  .select('id, title, classification, snippet, pricing_tier, price_paise, category, language, created_at')
  .eq('status', 'published')
  .eq('classification', filter.classification)
  .gte('price_paise', filter.minPrice)
  .lte('price_paise', filter.maxPrice)
  .order('created_at', { ascending: false })
  .range(offset, offset + pageSize - 1);

// Get idea detail (RLS handles access control)
const { data: idea } = await supabase
  .from('ideas')
  .select('*, idea_documents(*)')
  .eq('id', ideaId)
  .single();

// Check if user has purchased an idea
const { data: purchase } = await supabase
  .from('purchases')
  .select('id')
  .eq('buyer_id', userId)
  .eq('idea_id', ideaId)
  .maybeSingle();

// Get seller earnings summary
const { data: earnings } = await supabase
  .from('transactions')
  .select('seller_amount_paise')
  .eq('status', 'captured')
  .in('idea_id',
    supabase.from('ideas').select('id').eq('seller_id', userId)
  );
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Filter correctness

*For any* set of ideas in the database and any combination of filter criteria (classification, category, price range, language), all returned results should satisfy every active filter predicate, and no matching idea should be excluded.

**Validates: Requirements 1.3**

### Property 2: Public preview hides full content

*For any* published idea, the public listing response should contain the snippet, title, classification, and pricing tier, but should NOT contain the full_content field.

**Validates: Requirements 1.4**

### Property 3: Sort order correctness

*For any* set of search results and a chosen sort criterion (relevance, date, or popularity), the returned results should be in strictly non-increasing order according to that criterion.

**Validates: Requirements 1.5**

### Property 4: Login error messages do not leak field identity

*For any* login attempt with invalid credentials (wrong email, wrong password, or both), the error message returned should be identical regardless of which field is incorrect.

**Validates: Requirements 2.5**

### Property 5: Idea submission requires all mandatory fields

*For any* idea submission payload missing one or more required fields (title, classification, full_content, pricing_tier, category), the system should reject the submission with a validation error, and no idea record should be created.

**Validates: Requirements 3.1**

### Property 6: New idea submissions default to pending_review

*For any* newly submitted idea, the initial status should be "pending_review" regardless of the seller or content.

**Validates: Requirements 3.3**

### Property 7: Editing a published idea creates a new revision

*For any* published idea that is edited, the system should create a new idea_revisions record with status "pending_review", and the original published idea should remain unchanged until the revision is approved.

**Validates: Requirements 3.4**

### Property 8: Price must be within tier limits

*For any* pricing tier and any price value, the system should accept prices within the defined tier range and reject prices outside it. The idea's price_paise should always satisfy the constraints of its pricing_tier.

**Validates: Requirements 3.5**

### Property 9: Admin review transitions status correctly and notifies seller

*For any* pending idea and any admin review action (approve, reject, request_changes), the idea status should transition to the corresponding state ("published", "rejected", "changes_requested") and a notification should be created for the seller.

**Validates: Requirements 4.2, 4.3, 4.4**

### Property 10: Razorpay order matches idea price

*For any* idea purchase initiation, the created Razorpay order should have amount_paise equal to the idea's price_paise and currency equal to "INR".

**Validates: Requirements 5.1**

### Property 11: Valid webhook signature grants access

*For any* payment webhook with a valid HMAC signature and event "payment.captured", the system should create a transaction record with status "captured", create a purchase record linking buyer to idea, and increment the seller's balance.

**Validates: Requirements 5.2**

### Property 12: Purchaser can access full content, non-purchaser cannot

*For any* idea and any two users (one who has purchased it, one who has not), the purchaser should receive the full_content when querying the idea, while the non-purchaser should only receive the snippet.

**Validates: Requirements 5.4**

### Property 13: Seller balance after purchase equals amount minus commission

*For any* completed purchase, the seller_amount_paise should equal amount_paise minus platform_fee_paise, and the seller's balance_paise should increase by exactly seller_amount_paise.

**Validates: Requirements 5.5**

### Property 14: Marking notification as read updates status

*For any* notification belonging to a user, marking it as read should set is_read to true, and reading it back should confirm the updated status.

**Validates: Requirements 6.4**

### Property 15: Profile update round-trip

*For any* valid profile update (name, bio, avatar, preferred_language), writing the update and then reading the profile back should return the updated values.

**Validates: Requirements 7.1, 7.2**

### Property 16: RLS enforces data isolation between users

*For any* two non-admin users A and B, user A should not be able to read user B's notifications, transactions, or payout records via direct database queries.

**Validates: Requirements 8.1, 8.3**

### Property 17: Unauthenticated requests are rejected

*For any* protected Edge Function endpoint, a request without a valid JWT token should receive a 401 response.

**Validates: Requirements 8.2, 8.5**

### Property 18: Document access restricted to authorized users

*For any* idea document, only the seller and users who have purchased the idea should be able to obtain a signed URL or read the file. All other users should be denied access.

**Validates: Requirements 3.2, 8.4**

### Property 19: Translation completeness

*For any* UI translation key present in the English locale file, a corresponding key should exist in the Tamil locale file (and vice versa).

**Validates: Requirements 10.1, 10.2**

### Property 20: Language-aware content delivery

*For any* idea and any user language preference, if the idea is available in the preferred language, that version should be returned. If not, the available version should be returned with a language indicator field set.

**Validates: Requirements 10.3, 10.4**

## Error Handling

### Client-Side Errors

| Error | Handling |
|---|---|
| Network failure | Retry with exponential backoff (3 attempts), then show offline banner |
| Supabase auth session expired | Auto-refresh via Supabase SDK; if refresh fails, redirect to login |
| Form validation failure | Display inline Zod validation errors per field |
| Razorpay checkout failure | Show error toast, allow retry, log to Sentry |
| File upload failure | Show error with retry button, validate file type/size client-side before upload |

### Server-Side Errors (Edge Functions)

| Error | Handling |
|---|---|
| Invalid webhook signature | Return 400, log to Sentry, do NOT process payment |
| Razorpay API failure | Return 502, retry via queue (idempotency key prevents duplicates) |
| Database constraint violation | Return 422 with descriptive error, rollback transaction |
| Unauthorized access | Return 401/403 based on auth state |
| Rate limiting | Return 429 with Retry-After header |

### Database-Level Errors

| Error | Handling |
|---|---|
| RLS policy denial | Supabase returns empty result set (SELECT) or error (INSERT/UPDATE) — client shows "not found" or "unauthorized" |
| Unique constraint violation (duplicate purchase) | Return friendly "already purchased" message |
| Check constraint violation (invalid status, tier) | Return 422 with field-level error |
| Foreign key violation | Return 422, log unexpected cases to Sentry |

### Notification Delivery Failures

- Email (Resend/SendGrid): Retry 3 times with backoff, mark notification as "delivery_failed" in metadata
- SMS (MSG91/Twilio): Retry 2 times, fall back to email if SMS fails
- Realtime: Client reconnects automatically via Supabase SDK; missed events caught on next page load via DB query

## Testing Strategy

### Unit Tests

Unit tests cover specific examples, edge cases, and integration points:

- **Validation schemas**: Test Zod schemas with valid/invalid inputs for idea creation, profile updates, payment payloads
- **Formatting utilities**: Test currency formatting (paise → ₹), date formatting, language-specific formatting
- **Component rendering**: Test that IdeaCard, SearchBar, CheckoutButton render correctly with given props
- **Edge cases**: Empty search results, zero-price ideas (rejected), maximum file size uploads, Tamil-only content display
- **Error conditions**: Invalid webhook signatures, expired JWTs, malformed payloads

### Property-Based Tests

Property-based tests validate universal properties across randomly generated inputs. Use `fast-check` as the PBT library for TypeScript/JavaScript.

Configuration:
- Minimum 100 iterations per property test
- Each test tagged with: **Feature: business-ideas-marketplace, Property {N}: {title}**
- Each correctness property (1–20) maps to exactly one property-based test

Key property tests:

1. **Filter correctness** (Property 1): Generate random idea arrays and filter combinations, verify all results match filters
2. **Public preview hides content** (Property 2): Generate random ideas, verify public serialization excludes full_content
3. **Sort order** (Property 3): Generate random scored results, verify sort stability
4. **Error message uniformity** (Property 4): Generate random invalid credential combos, verify identical error messages
5. **Required field validation** (Property 5): Generate random partial idea payloads, verify rejection
6. **Submission status** (Property 6): Generate random valid ideas, verify initial status
7. **Revision creation** (Property 7): Generate random edits to published ideas, verify revision record
8. **Tier price validation** (Property 8): Generate random tier/price combos, verify acceptance/rejection
9. **Admin review transitions** (Property 9): Generate random review actions, verify status + notification
10. **Order amount correctness** (Property 10): Generate random ideas, verify order amount matches
11. **Webhook processing** (Property 11): Generate random valid webhook payloads, verify transaction + purchase + balance
12. **Content access control** (Property 12): Generate random buyer/non-buyer pairs, verify content visibility
13. **Commission calculation** (Property 13): Generate random amounts, verify seller_amount = amount - fee
14. **Notification read status** (Property 14): Generate random notifications, verify read toggle
15. **Profile round-trip** (Property 15): Generate random profile updates, verify round-trip
16. **RLS data isolation** (Property 16): Generate random user pairs, verify cross-user data inaccessible
17. **Auth rejection** (Property 17): Generate random requests without JWT, verify 401
18. **Document access** (Property 18): Generate random user/document combos, verify access control
19. **Translation completeness** (Property 19): Verify all keys exist in both locale files
20. **Language content delivery** (Property 20): Generate random idea/preference combos, verify correct version returned

### Test Organization

```
tests/
├── unit/
│   ├── validation.test.ts
│   ├── formatting.test.ts
│   ├── components/
│   │   ├── idea-card.test.tsx
│   │   └── search-bar.test.tsx
│   └── edge-functions/
│       ├── webhook-signature.test.ts
│       └── order-creation.test.ts
├── property/
│   ├── filter-correctness.test.ts
│   ├── content-access.test.ts
│   ├── payment-flow.test.ts
│   ├── admin-review.test.ts
│   ├── validation.test.ts
│   ├── rls-isolation.test.ts
│   └── i18n.test.ts
└── integration/
    ├── auth-flow.test.ts
    ├── purchase-flow.test.ts
    └── search.test.ts
```

### Testing Tools

- **Test runner**: Vitest (with `--run` flag for CI)
- **Property-based testing**: `fast-check`
- **Component testing**: React Testing Library
- **API mocking**: MSW (Mock Service Worker) for Supabase/Razorpay
- **Database testing**: Supabase local dev (Docker) with test seeds
