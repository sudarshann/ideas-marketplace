# Project Structure

## Path Alias
`@/*` maps to `./src/*` (configured in `tsconfig.json`)

## Source Layout (`src/`)

```
src/
├── app/                    # Next.js App Router
│   ├── layout.tsx          # Root layout (Header + Footer)
│   ├── page.tsx            # Landing page
│   ├── globals.css         # Tailwind v4 imports + CSS theme variables
│   ├── (auth)/             # Auth route group (login, register, forgot-password, callback)
│   ├── (public)/           # Public pages (marketplace, community, mentors, services, search, profile)
│   ├── (dashboard)/        # Authenticated pages wrapped in AuthGuard + Sidebar
│   │   ├── layout.tsx      # Dashboard layout (AuthGuard + Sidebar)
│   │   └── [feature]/      # Feature pages (my-ideas, analytics, enterprise, etc.)
│   └── api/                # API route handlers (payments, enterprise, partner, mentorship, search)
├── components/
│   ├── ui/                 # shadcn/ui primitives (button, card, input, dialog, etc.)
│   └── [domain]/           # Domain components grouped by feature
│       ├── index.ts        # Barrel exports for the domain
│       └── *.tsx           # Individual components
├── lib/
│   ├── supabase/           # Supabase clients (client, server, admin, middleware, storage)
│   ├── razorpay/           # Razorpay payment utilities
│   ├── i18n/               # Translation system (key-value translations)
│   ├── search/             # Text and semantic search utilities
│   ├── csv/                # CSV parsing for bulk upload
│   ├── notifications/      # Notification creation helpers
│   └── utils.ts            # cn() class merge utility
├── stores/                 # Zustand stores (auth-store, ui-store)
├── hooks/                  # Custom React hooks (use-translation, use-razorpay)
├── types/                  # TypeScript type definitions (single index.ts barrel)
├── utils/                  # General utilities (barrel export)
└── proxy.ts                # Middleware for Supabase session refresh
```

## Supabase (`supabase/`)

```
supabase/
├── config.toml             # Local Supabase project config
├── migrations/             # SQL migrations (00001_ through 00019_)
└── functions/              # Deno Edge Functions
    ├── _shared/            # Shared modules across functions
    └── [function-name]/    # Individual edge functions (index.ts entry)
```

## Conventions

- Route groups `(auth)`, `(public)`, `(dashboard)` organize pages by access level
- Dashboard pages use `AuthGuard` component for client-side auth protection
- Server Actions live in `actions.ts` files colocated with their page
- Domain components use barrel `index.ts` files for clean imports
- API routes follow REST conventions in `src/app/api/[resource]/route.ts`
- Supabase server client is created per-request in Server Components and Server Actions
- Edge functions use Deno imports (`https://deno.land/std`, `https://esm.sh/`)
- SQL migrations use zero-padded numeric prefixes for ordering (e.g., `00017_`)
- `"use client"` directive only on components that need browser APIs or hooks
- `"use server"` directive on Server Action files
