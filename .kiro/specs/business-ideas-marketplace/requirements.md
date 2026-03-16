# Business Ideas Marketplace — Requirements

## Requirement 1

**User Story:** As a visitor, I want to browse and discover business ideas on the marketplace, so that I can find ideas that match my interests and investment capacity.

### Acceptance Criteria

1. WHEN a visitor lands on the homepage THEN the system SHALL display featured ideas with title, classification (Business/Entrepreneur/Startup), preview snippet, and pricing tier
2. WHEN a visitor searches for ideas THEN the system SHALL return relevant results using full-text search and pgvector semantic search
3. WHEN a visitor filters ideas by classification, category, price range, or language THEN the system SHALL display only matching results
4. WHEN a visitor views an idea listing THEN the system SHALL show a public preview without revealing the full idea content
5. WHEN search results are displayed THEN the system SHALL support pagination and sort by relevance, date, or popularity

## Requirement 2

**User Story:** As a user, I want to register and authenticate securely, so that I can access the marketplace features.

### Acceptance Criteria

1. WHEN a user registers with email/password THEN the system SHALL create an account and send a verification email
2. WHEN a user registers with Google OAuth THEN the system SHALL create or link the account via Supabase Auth
3. WHEN a user registers with phone OTP THEN the system SHALL verify the phone number via MSG91/Twilio and create the account
4. WHEN a user logs in with valid credentials THEN the system SHALL issue a session token and redirect to the dashboard
5. WHEN a user logs in with invalid credentials THEN the system SHALL display an appropriate error message without revealing which field is incorrect
6. WHEN a user requests a password reset THEN the system SHALL send a reset link to the registered email

## Requirement 3

**User Story:** As an idea seller, I want to list my business ideas on the marketplace, so that I can monetize my ideas by selling them to interested buyers.

### Acceptance Criteria

1. WHEN a seller creates a new idea listing THEN the system SHALL require title, classification (Business/Entrepreneur/Startup), full description, pricing tier, and category
2. WHEN a seller uploads supporting documents (PDF, images) THEN the system SHALL store them in Supabase Storage with signed URLs accessible only to purchasers
3. WHEN a seller submits an idea THEN the system SHALL set the status to "pending_review" and notify the admin
4. WHEN a seller edits a published idea THEN the system SHALL create a new revision and set it to "pending_review"
5. WHEN a seller sets a price THEN the system SHALL enforce pricing within the tier limits (Student/Builder/HNI-Operator)
6. WHEN a seller provides content in Tamil or English THEN the system SHALL store and display it in the selected language

## Requirement 4

**User Story:** As an admin, I want to review and moderate idea submissions, so that I can ensure quality and compliance before ideas are published.

### Acceptance Criteria

1. WHEN an admin reviews a pending idea THEN the system SHALL allow approve, reject, or request-changes actions
2. WHEN an admin approves an idea THEN the system SHALL set the status to "published" and make it visible on the marketplace
3. WHEN an admin rejects an idea THEN the system SHALL notify the seller with a reason and set status to "rejected"
4. WHEN an admin requests changes THEN the system SHALL notify the seller and set status to "changes_requested"
5. WHEN an admin views the dashboard THEN the system SHALL display pending submissions, reported content, and platform analytics

## Requirement 5

**User Story:** As a buyer, I want to purchase business ideas securely, so that I can access the full idea content after payment.

### Acceptance Criteria

1. WHEN a buyer initiates a purchase THEN the system SHALL create a Razorpay order with the correct amount and currency (INR)
2. WHEN Razorpay sends a payment success webhook THEN the system SHALL verify the signature, record the transaction, and grant the buyer access to the full idea
3. WHEN Razorpay sends a payment failure webhook THEN the system SHALL update the transaction status and notify the buyer
4. WHEN a buyer has purchased an idea THEN the system SHALL allow access to the full content and any attached documents via signed URLs
5. WHEN a purchase is completed THEN the system SHALL credit the seller's balance after deducting the platform commission
6. WHEN a buyer views their purchase history THEN the system SHALL display all purchased ideas with transaction details

## Requirement 6

**User Story:** As a user, I want real-time notifications and updates, so that I can stay informed about activity relevant to me.

### Acceptance Criteria

1. WHEN an idea the user is watching changes status THEN the system SHALL send a real-time notification via Supabase Realtime
2. WHEN a seller receives a new purchase THEN the system SHALL notify the seller in real-time
3. WHEN a user receives a notification THEN the system SHALL display it in the notification center and optionally send an email/SMS
4. WHEN a user marks a notification as read THEN the system SHALL update the read status immediately

## Requirement 7

**User Story:** As a user, I want to manage my profile and preferences, so that I can personalize my marketplace experience.

### Acceptance Criteria

1. WHEN a user updates their profile (name, bio, avatar) THEN the system SHALL persist the changes and reflect them across the platform
2. WHEN a user sets their preferred language (Tamil/English) THEN the system SHALL display all UI and content in the selected language
3. WHEN a user views their dashboard THEN the system SHALL show their listed ideas, purchases, earnings, and notifications
4. WHEN a seller requests a payout THEN the system SHALL process the withdrawal to their linked bank account

## Requirement 8

**User Story:** As a platform operator, I want robust authorization and data security, so that users can only access data they are permitted to see.

### Acceptance Criteria

1. WHEN any database query is executed THEN the system SHALL enforce Row Level Security (RLS) policies based on the user's role and ownership
2. WHEN an unauthenticated user attempts to access protected resources THEN the system SHALL return a 401 error
3. WHEN a user attempts to access another user's private data THEN the system SHALL deny access via RLS policies
4. WHEN file access is requested THEN the system SHALL generate time-limited signed URLs only for authorized users
5. WHEN API requests are made to Edge Functions THEN the system SHALL validate the JWT token and enforce role-based access

## Requirement 9

**User Story:** As a developer, I want a clean, modular codebase with clear separation of concerns, so that the application is maintainable and scalable.

### Acceptance Criteria

1. WHEN code is organized THEN the system SHALL follow a modular folder structure with barrel exports and no file exceeding 200 lines
2. WHEN frontend components are built THEN the system SHALL use Next.js App Router with Tailwind CSS and shadcn/ui components
3. WHEN state management is needed THEN the system SHALL use Zustand stores with clear separation per domain
4. WHEN backend logic is needed THEN the system SHALL use Supabase Edge Functions written in Deno/TypeScript
5. WHEN the UI is rendered THEN the system SHALL follow a minimalistic design: clean, content-first, muted colors, typography-driven, flat components

## Requirement 10

**User Story:** As a user, I want the platform to support bilingual content in Tamil and English, so that I can use the platform in my preferred language.

### Acceptance Criteria

1. WHEN a user selects Tamil as their language THEN the system SHALL display all UI labels, navigation, and system messages in Tamil
2. WHEN a user selects English as their language THEN the system SHALL display all UI labels, navigation, and system messages in English
3. WHEN idea content is available in both languages THEN the system SHALL display the version matching the user's preference
4. WHEN idea content is available in only one language THEN the system SHALL display the available version with a language indicator
