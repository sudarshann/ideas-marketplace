# Product: Ideas Marketplace

A bilingual (English/Tamil) marketplace where sellers list business ideas and buyers purchase access to them. The platform supports the full lifecycle from idea listing through payment, reviews, and execution tracking.

## Core Domains

- **Ideas**: Sellers create, price, and publish business ideas classified as business/entrepreneur/startup across pricing tiers (student, builder, hni_operator). Ideas go through a review workflow (draft → pending_review → published/rejected).
- **Payments**: Razorpay integration for purchasing ideas and booking services. Prices stored in paise (Indian currency subunit).
- **Community**: Discussion forums with voting and replies tied to ideas.
- **Mentorship**: Users can book mentorship sessions with verified mentors at hourly rates.
- **Execution Tracking**: Buyers can create execution plans with milestones to track progress on purchased ideas.
- **Enterprise**: Company accounts with subscription tiers (basic/pro/enterprise) and bulk idea upload via CSV.
- **Partner Services**: Third-party service providers (legal, financial, marketing, technical) that users can book.
- **Trust & Verification**: Identity/business/financial verification system with computed trust scores.
- **Analytics**: Per-idea view/save/inquiry tracking with dashboard charts.
- **Notifications**: In-app notifications for payments, reviews, mentorship, community, and system events.

## User Roles

- `user` — Default buyer role
- `seller` — Can list and sell ideas
- `admin` — Can review/approve ideas and verifications

## Internationalization

The app supports English and Tamil (`en` | `ta`). Content fields (titles, descriptions) have `_ta` suffixed columns for Tamil translations. UI strings use a key-based translation system via `useTranslation` hook.

## Landing Page (`src/app/page.tsx`)

CRM-style minimalist landing page with the following sections:
1. **Hero** — Headline, subtitle, "Start Free Trial" + "Browse Marketplace" CTAs, pipeline preview card with live stats
2. **Stats Bar** — 4 key metrics (ideas listed, transactions, verified sellers, satisfaction)
3. **Features Grid** — 6 features in a border-grid layout (Pipeline, Analytics, Trust, Mentorship, Payments, Bilingual)
4. **Pipeline Visualization** — Side-by-side: feature bullets + horizontal bar chart preview
5. **Integrations** — Tech logos strip (Razorpay, Supabase, Google, Recharts, pgvector, Deno)
6. **Testimonials** — 3 customer success stories with star ratings
7. **Pricing Tiers** — Student / Builder (highlighted) / Enterprise with feature lists
8. **Trust Bar** — Secure Payments, Verified Sellers, Bilingual Support
9. **Final CTA** — Closing headline with trial CTA

## User Roles (Expanded)

| Role | DB Value | Capabilities |
|------|----------|-------------|
| Buyer (default) | `user` | Browse marketplace, purchase ideas, join community, book mentors, track execution |
| Buyer (explicit) | `buyer` | Same as `user`, used when explicitly set |
| Seller | `seller` | All buyer capabilities + list/manage ideas, view analytics, receive payouts |
| Mentor | `mentor` | All buyer capabilities + create mentor profile, accept/manage mentorship sessions |
| Admin | `admin` | Full platform access: review/approve ideas, manage verifications, view all analytics |

## Seed Users (Local Development)

All seed users share the password: `password123`

| Name | Email | Role | Location | Trust Score |
|------|-------|------|----------|-------------|
| Priya Sharma | `seller1@example.com` | seller | Chennai | 85 |
| Rajesh Kumar | `seller2@example.com` | seller | Coimbatore | 72 |
| Anitha Devi | `buyer1@example.com` | user | Madurai | 45 |
| Karthik Rajan | `buyer2@example.com` | buyer | Bangalore | 60 |
| Admin User | `admin@example.com` | admin | Chennai | 100 |
| Deepa Venkatesh | `mentor1@example.com` | mentor | Mumbai | 90 |
| Vikram Sundaram | `vikram.mentor@example.com` | mentor | Chennai | 88 |
| Meera Krishnan | `meera.mentor@example.com` | mentor | Coimbatore | 82 |
| Arjun Patel | `arjun.mentor@example.com` | mentor | Bangalore | 78 |

### Quick Login Reference

- **Seller flow**: `seller1@example.com` / `password123`
- **Buyer flow**: `buyer2@example.com` / `password123`
- **Mentor flow**: `mentor1@example.com` / `password123`
- **Admin flow**: `admin@example.com` / `password123`
- **Tamil-preferred user**: `buyer1@example.com` / `password123` (preferred_language: ta)
