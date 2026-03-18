# Tech Stack

## Framework & Runtime
- Next.js 16 (App Router) with React 19 and TypeScript 5
- Tailwind CSS v4 with `@tailwindcss/postcss` plugin
- `tw-animate-css` for animations
- Output mode: `standalone` (Docker-ready)
- If running in wsl ensure the right paths are used

## Backend & Database
- Supabase (Postgres) via `@supabase/ssr` and `@supabase/supabase-js`
- Three Supabase client variants:
  - Browser client: `src/lib/supabase/client.ts` — `createBrowserClient`
  - Server client: `src/lib/supabase/server.ts` — `createServerClient` (uses cookies)
  - Admin client: `src/lib/supabase/admin.ts` — service role key, bypasses RLS
- Supabase Edge Functions (Deno runtime) in `supabase/functions/`
- SQL migrations in `supabase/migrations/` with numeric prefix ordering
- pgvector extension for semantic search embeddings

## Typography & Fonts
- Primary: **Inter** via `next/font/google` → CSS variable `--font-inter`
- Mono: **JetBrains Mono** via `next/font/google` → CSS variable `--font-jetbrains-mono`
- Variables set in `layout.tsx`, mapped in `globals.css` `@theme inline`:
  - `--font-sans: var(--font-inter), ui-sans-serif, system-ui, sans-serif, ...`
  - `--font-mono: var(--font-jetbrains-mono), ui-monospace, ...`
- IMPORTANT: Never use `--font-sans: var(--font-sans)` — circular reference in Tailwind v4, causes fallback to Times New Roman
- `display: "swap"` for performance

## Design System & Theme
- Style: **Swiss Minimalism + Bento Grid** — bold, clean, grid-based, high contrast
- Primary: Indigo oklch(0.52 0.21 270) (~#6366F1), Accent: Emerald oklch(0.62 0.17 160) (~#10B981)
- Background: off-white oklch(0.975 0.002 270) (~#F5F3FF), Cards: pure white
- Colors defined as oklch values in CSS custom properties in `globals.css`
- Border radius: `0.75rem` base, `rounded-2xl` for bento cards, `rounded-xl` for buttons/icons
- Typography: bold headings (`font-bold`), `text-5xl`–`text-7xl` for hero, `text-3xl`–`text-5xl` for sections
- Section spacing: `py-28` to `py-36` for generous whitespace
- Bento grid: `md:grid-cols-4 md:auto-rows-[180px]` with varied spans (2x2, 2x1, 1x1)
- Card style: `rounded-2xl border bg-card` with `hover:shadow-lg hover:shadow-primary/5`
- Section labels: `text-sm font-semibold uppercase tracking-[0.2em] text-primary`
- Hover: `transition-all duration-200`, border color shift + shadow
- All clickable elements must have `cursor-pointer`
- No emoji icons — always use Lucide React SVG icons
- Subtle grid pattern on hero/CTA backgrounds for depth

## UI Components
- shadcn/ui (base-nova style) with `@base-ui/react` primitives
- Icon library: Lucide React
- CSS variables for theming (oklch color space) defined in `globals.css`
- `cn()` utility from `clsx` + `tailwind-merge` for class merging
- IMPORTANT: `SheetTrigger`, `DropdownMenuTrigger`, `PopoverTrigger` from base-ui render `<button>` elements. Never wrap a `<Button>` inside them — use the `render` prop instead to avoid nested `<button>` hydration errors:
  ```tsx
  // WRONG — nested <button>
  <SheetTrigger><Button>Open</Button></SheetTrigger>

  // CORRECT — render prop merges into single <button>
  <SheetTrigger render={<Button />}>Open</SheetTrigger>
  ```

## State Management
- Zustand stores in `src/stores/` (auth state, UI state like language)
- Server state via Supabase queries in Server Components and Server Actions

## Payments
- Razorpay SDK for payment processing (Indian market)
- Prices stored in paise (1 INR = 100 paise)

## Charts
- Recharts for analytics visualizations

## Validation
- Zod for schema validation

## Common Commands

```bash
# Development
npm run dev          # Start Next.js dev server

# Build & Production
npm run build        # Production build
npm run start        # Start production server

# Linting
npm run lint         # ESLint (next/core-web-vitals config)

# Docker
npm run docker:dev   # Dev with Docker Compose
npm run docker:up    # Background Docker build
npm run docker:down  # Stop Docker containers
npm run docker:prod  # Production Docker build

# Supabase (requires supabase CLI)
npx supabase start   # Start local Supabase
npx supabase db reset # Reset and re-run all migrations
npx supabase functions serve  # Serve edge functions locally
```
