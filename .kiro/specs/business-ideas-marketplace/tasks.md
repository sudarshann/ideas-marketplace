# Implementation Plan: Business Ideas Marketplace

## Overview

A phased implementation of a bilingual (Tamil + English) business ideas marketplace built on Next.js App Router + Supabase + Razorpay. The plan follows three phases: MVP (core listings, auth, payments), Scale (mentorship, community, search), and Premium (enterprise, analytics, partner services). All code is TypeScript (frontend/edge functions) and SQL (Supabase schema/RLS). No file exceeds 200 lines; modular structure enforced throughout. Docker and Docker Compose are used for local development and production-like environments.

## Tasks

---

### Phase 1: MVP -- Project Setup, Schema, Auth, Core Listings, Discovery, Payments

- [x] 1. Project scaffolding and configuration
  - [x] 1.1 Initialize Next.js App Router project with TypeScript, Tailwind CSS, and shadcn/ui
    - Run `npx create-next-app@latest` with App Router and TypeScript
    - Install and configure Tailwind CSS
    - Install and initialize shadcn/ui components
    - Set up folder structure: `app/`, `components/`, `lib/`, `hooks/`, `stores/`, `types/`, `utils/`, `supabase/`
    - Create `.env.local` with Supabase URL, anon key, Razorpay key placeholders
    - _Requirements: Project setup, modular code structure_

  - [x] 1.2 Set up Docker and Docker Compose for local development
    - Create `Dockerfile` for the Next.js app (multi-stage build: deps, build, runner stages)
    - Create `docker-compose.yml` with services: `app` (Next.js on port 3000), Supabase local stack via `supabase start`
    - Configure volume mounts for source code hot-reload in dev mode
    - Create `.dockerignore` (node_modules, .next, .env.local, supabase/.temp, .git)
    - Create `docker-compose.prod.yml` override for production-like builds (no volume mounts, optimized multi-stage image)
    - Add npm scripts: `docker:dev` (docker compose up --build), `docker:build` (docker compose -f docker-compose.prod.yml build), `docker:down` (docker compose down)
    - Ensure Supabase local stack ports (54321 API, 54322 DB, 54323 Studio) are documented
    - Create `DOCKER.md` with prerequisites (Docker Desktop, Supabase CLI), setup steps, and common commands
    - _Requirements: Project setup, local development environment, containerized deployment_


  - [x] 1.3 Set up Supabase client utilities
    - Create `lib/supabase/client.ts` -- browser client
    - Create `lib/supabase/server.ts` -- server-side client for RSC/route handlers
    - Create `lib/supabase/middleware.ts` -- auth session refresh middleware
    - Create `middleware.ts` at project root using Supabase auth helpers
    - _Requirements: Supabase integration, auth session management_

  - [x] 1.4 Set up Zustand store scaffolding
    - Create `stores/auth-store.ts` -- user session and profile state
    - Create `stores/ui-store.ts` -- language toggle (Tamil/English), theme, sidebar state
    - _Requirements: State management, bilingual support_

  - [x] 1.5 Set up i18n bilingual support (Tamil + English)
    - Create `lib/i18n/translations.ts` with key-value translation maps for Tamil and English
    - Create `hooks/use-translation.ts` hook that reads language from Zustand ui-store
    - Wire language toggle into the app layout
    - _Requirements: Tamil + English bilingual support_

  - [ ]* 1.6 Write unit tests for Supabase client utilities and i18n hook
    - Test client creation for browser and server contexts
    - Test translation hook returns correct strings per language
    - _Requirements: Project setup_

- [x] 2. Checkpoint -- Verify project scaffolding
  - Ensure the app runs with `next dev` and via `docker compose up`. Supabase client connects, language toggle works. Docker containers start cleanly. Ask the user if questions arise.

- [x] 3. Supabase database schema -- core tables and RLS
  - [x] 3.1 Create profiles table and RLS policies
    - SQL migration: `profiles` table (id, user_id FK to auth.users, display_name, bio, avatar_url, role enum [buyer, seller, mentor, admin], preferred_language enum [en, ta], phone, location, trust_score, created_at, updated_at)
    - RLS: users can read any profile, update only their own
    - Trigger: auto-create profile on auth.users insert
    - _Requirements: User profiles, authorization_

  - [x] 3.2 Create ideas table and classification enum
    - SQL migration: `ideas` table (id, seller_id FK profiles, title, title_ta, description, description_ta, classification enum [business, entrepreneur, startup], category, price, currency default INR, status enum [draft, active, sold, archived], media_urls jsonb, created_at, updated_at)
    - RLS: anyone can read active ideas, sellers can CRUD their own
    - _Requirements: Three idea classifications, core listings_

  - [x] 3.3 Create idea_tags and categories tables
    - `categories` table (id, name, name_ta, slug, parent_id self-ref)
    - `idea_tags` join table (idea_id, tag text)
    - RLS: public read, admin write for categories; seller write for own idea tags
    - _Requirements: Discovery, categorization_

  - [x] 3.4 Create transactions and payments tables
    - `transactions` table (id, idea_id, buyer_id, seller_id, amount, currency, status enum [pending, completed, failed, refunded], razorpay_order_id, razorpay_payment_id, created_at)
    - RLS: buyer and seller can read their own transactions, no direct insert (edge function only)
    - _Requirements: Payments, Razorpay integration_

  - [x] 3.5 Create reviews and ratings table
    - `reviews` table (id, idea_id, reviewer_id, rating 1-5, comment, comment_ta, created_at)
    - RLS: authenticated users can insert (one per idea per user), public read
    - _Requirements: Trust engine basics_

  - [x] 3.6 Create saved_ideas (wishlist/bookmarks) table
    - `saved_ideas` table (id, user_id, idea_id, created_at)
    - RLS: users can CRUD their own saved ideas
    - _Requirements: User engagement, bookmarks_

  - [ ]* 3.7 Write property tests for RLS policies
    - **Property 1: Profile isolation -- users can only update their own profile**
    - **Validates: Requirements 3.1 (authorization)**
    - **Property 2: Idea ownership -- sellers can only modify their own ideas**
    - **Validates: Requirements 3.2 (idea CRUD)**

- [x] 4. Checkpoint -- Verify database schema
  - Run all migrations against Supabase. Verify tables, enums, RLS policies via Supabase dashboard. Ask the user if questions arise.


- [x] 5. Authentication flows
  - [x] 5.1 Create auth UI components
    - `components/auth/login-form.tsx` -- email/password + Google OAuth login
    - `components/auth/register-form.tsx` -- registration with role selection (buyer/seller/mentor)
    - `components/auth/forgot-password.tsx` -- password reset flow
    - Use shadcn/ui form components, bilingual labels
    - _Requirements: User authentication, role-based access_

  - [x] 5.2 Create auth pages and route handlers
    - `app/(auth)/login/page.tsx`
    - `app/(auth)/register/page.tsx`
    - `app/(auth)/forgot-password/page.tsx`
    - `app/(auth)/callback/route.ts` -- OAuth callback handler
    - _Requirements: Authentication flows_

  - [x] 5.3 Create auth guard and role-based access utilities
    - `lib/auth/require-auth.ts` -- server-side auth check for protected pages
    - `lib/auth/require-role.ts` -- role-based access check
    - `components/auth/auth-guard.tsx` -- client-side auth wrapper component
    - _Requirements: Authorization, role-based access_

  - [ ]* 5.4 Write unit tests for auth guard and role utilities
    - Test unauthenticated redirect
    - Test role-based access denial
    - _Requirements: Authentication, authorization_

- [x] 6. Checkpoint -- Verify authentication
  - Test registration, login, OAuth, password reset, role assignment. Ensure middleware refreshes sessions. Ask the user if questions arise.

- [x] 7. App layout and navigation shell
  - [x] 7.1 Create root layout with bilingual support
    - `app/layout.tsx` -- html lang attribute from user preference, font loading, Zustand providers
    - `components/layout/header.tsx` -- logo, nav links, language toggle, auth status, profile dropdown
    - `components/layout/footer.tsx` -- minimal footer with links
    - `components/layout/mobile-nav.tsx` -- responsive hamburger menu
    - _Requirements: Bilingual support, minimalistic UI_

  - [x] 7.2 Create dashboard layout for authenticated users
    - `app/(dashboard)/layout.tsx` -- sidebar + main content area
    - `components/layout/sidebar.tsx` -- role-aware navigation (seller sees "My Ideas", buyer sees "Purchases", mentor sees "Mentorship")
    - _Requirements: Role-based navigation_

- [x] 8. Core idea listing -- seller CRUD
  - [x] 8.1 Create idea form components
    - `components/ideas/idea-form.tsx` -- create/edit form with fields: title (en/ta), description (en/ta), classification select, category select, price, media upload
    - `components/ideas/media-uploader.tsx` -- Supabase Storage upload with preview (images, max 5)
    - Use shadcn/ui form, select, textarea, input components
    - _Requirements: Idea creation, three classifications, media upload_

  - [x] 8.2 Create seller idea management pages
    - `app/(dashboard)/my-ideas/page.tsx` -- list seller's ideas with status badges, edit/delete actions
    - `app/(dashboard)/my-ideas/new/page.tsx` -- create new idea page
    - `app/(dashboard)/my-ideas/[id]/edit/page.tsx` -- edit idea page
    - Server actions or route handlers for create, update, delete, status change
    - _Requirements: Seller CRUD, idea management_

  - [x] 8.3 Create Supabase Storage bucket and upload utility
    - `lib/supabase/storage.ts` -- upload, delete, get public URL helpers for idea media
    - Configure `idea-media` bucket in Supabase with public read, authenticated write policies
    - _Requirements: Media storage_

  - [ ]* 8.4 Write unit tests for idea form validation
    - Test required fields validation
    - Test price must be positive
    - Test classification enum values
    - _Requirements: Idea creation validation_


- [x] 9. Core idea listing -- public browsing and detail view
  - [x] 9.1 Create idea card and list components
    - `components/ideas/idea-card.tsx` -- card with image, title, classification badge, price, seller info
    - `components/ideas/idea-grid.tsx` -- responsive grid layout for idea cards
    - `components/ideas/classification-badge.tsx` -- color-coded badge (Business/Entrepreneur/Startup)
    - _Requirements: Idea browsing, three classifications_

  - [x] 9.2 Create public marketplace browse page
    - `app/(public)/marketplace/page.tsx` -- paginated idea grid with filters (classification, category, price range, sort)
    - `components/ideas/idea-filters.tsx` -- filter sidebar/drawer with classification checkboxes, category tree, price range slider
    - Server-side data fetching with Supabase queries, pagination
    - _Requirements: Discovery, filtering, browsing_

  - [x] 9.3 Create idea detail page
    - `app/(public)/marketplace/[id]/page.tsx` -- full idea detail with images, description (bilingual), seller profile card, reviews, buy button
    - `components/ideas/idea-detail.tsx` -- detail layout component
    - `components/ideas/seller-card.tsx` -- seller mini-profile with trust score
    - _Requirements: Idea detail view, seller info_

  - [x] 9.4 Implement save/bookmark functionality
    - `components/ideas/save-button.tsx` -- toggle bookmark with optimistic UI
    - `app/(dashboard)/saved/page.tsx` -- user's saved ideas list
    - Supabase insert/delete on `saved_ideas` table
    - _Requirements: Bookmarks, user engagement_

  - [ ]* 9.5 Write unit tests for idea card rendering and filter logic
    - Test classification badge renders correct color
    - Test filter query parameter construction
    - _Requirements: Discovery, filtering_

- [x] 10. Checkpoint -- Verify core listings and browsing
  - Ensure sellers can create/edit/delete ideas, public can browse/filter/view details, bookmarks work. Ask the user if questions arise.

- [x] 11. Razorpay payment integration
  - [x] 11.1 Create Razorpay server-side utilities
    - `lib/razorpay/client.ts` -- Razorpay SDK initialization with env keys
    - `lib/razorpay/create-order.ts` -- create Razorpay order with amount, currency, receipt
    - `lib/razorpay/verify-payment.ts` -- verify payment signature (HMAC SHA256)
    - _Requirements: Razorpay integration, payment security_

  - [x] 11.2 Create payment API route handlers
    - `app/api/payments/create-order/route.ts` -- POST: validate user, check idea availability, create Razorpay order, insert pending transaction
    - `app/api/payments/verify/route.ts` -- POST: verify Razorpay signature, update transaction status, mark idea as sold
    - `app/api/payments/webhook/route.ts` -- POST: Razorpay webhook handler for async payment events
    - _Requirements: Payment flow, transaction management_

  - [x] 11.3 Create payment UI components
    - `components/payments/buy-button.tsx` -- initiates Razorpay checkout modal
    - `components/payments/payment-status.tsx` -- success/failure/pending status display
    - `hooks/use-razorpay.ts` -- hook to load Razorpay script and open checkout
    - _Requirements: Payment UX_

  - [x] 11.4 Create buyer purchase history page
    - `app/(dashboard)/purchases/page.tsx` -- list of purchased ideas with transaction details
    - `components/payments/transaction-card.tsx` -- transaction summary card
    - _Requirements: Purchase history_

  - [x] 11.5 Create seller earnings page
    - `app/(dashboard)/earnings/page.tsx` -- seller's transaction history, total earnings summary
    - _Requirements: Seller earnings tracking_

  - [ ]* 11.6 Write unit tests for payment verification
    - Test Razorpay signature verification with valid/invalid signatures
    - Test order creation with missing fields
    - _Requirements: Payment security_

  - [ ]* 11.7 Write property test for payment integrity
    - **Property 3: Payment amount matches idea price -- transaction amount always equals the listed idea price at time of purchase**
    - **Validates: Requirements 11.1, 11.2 (payment correctness)**


- [x] 12. User profile and dashboard
  - [x] 12.1 Create profile view and edit pages
    - `app/(dashboard)/profile/page.tsx` -- view own profile
    - `app/(dashboard)/profile/edit/page.tsx` -- edit profile form (display name, bio, avatar, phone, location, preferred language)
    - `components/profile/profile-form.tsx` -- profile edit form component
    - `components/profile/avatar-upload.tsx` -- avatar upload to Supabase Storage
    - _Requirements: User profiles_

  - [x] 12.2 Create public profile page
    - `app/(public)/profile/[id]/page.tsx` -- public view of seller/mentor profile with their listings and reviews
    - _Requirements: Public profiles, trust_

- [x] 13. Reviews and ratings
  - [x] 13.1 Create review components and submission
    - `components/reviews/review-form.tsx` -- star rating + comment (bilingual) form
    - `components/reviews/review-list.tsx` -- list of reviews for an idea
    - `components/reviews/star-rating.tsx` -- interactive star rating component
    - Server action to submit review (one per user per idea, must have purchased)
    - _Requirements: Trust engine, reviews_

  - [ ]* 13.2 Write unit tests for review submission constraints
    - Test one review per user per idea enforcement
    - Test rating range validation (1-5)
    - _Requirements: Review integrity_

- [x] 14. Checkpoint -- Phase 1 MVP complete
  - Verify end-to-end: register -> browse -> buy idea -> payment -> review. Test bilingual toggle throughout. Test Docker dev environment works end-to-end. Ask the user if questions arise.

---

### Phase 2: Scale -- Mentorship, Community, Execution Tracking, Search

- [x] 15. Supabase schema -- Phase 2 tables
  - [x] 15.1 Create mentorship tables
    - `mentor_profiles` table (id, profile_id FK, expertise jsonb, hourly_rate, availability jsonb, bio_extended, verified boolean, created_at)
    - `mentorship_sessions` table (id, mentor_id, mentee_id, idea_id nullable, status enum [requested, accepted, completed, cancelled], scheduled_at, duration_minutes, notes, razorpay_order_id, created_at)
    - RLS: mentors manage their profile, both parties read their sessions
    - _Requirements: Mentorship marketplace_

  - [x] 15.2 Create community tables
    - `discussions` table (id, idea_id nullable, author_id, title, title_ta, body, body_ta, category enum [general, feedback, collaboration, question], pinned boolean, created_at, updated_at)
    - `discussion_replies` table (id, discussion_id, author_id, body, body_ta, created_at)
    - `discussion_votes` table (id, discussion_id nullable, reply_id nullable, user_id, vote smallint check 1 or -1)
    - RLS: authenticated read/write, authors can edit/delete own
    - _Requirements: Community features_

  - [x] 15.3 Create execution tracking tables
    - `execution_plans` table (id, idea_id, owner_id, title, status enum [planning, in_progress, completed, paused], created_at, updated_at)
    - `execution_milestones` table (id, plan_id, title, description, due_date, status enum [pending, in_progress, completed], order_index, created_at)
    - RLS: owner can CRUD, collaborators can read
    - _Requirements: Execution tracking_

  - [x] 15.4 Enable pgvector extension and add embedding column
    - Enable `vector` extension in Supabase
    - Add `embedding vector(1536)` column to `ideas` table
    - Create HNSW index on embedding column for fast similarity search
    - Create Supabase Edge Function `generate-embedding` to call OpenAI embeddings API and store vector on idea create/update
    - _Requirements: Semantic search with pgvector_

  - [ ]* 15.5 Write property test for embedding consistency
    - **Property 4: Every active idea has a non-null embedding vector of dimension 1536**
    - **Validates: Requirements 15.4 (semantic search data integrity)**

- [x] 16. Checkpoint -- Verify Phase 2 schema
  - Run migrations, verify new tables and pgvector extension. Ask the user if questions arise.


- [x] 17. Semantic search and improved discovery
  - [x] 17.1 Create search API with pgvector
    - `app/api/search/route.ts` -- POST: accept query text, generate embedding via OpenAI, perform cosine similarity search on ideas.embedding, return ranked results
    - `lib/search/semantic-search.ts` -- utility to generate query embedding and execute vector similarity query
    - _Requirements: Semantic search_

  - [x] 17.2 Create search UI
    - `components/search/search-bar.tsx` -- search input with debounce, bilingual placeholder
    - `components/search/search-results.tsx` -- results list with relevance scores
    - `app/(public)/search/page.tsx` -- dedicated search page with combined text + semantic results
    - Integrate search bar into header component
    - _Requirements: Discovery, search UX_

  - [x] 17.3 Implement full-text search fallback
    - Create GIN index on ideas title and description columns using `to_tsvector`
    - `lib/search/text-search.ts` -- Supabase full-text search utility
    - Combine text search and semantic search results with score blending
    - _Requirements: Search robustness_

  - [ ]* 17.4 Write property test for search result relevance
    - **Property 5: Semantic search returns ideas whose embeddings have cosine similarity >= threshold to query embedding**
    - **Validates: Requirements 17.1 (search correctness)**

- [x] 18. Mentorship marketplace
  - [x] 18.1 Create mentor profile management
    - `app/(dashboard)/mentorship/profile/page.tsx` -- mentor profile setup/edit (expertise, rate, availability)
    - `components/mentorship/mentor-profile-form.tsx` -- form component
    - _Requirements: Mentorship profiles_

  - [x] 18.2 Create mentor discovery page
    - `app/(public)/mentors/page.tsx` -- browse mentors with filters (expertise, price range, availability)
    - `components/mentorship/mentor-card.tsx` -- mentor card with expertise tags, rate, rating
    - `components/mentorship/mentor-filters.tsx` -- filter controls
    - _Requirements: Mentor discovery_

  - [x] 18.3 Create mentorship session booking
    - `app/(public)/mentors/[id]/page.tsx` -- mentor detail page with booking form
    - `components/mentorship/booking-form.tsx` -- date/time picker, session topic, payment integration
    - `app/api/mentorship/book/route.ts` -- create session + Razorpay order
    - _Requirements: Mentorship booking, payments_

  - [x] 18.4 Create mentorship dashboard
    - `app/(dashboard)/mentorship/sessions/page.tsx` -- list upcoming/past sessions for both mentor and mentee
    - `components/mentorship/session-card.tsx` -- session details with status, actions (accept/cancel/complete)
    - `app/api/mentorship/update-status/route.ts` -- update session status
    - _Requirements: Session management_

  - [ ]* 18.5 Write unit tests for mentorship booking flow
    - Test session creation with valid/invalid data
    - Test status transitions (requested -> accepted -> completed)
    - _Requirements: Mentorship integrity_

- [x] 19. Community discussions
  - [x] 19.1 Create discussion list and detail pages
    - `app/(public)/community/page.tsx` -- discussion list with category tabs, sort by recent/popular
    - `app/(public)/community/[id]/page.tsx` -- discussion detail with replies thread
    - `components/community/discussion-card.tsx` -- discussion preview card
    - `components/community/reply-list.tsx` -- threaded replies
    - _Requirements: Community features_

  - [x] 19.2 Create discussion and reply forms
    - `components/community/discussion-form.tsx` -- create/edit discussion (bilingual title/body, category select)
    - `components/community/reply-form.tsx` -- reply input
    - `app/(dashboard)/community/new/page.tsx` -- create discussion page
    - Server actions for create/edit/delete discussions and replies
    - _Requirements: Community content creation_

  - [x] 19.3 Implement voting system
    - `components/community/vote-buttons.tsx` -- upvote/downvote with optimistic UI
    - Server action for upsert/delete vote
    - Display vote count on discussions and replies
    - _Requirements: Community engagement_

  - [ ]* 19.4 Write unit tests for voting logic
    - Test vote toggle (upvote -> remove -> downvote)
    - Test one vote per user per item
    - _Requirements: Vote integrity_


- [x] 20. Execution tracking
  - [x] 20.1 Create execution plan management
    - `app/(dashboard)/execution/page.tsx` -- list user's execution plans
    - `app/(dashboard)/execution/[id]/page.tsx` -- plan detail with milestones
    - `components/execution/plan-form.tsx` -- create/edit plan form
    - _Requirements: Execution tracking_

  - [x] 20.2 Create milestone management
    - `components/execution/milestone-list.tsx` -- sortable milestone list with drag-and-drop reorder
    - `components/execution/milestone-form.tsx` -- add/edit milestone (title, description, due date)
    - `components/execution/milestone-status.tsx` -- status toggle (pending -> in_progress -> completed)
    - Server actions for CRUD milestones and reorder
    - _Requirements: Milestone tracking_

  - [x] 20.3 Create execution progress visualization
    - `components/execution/progress-bar.tsx` -- overall plan progress based on completed milestones
    - `components/execution/timeline.tsx` -- visual timeline of milestones
    - _Requirements: Progress visualization_

  - [ ]* 20.4 Write unit tests for milestone ordering and progress calculation
    - Test progress percentage calculation
    - Test reorder logic
    - _Requirements: Execution tracking correctness_

- [x] 21. Checkpoint -- Phase 2 complete
  - Verify semantic search, mentorship booking + payment, community discussions + voting, execution tracking with milestones. Ask the user if questions arise.

---

### Phase 3: Premium -- Enterprise, Analytics, Partner Services, Advanced Trust

- [x] 22. Supabase schema -- Phase 3 tables
  - [x] 22.1 Create enterprise and partner tables
    - `enterprise_accounts` table (id, profile_id FK, company_name, company_size enum, industry, verified boolean, subscription_tier enum [basic, pro, enterprise], created_at)
    - `partner_services` table (id, partner_id FK profiles, service_type enum [legal, financial, marketing, technical], title, description, price, active boolean, created_at)
    - `partner_bookings` table (id, service_id, client_id, status enum [pending, confirmed, completed, cancelled], razorpay_order_id, created_at)
    - RLS: enterprise users manage their account, partners manage their services, clients read active services
    - _Requirements: Enterprise extensions, partner services_

  - [x] 22.2 Create analytics and trust engine tables
    - `idea_analytics` table (id, idea_id FK, views integer default 0, saves integer default 0, inquiries integer default 0, date date)
    - `trust_verifications` table (id, profile_id FK, verification_type enum [identity, business, financial], status enum [pending, verified, rejected], verified_at, verifier_notes)
    - `notifications` table (id, user_id FK, type enum [payment, review, mentorship, system, community], title, body, read boolean default false, link text, created_at)
    - RLS: users read their own analytics/notifications, admin manages verifications
    - _Requirements: Analytics, trust engine, notifications_

- [x] 23. Advanced trust and verification engine
  - [x] 23.1 Create trust score calculation Edge Function
    - `supabase/functions/calculate-trust-score/index.ts` -- Edge Function that computes trust score based on: profile completeness, verification status, review average, transaction count, account age
    - Trigger on profile update, new review, new transaction
    - Store computed score in `profiles.trust_score`
    - _Requirements: Advanced trust engine_

  - [x] 23.2 Create verification request UI
    - `app/(dashboard)/verification/page.tsx` -- request identity/business/financial verification
    - `components/trust/verification-form.tsx` -- upload documents for verification
    - `components/trust/trust-badge.tsx` -- display trust level badge on profiles
    - _Requirements: Trust verification_

  - [x] 23.3 Create admin verification management
    - `app/(dashboard)/admin/verifications/page.tsx` -- list pending verifications, approve/reject
    - `components/admin/verification-review.tsx` -- review submitted documents, update status
    - _Requirements: Admin verification workflow_

  - [ ]* 23.4 Write property test for trust score calculation
    - **Property 6: Trust score is always between 0 and 100, and monotonically increases with more positive signals**
    - **Validates: Requirements 23.1 (trust score correctness)**


- [x] 24. Analytics dashboard
  - [x] 24.1 Create analytics tracking Edge Function
    - `supabase/functions/track-analytics/index.ts` -- Edge Function to increment view/save/inquiry counts, called from client on idea view/save/inquiry events
    - _Requirements: Analytics tracking_

  - [x] 24.2 Create seller analytics dashboard
    - `app/(dashboard)/analytics/page.tsx` -- seller's idea performance overview
    - `components/analytics/stats-cards.tsx` -- total views, saves, inquiries, earnings cards
    - `components/analytics/views-chart.tsx` -- views over time chart (use recharts or similar lightweight lib)
    - `components/analytics/top-ideas.tsx` -- top performing ideas table
    - _Requirements: Seller analytics_

  - [ ]* 24.3 Write unit tests for analytics aggregation queries
    - Test daily/weekly/monthly aggregation
    - Test zero-data edge case
    - _Requirements: Analytics correctness_

- [x] 25. Partner services marketplace
  - [x] 25.1 Create partner service management
    - `app/(dashboard)/partner/services/page.tsx` -- partner's service listings
    - `app/(dashboard)/partner/services/new/page.tsx` -- create service
    - `components/partner/service-form.tsx` -- service creation form (type, title, description, price)
    - _Requirements: Partner services_

  - [x] 25.2 Create partner services browse page
    - `app/(public)/services/page.tsx` -- browse partner services with type filters
    - `components/partner/service-card.tsx` -- service card component
    - _Requirements: Partner discovery_

  - [x] 25.3 Create partner service booking flow
    - `app/(public)/services/[id]/page.tsx` -- service detail + booking
    - `components/partner/booking-form.tsx` -- booking form with Razorpay payment
    - `app/api/partner/book/route.ts` -- create booking + payment order
    - _Requirements: Partner booking, payments_

  - [ ]* 25.4 Write unit tests for partner booking flow
    - Test booking creation and payment integration
    - _Requirements: Partner service integrity_

- [x] 26. Notifications system
  - [x] 26.1 Create notification infrastructure
    - `lib/notifications/create-notification.ts` -- utility to insert notification records
    - Integrate notification creation into: payment completion, new review, mentorship status change, verification update
    - _Requirements: Notifications_

  - [x] 26.2 Create notification UI
    - `components/notifications/notification-bell.tsx` -- header bell icon with unread count badge
    - `components/notifications/notification-dropdown.tsx` -- dropdown list of recent notifications
    - `app/(dashboard)/notifications/page.tsx` -- full notifications page with mark-as-read
    - Use Supabase Realtime subscription for live notification updates
    - _Requirements: Real-time notifications_

  - [ ]* 26.3 Write unit tests for notification creation
    - Test notification created on payment completion
    - Test unread count calculation
    - _Requirements: Notification correctness_

- [x] 27. Enterprise features
  - [x] 27.1 Create enterprise account management
    - `app/(dashboard)/enterprise/page.tsx` -- enterprise dashboard
    - `components/enterprise/account-form.tsx` -- company details form
    - `components/enterprise/subscription-tier.tsx` -- display/upgrade subscription tier
    - _Requirements: Enterprise extensions_

  - [x] 27.2 Create enterprise idea bulk operations
    - `components/enterprise/bulk-upload.tsx` -- CSV upload for bulk idea creation
    - `app/api/enterprise/bulk-upload/route.ts` -- parse CSV, validate, batch insert ideas
    - _Requirements: Enterprise bulk operations_

  - [ ]* 27.3 Write unit tests for CSV parsing and validation
    - Test valid CSV parsing
    - Test malformed CSV error handling
    - _Requirements: Bulk upload integrity_

- [x] 28. Final checkpoint -- Phase 3 complete
  - Verify trust engine scoring, analytics dashboard, partner services booking, notifications (real-time), enterprise bulk upload. Full bilingual check across all new features. Test Docker production build works cleanly. Ask the user if questions arise.

---

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation at each phase boundary
- Property tests validate universal correctness properties from the design
- No file should exceed 200 lines -- split components as needed
- All UI components use shadcn/ui + Tailwind CSS for consistent minimalistic design
- Bilingual (Tamil/English) support must be wired into every user-facing component
- Supabase RLS policies are the primary authorization mechanism -- no custom middleware auth checks for data access
- Docker Compose is the recommended way to run the full local dev stack (Next.js + Supabase)
- Production Docker image uses multi-stage build for minimal image size
