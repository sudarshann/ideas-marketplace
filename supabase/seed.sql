-- =============================================================================
-- Ideas Marketplace — Global Seed Data
-- =============================================================================
-- Run via: supabase db reset (uses config.toml sql_paths = ["./seed.sql"])
-- All passwords: password123
-- =============================================================================

-- ============================================================
-- 1. Auth Users (triggers handle_new_user → auto-creates profiles)
-- ============================================================
INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
VALUES
  ('a1111111-1111-1111-1111-111111111111', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'seller1@example.com',   crypt('password123', gen_salt('bf')), NOW(), '{"full_name":"Priya Sharma"}'::jsonb,       NOW(), NOW(), '', '', '', ''),
  ('a2222222-2222-2222-2222-222222222222', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'seller2@example.com',   crypt('password123', gen_salt('bf')), NOW(), '{"full_name":"Rajesh Kumar"}'::jsonb,       NOW(), NOW(), '', '', '', ''),
  ('a3333333-3333-3333-3333-333333333333', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'buyer1@example.com',    crypt('password123', gen_salt('bf')), NOW(), '{"full_name":"Anitha Devi"}'::jsonb,        NOW(), NOW(), '', '', '', ''),
  ('a4444444-4444-4444-4444-444444444444', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'buyer2@example.com',    crypt('password123', gen_salt('bf')), NOW(), '{"full_name":"Karthik Rajan"}'::jsonb,      NOW(), NOW(), '', '', '', ''),
  ('a5555555-5555-5555-5555-555555555555', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'admin@example.com',     crypt('password123', gen_salt('bf')), NOW(), '{"full_name":"Admin User"}'::jsonb,         NOW(), NOW(), '', '', '', ''),
  ('a6666666-6666-6666-6666-666666666666', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'mentor1@example.com',   crypt('password123', gen_salt('bf')), NOW(), '{"full_name":"Deepa Venkatesh"}'::jsonb,    NOW(), NOW(), '', '', '', ''),
  ('a7777777-7777-7777-7777-777777777777', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'vikram.mentor@example.com', crypt('password123', gen_salt('bf')), NOW(), '{"full_name":"Vikram Sundaram"}'::jsonb, NOW(), NOW(), '', '', '', ''),
  ('a8888888-8888-8888-8888-888888888888', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'meera.mentor@example.com',  crypt('password123', gen_salt('bf')), NOW(), '{"full_name":"Meera Krishnan"}'::jsonb,  NOW(), NOW(), '', '', '', ''),
  ('a9999999-9999-9999-9999-999999999999', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'arjun.mentor@example.com',  crypt('password123', gen_salt('bf')), NOW(), '{"full_name":"Arjun Patel"}'::jsonb,     NOW(), NOW(), '', '', '', '')
ON CONFLICT (id) DO NOTHING;

-- Required for Supabase auth
INSERT INTO auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
SELECT id, id, id, json_build_object('sub', id, 'email', email)::jsonb, 'email', NOW(), NOW(), NOW()
FROM auth.users
WHERE id IN (
  'a1111111-1111-1111-1111-111111111111', 'a2222222-2222-2222-2222-222222222222',
  'a3333333-3333-3333-3333-333333333333', 'a4444444-4444-4444-4444-444444444444',
  'a5555555-5555-5555-5555-555555555555', 'a6666666-6666-6666-6666-666666666666',
  'a7777777-7777-7777-7777-777777777777', 'a8888888-8888-8888-8888-888888888888',
  'a9999999-9999-9999-9999-999999999999'
)
ON CONFLICT (provider_id, provider) DO NOTHING;


-- ============================================================
-- 2. Profiles (update auto-created profiles with full data)
-- ============================================================
UPDATE public.profiles SET full_name = 'Priya Sharma',      bio = 'Serial entrepreneur with 10+ years in food tech and retail.',                                          role = 'seller', preferred_language = 'en', location = 'Chennai',    trust_score = 85  WHERE id = 'a1111111-1111-1111-1111-111111111111';
UPDATE public.profiles SET full_name = 'Rajesh Kumar',       bio = 'Tech startup founder specializing in EdTech and SaaS solutions.',                                      role = 'seller', preferred_language = 'ta', location = 'Coimbatore', trust_score = 72  WHERE id = 'a2222222-2222-2222-2222-222222222222';
UPDATE public.profiles SET full_name = 'Anitha Devi',        bio = 'Aspiring entrepreneur looking for the next big idea.',                                                 role = 'user',   preferred_language = 'ta', location = 'Madurai',    trust_score = 45  WHERE id = 'a3333333-3333-3333-3333-333333333333';
UPDATE public.profiles SET full_name = 'Karthik Rajan',      bio = 'Angel investor interested in early-stage startups.',                                                   role = 'buyer',  preferred_language = 'en', location = 'Bangalore',  trust_score = 60  WHERE id = 'a4444444-4444-4444-4444-444444444444';
UPDATE public.profiles SET full_name = 'Admin User',         bio = 'Platform administrator.',                                                                              role = 'admin',  preferred_language = 'en', location = 'Chennai',    trust_score = 100 WHERE id = 'a5555555-5555-5555-5555-555555555555';
UPDATE public.profiles SET full_name = 'Deepa Venkatesh',    bio = 'Business strategy consultant with MBA from IIM. 15 years of experience in operations and scaling businesses.', role = 'mentor', preferred_language = 'en', location = 'Mumbai',     trust_score = 90  WHERE id = 'a6666666-6666-6666-6666-666666666666';
UPDATE public.profiles SET full_name = 'Vikram Sundaram',    bio = 'Fintech expert and former VP at HDFC Bank. Specializes in digital payments and lending platforms.',    role = 'mentor', preferred_language = 'en', location = 'Chennai',    trust_score = 88  WHERE id = 'a7777777-7777-7777-7777-777777777777';
UPDATE public.profiles SET full_name = 'Meera Krishnan',     bio = 'Marketing strategist who has scaled 20+ D2C brands. Expert in growth hacking and brand building.',     role = 'mentor', preferred_language = 'ta', location = 'Coimbatore', trust_score = 82  WHERE id = 'a8888888-8888-8888-8888-888888888888';
UPDATE public.profiles SET full_name = 'Arjun Patel',        bio = 'Full-stack developer turned CTO. Built and exited two SaaS startups. Mentors on tech architecture and product development.', role = 'mentor', preferred_language = 'en', location = 'Bangalore',  trust_score = 78  WHERE id = 'a9999999-9999-9999-9999-999999999999';


-- ============================================================
-- 3. Ideas
-- ============================================================
INSERT INTO public.ideas (id, seller_id, title, classification, category, snippet, full_content, language, pricing_tier, price_paise, status)
VALUES
  ('d1111111-1111-1111-1111-111111111111', 'a1111111-1111-1111-1111-111111111111', 'Cloud Kitchen Franchise Model',       'business',      'Food & Beverage', 'A scalable cloud kitchen model targeting tier-2 cities in Tamil Nadu.', 'Complete business plan including market analysis, cost breakdown, supplier network strategy, and projected ROI for cloud kitchens in cities like Salem, Trichy, and Erode. Includes franchise agreement templates and operational SOPs.', 'en', 'builder',      49900,  'published'),
  ('d2222222-2222-2222-2222-222222222222', 'a1111111-1111-1111-1111-111111111111', 'Organic Farm-to-Table Delivery',      'startup',       'Agriculture',     'Direct organic produce delivery connecting farmers to urban consumers.', 'Comprehensive plan for building a farm-to-table delivery platform. Covers cold chain logistics, farmer onboarding, subscription models, and quality assurance processes. Includes tech stack recommendations and go-to-market strategy for Chennai and Coimbatore.', 'en', 'hni_operator', 149900, 'published'),
  ('d3333333-3333-3333-3333-333333333333', 'a2222222-2222-2222-2222-222222222222', 'AI Tutoring Platform for Rural Schools','startup',      'Education',       'AI-powered tutoring platform designed for students in rural Tamil Nadu.', 'Detailed plan for an AI tutoring platform that works offline-first with periodic sync. Covers curriculum alignment with Tamil Nadu state board, gamification strategies, teacher dashboard, and partnership model with government schools. Revenue model through CSR funding and freemium subscriptions.', 'en', 'student',      9900,   'published'),
  ('d4444444-4444-4444-4444-444444444444', 'a2222222-2222-2222-2222-222222222222', 'Telemedicine for Elderly Care',       'business',      'Healthcare',      'Telemedicine platform focused on elderly patients in semi-urban areas.', 'Business plan for a telemedicine platform with voice-first interface for elderly users. Includes integration with local pharmacies, health record management, and family notification system. Covers regulatory compliance, doctor onboarding, and insurance partnerships.', 'en', 'builder',      79900,  'published'),
  ('d5555555-5555-5555-5555-555555555555', 'a1111111-1111-1111-1111-111111111111', 'Handloom E-Commerce Marketplace',     'entrepreneur',  'E-Commerce',      'Online marketplace for traditional Tamil Nadu handloom products.', 'Complete plan for a handloom e-commerce platform featuring artisan stories, GI tag verification, and live weaving sessions. Covers logistics for fragile textiles, return policy design, and social media marketing strategy targeting NRI customers.', 'en', 'builder',      39900,  'published'),
  ('d6666666-6666-6666-6666-666666666666', 'a2222222-2222-2222-2222-222222222222', 'Smart Parking Solution',              'startup',       'Technology',      'IoT-based smart parking system for congested city centers.', 'Technical and business plan for IoT smart parking. Covers sensor hardware specs, mobile app features, dynamic pricing algorithm, and municipal partnership model. Includes pilot program design for Chennai and Coimbatore with projected 18-month breakeven.', 'en', 'hni_operator', 199900, 'published'),
  ('d7777777-7777-7777-7777-777777777777', 'a1111111-1111-1111-1111-111111111111', 'Micro-Finance App for Women SHGs',    'business',      'Finance',         'Digital micro-finance platform for women self-help groups in rural areas.', 'Business plan for a micro-finance app targeting women SHGs. Features include group lending management, savings tracking, financial literacy modules in Tamil, and integration with government subsidy schemes. Revenue through processing fees and premium features.', 'en', 'student',      19900,  'pending_review'),
  ('d8888888-8888-8888-8888-888888888888', 'a2222222-2222-2222-2222-222222222222', 'Modular Affordable Housing',          'entrepreneur',  'Real Estate',     'Prefabricated modular housing for affordable urban living.', 'Comprehensive plan for modular housing using prefab technology. Covers material sourcing, factory setup, assembly process, and pricing strategy. Targets first-time homebuyers in tier-2 cities with units starting at 8 lakhs. Includes regulatory approvals roadmap.', 'en', 'hni_operator', 249900, 'draft')
ON CONFLICT (id) DO NOTHING;


-- ============================================================
-- 4. Mentor Profiles
-- ============================================================
INSERT INTO public.mentor_profiles (id, profile_id, expertise, hourly_rate, availability, bio_extended, verified)
VALUES
  (
    'b1111111-1111-1111-1111-111111111111',
    'a6666666-6666-6666-6666-666666666666',
    '["Business Strategy", "Operations Management", "Scaling Startups", "Financial Planning"]'::jsonb,
    250000,
    '{"monday": ["10:00-12:00", "14:00-17:00"], "wednesday": ["10:00-12:00", "14:00-17:00"], "friday": ["10:00-13:00"]}'::jsonb,
    'Deepa has helped over 50 startups scale from seed to Series A. Her expertise spans business strategy, operations optimization, and financial modeling. She holds an MBA from IIM Ahmedabad and has worked with McKinsey before starting her own consulting practice.',
    true
  ),
  (
    'b2222222-2222-2222-2222-222222222222',
    'a7777777-7777-7777-7777-777777777777',
    '["Fintech", "Digital Payments", "Lending Platforms", "Regulatory Compliance"]'::jsonb,
    300000,
    '{"tuesday": ["09:00-12:00"], "thursday": ["09:00-12:00", "15:00-18:00"], "saturday": ["10:00-13:00"]}'::jsonb,
    'Vikram spent 18 years in banking and fintech, including leadership roles at HDFC Bank and Paytm. He now mentors founders building financial products, helping them navigate RBI regulations, payment gateway integrations, and lending infrastructure.',
    true
  ),
  (
    'b3333333-3333-3333-3333-333333333333',
    'a8888888-8888-8888-8888-888888888888',
    '["D2C Marketing", "Growth Hacking", "Brand Building", "Social Media Strategy"]'::jsonb,
    200000,
    '{"monday": ["11:00-14:00"], "tuesday": ["11:00-14:00"], "thursday": ["11:00-14:00"], "friday": ["11:00-14:00"]}'::jsonb,
    'Meera has scaled 20+ direct-to-consumer brands across beauty, fashion, and food categories. She specializes in zero-to-one marketing strategies, influencer partnerships, and building brand communities. Previously led marketing at Nykaa and FabIndia.',
    true
  ),
  (
    'b4444444-4444-4444-4444-444444444444',
    'a9999999-9999-9999-9999-999999999999',
    '["Tech Architecture", "SaaS Development", "Product Management", "Cloud Infrastructure"]'::jsonb,
    350000,
    '{"wednesday": ["14:00-18:00"], "friday": ["14:00-18:00"], "saturday": ["09:00-13:00"]}'::jsonb,
    'Arjun is a full-stack developer turned CTO who has built and exited two SaaS startups. He mentors on technical architecture decisions, MVP development, cloud infrastructure, and building engineering teams. Expert in React, Node.js, and AWS.',
    false
  )
ON CONFLICT DO NOTHING;


-- ============================================================
-- 5. Mentorship Sessions
-- ============================================================
INSERT INTO public.mentorship_sessions (id, mentor_id, mentee_id, idea_id, status, scheduled_at, duration_minutes, notes)
VALUES
  ('c1111111-1111-1111-1111-111111111111', 'a6666666-6666-6666-6666-666666666666', 'a4444444-4444-4444-4444-444444444444', 'd1111111-1111-1111-1111-111111111111', 'completed',  NOW() - INTERVAL '10 days', 60,  'Discussed franchise scaling strategy and unit economics for cloud kitchen model.'),
  ('c2222222-2222-2222-2222-222222222222', 'a7777777-7777-7777-7777-777777777777', 'a3333333-3333-3333-3333-333333333333', 'd5555555-5555-5555-5555-555555555555', 'completed',  NOW() - INTERVAL '5 days',  90,  'Reviewed payment integration options for handloom marketplace. Recommended Razorpay for UPI support.'),
  ('c3333333-3333-3333-3333-333333333333', 'a8888888-8888-8888-8888-888888888888', 'a4444444-4444-4444-4444-444444444444', 'd2222222-2222-2222-2222-222222222222', 'accepted',   NOW() + INTERVAL '3 days',  60,  'Will discuss D2C marketing strategy for organic farm delivery brand.'),
  ('c4444444-4444-4444-4444-444444444444', 'a9999999-9999-9999-9999-999999999999', 'a3333333-3333-3333-3333-333333333333', 'd3333333-3333-3333-3333-333333333333', 'requested',  NULL,                       60,  'Need guidance on tech stack selection for AI tutoring platform.'),
  ('c5555555-5555-5555-5555-555555555555', 'a6666666-6666-6666-6666-666666666666', 'a3333333-3333-3333-3333-333333333333', 'd4444444-4444-4444-4444-444444444444', 'completed',  NOW() - INTERVAL '15 days', 120, 'Deep dive into telemedicine business model, regulatory requirements, and go-to-market strategy.'),
  ('c6666666-6666-6666-6666-666666666666', 'a7777777-7777-7777-7777-777777777777', 'a4444444-4444-4444-4444-444444444444', 'd6666666-6666-6666-6666-666666666666', 'cancelled',  NULL,                       60,  'Mentee rescheduled due to conflict.')
ON CONFLICT (id) DO NOTHING;


-- ============================================================
-- 6. Discussions
-- ============================================================
INSERT INTO public.discussions (id, idea_id, author_id, title, title_ta, body, body_ta, category, pinned, created_at)
VALUES
  (
    'e1111111-1111-1111-1111-111111111111',
    'd1111111-1111-1111-1111-111111111111',
    'a4444444-4444-4444-4444-444444444444',
    'What is the ideal city to launch a cloud kitchen?',
    'கிளவுட் கிச்சனை தொடங்க சிறந்த நகரம் எது?',
    'I am evaluating Tier 2 cities like Coimbatore and Madurai for launching a cloud kitchen franchise. The rental costs are significantly lower, but I am concerned about delivery infrastructure and customer adoption. Has anyone explored this model outside metro cities? What were the key challenges?',
    'கோயம்புத்தூர் மற்றும் மதுரை போன்ற இரண்டாம் நிலை நகரங்களில் கிளவுட் கிச்சன் ஃபிரான்சைஸ் தொடங்குவதை மதிப்பீடு செய்கிறேன். வாடகை செலவுகள் கணிசமாக குறைவு, ஆனால் டெலிவரி உள்கட்டமைப்பு மற்றும் வாடிக்கையாளர் ஏற்றுக்கொள்ளல் குறித்து கவலைப்படுகிறேன்.',
    'question', false, NOW() - INTERVAL '20 days'
  ),
  (
    'e2222222-2222-2222-2222-222222222222',
    'd3333333-3333-3333-3333-333333333333',
    'a3333333-3333-3333-3333-333333333333',
    'AI Tutoring: Which LLM provider for regional languages?',
    'AI கற்பித்தல்: பிராந்திய மொழிகளுக்கு எந்த LLM வழங்குநர்?',
    'Building an AI tutoring platform for rural Tamil Nadu schools. The biggest challenge is finding an LLM that handles Tamil well. GPT-4 is decent but expensive at scale. Has anyone tried open-source models like Llama or Mistral for Tamil language support? Looking for cost-effective solutions that can run on modest hardware.',
    'தமிழ்நாடு கிராமப்புற பள்ளிகளுக்கான AI கற்பித்தல் தளத்தை உருவாக்குகிறேன். மிகப்பெரிய சவால் தமிழை நன்கு கையாளும் LLM-ஐ கண்டுபிடிப்பது.',
    'question', true, NOW() - INTERVAL '18 days'
  ),
  (
    'e3333333-3333-3333-3333-333333333333',
    'd2222222-2222-2222-2222-222222222222',
    'a1111111-1111-1111-1111-111111111111',
    'Looking for collaboration on organic supply chain',
    'இயற்கை விநியோகச் சங்கிலியில் ஒத்துழைப்பு தேடுகிறேன்',
    'I have built relationships with 50+ organic farmers in the Nilgiris region. Looking for a tech partner who can help build the logistics and last-mile delivery platform. Revenue sharing model preferred. The farm-to-table concept has strong demand in Chennai and Bangalore.',
    'நீலகிரி பகுதியில் 50+ இயற்கை விவசாயிகளுடன் உறவுகளை உருவாக்கியுள்ளேன். தளவாடங்கள் மற்றும் கடைசி மைல் டெலிவரி தளத்தை உருவாக்க உதவக்கூடிய தொழில்நுட்ப கூட்டாளரைத் தேடுகிறேன்.',
    'collaboration', false, NOW() - INTERVAL '15 days'
  ),
  (
    'e4444444-4444-4444-4444-444444444444',
    NULL,
    'a6666666-6666-6666-6666-666666666666',
    'Tips for first-time entrepreneurs in India',
    'இந்தியாவில் முதல் முறை தொழில்முனைவோருக்கான குறிப்புகள்',
    'After mentoring 50+ startups, here are my top lessons for first-time founders in India: 1) Start with a problem you personally understand. 2) Validate with 100 potential customers before writing code. 3) Keep your burn rate under 2 lakhs/month initially. 4) Build in public and leverage the Indian startup community. 5) Do not ignore compliance — GST, MSME registration, and trademark filing should happen in month one.',
    '50+ ஸ்டார்ட்அப்களுக்கு வழிகாட்டிய பிறகு, இந்தியாவில் முதல் முறை நிறுவனர்களுக்கான எனது முக்கிய பாடங்கள் இங்கே.',
    'general', true, NOW() - INTERVAL '12 days'
  ),
  (
    'e5555555-5555-5555-5555-555555555555',
    'd5555555-5555-5555-5555-555555555555',
    'a2222222-2222-2222-2222-222222222222',
    'Handloom marketplace: Payment gateway challenges',
    'கைத்தறி சந்தை: பேமெண்ட் கேட்வே சவால்கள்',
    'Integrating Razorpay for the handloom marketplace but facing issues with split payments to multiple weavers. The settlement cycle is also a concern since weavers need faster payouts. Anyone dealt with multi-party payment flows in India? Also exploring UPI autopay for subscription boxes.',
    'கைத்தறி சந்தைக்கு Razorpay-ஐ ஒருங்கிணைக்கிறேன், ஆனால் பல நெசவாளர்களுக்கு பிரிக்கப்பட்ட கொடுப்பனவுகளில் சிக்கல்கள் உள்ளன.',
    'feedback', false, NOW() - INTERVAL '8 days'
  ),
  (
    'e6666666-6666-6666-6666-666666666666',
    'd4444444-4444-4444-4444-444444444444',
    'a4444444-4444-4444-4444-444444444444',
    'Telemedicine regulatory requirements in Tamil Nadu',
    'தமிழ்நாட்டில் டெலிமெடிசின் ஒழுங்குமுறை தேவைகள்',
    'Researching the regulatory landscape for launching a telemedicine platform focused on elderly care in Tamil Nadu. Key questions: 1) Do we need a separate license for each state? 2) What are the data storage requirements under the Telemedicine Practice Guidelines 2020? 3) Can AYUSH practitioners be onboarded? Would appreciate insights from anyone in healthtech.',
    'தமிழ்நாட்டில் முதியோர் பராமரிப்பில் கவனம் செலுத்தும் டெலிமெடிசின் தளத்தை தொடங்குவதற்கான ஒழுங்குமுறை நிலப்பரப்பை ஆராய்கிறேன்.',
    'question', false, NOW() - INTERVAL '5 days'
  )
ON CONFLICT (id) DO NOTHING;


-- ============================================================
-- 7. Discussion Replies
-- ============================================================
INSERT INTO public.discussion_replies (id, discussion_id, author_id, body, body_ta, created_at)
VALUES
  -- Replies to: Cloud kitchen city discussion
  ('f1111111-1111-1111-1111-111111111111', 'e1111111-1111-1111-1111-111111111111', 'a1111111-1111-1111-1111-111111111111',
   'Great question! I explored Coimbatore for my cloud kitchen and found that Swiggy and Zomato have decent coverage there. The key challenge was finding reliable delivery partners for areas outside the city center. I would recommend starting with a 5km radius in the IT corridor area.',
   'நல்ல கேள்வி! கோயம்புத்தூரில் எனது கிளவுட் கிச்சனுக்காக ஆராய்ந்தேன், ஸ்விக்கி மற்றும் ஜொமேட்டோ அங்கு நல்ல கவரேஜ் கொண்டுள்ளன. IT காரிடார் பகுதியில் 5 கி.மீ. சுற்றளவில் தொடங்க பரிந்துரைக்கிறேன்.',
   NOW() - INTERVAL '19 days'),
  ('f2222222-2222-2222-2222-222222222222', 'e1111111-1111-1111-1111-111111111111', 'a6666666-6666-6666-6666-666666666666',
   'From a strategy perspective, Tier 2 cities are actually ideal for cloud kitchens because of lower competition. Focus on local cuisine rather than trying to replicate metro-style menus. Biryani and meals boxes have the highest repeat order rates in South Indian Tier 2 cities.',
   'மூலோபாய கண்ணோட்டத்தில், இரண்டாம் நிலை நகரங்கள் குறைந்த போட்டியின் காரணமாக கிளவுட் கிச்சன்களுக்கு உண்மையில் சிறந்தவை. உள்ளூர் உணவு வகைகளில் கவனம் செலுத்துங்கள்.',
   NOW() - INTERVAL '18 days'),

  -- Replies to: AI Tutoring LLM discussion
  ('f3333333-3333-3333-3333-333333333333', 'e2222222-2222-2222-2222-222222222222', 'a9999999-9999-9999-9999-999999999999',
   'I have tested several LLMs for Tamil. Google Gemini actually has the best Tamil support out of the box. For open-source, IndicBERT and AI4Bharat models are worth exploring. You could fine-tune Llama 3 on Tamil educational content for a good balance of cost and quality.',
   'தமிழுக்கு பல LLM-களை சோதித்தேன். Google Gemini உண்மையில் சிறந்த தமிழ் ஆதரவைக் கொண்டுள்ளது. IndicBERT மற்றும் AI4Bharat மாடல்கள் ஆராய்வதற்கு மதிப்புள்ளவை.',
   NOW() - INTERVAL '17 days'),
  ('f4444444-4444-4444-4444-444444444444', 'e2222222-2222-2222-2222-222222222222', 'a2222222-2222-2222-2222-222222222222',
   'Thanks for the suggestions! I am currently prototyping with Gemini API and it handles Tamil reasonably well. The cost is about 1/10th of GPT-4. My concern is latency for real-time tutoring sessions. Has anyone benchmarked response times for these models?',
   'பரிந்துரைகளுக்கு நன்றி! தற்போது Gemini API-யுடன் முன்மாதிரி செய்கிறேன், தமிழை நன்றாக கையாளுகிறது. செலவு GPT-4-ன் 1/10 பகுதி. நிகழ்நேர கற்பித்தல் அமர்வுகளுக்கான தாமதம் குறித்து கவலை.',
   NOW() - INTERVAL '16 days'),

  -- Replies to: Organic supply chain collaboration
  ('f5555555-5555-5555-5555-555555555555', 'e3333333-3333-3333-3333-333333333333', 'a4444444-4444-4444-4444-444444444444',
   'I am interested in investing in this. The organic food delivery market in Chennai is growing at 40% YoY. Would love to discuss the unit economics and your farmer onboarding process. Can we schedule a call?',
   'இதில் முதலீடு செய்ய ஆர்வமாக உள்ளேன். சென்னையில் இயற்கை உணவு விநியோக சந்தை ஆண்டுக்கு 40% வளர்ச்சி அடைகிறது. யூனிட் எகனாமிக்ஸ் பற்றி விவாதிக்க விரும்புகிறேன்.',
   NOW() - INTERVAL '14 days'),
  ('f6666666-6666-6666-6666-666666666666', 'e3333333-3333-3333-3333-333333333333', 'a3333333-3333-3333-3333-333333333333',
   'I have experience building logistics platforms. The Nilgiris to Chennai cold chain is tricky but doable with existing reefer truck networks. Happy to collaborate on the tech side. DM me!',
   'தளவாட தளங்களை உருவாக்கிய அனுபவம் உள்ளது. நீலகிரியிலிருந்து சென்னைக்கான குளிர் சங்கிலி சவாலானது ஆனால் சாத்தியமானது. தொழில்நுட்ப பக்கத்தில் ஒத்துழைக்க மகிழ்ச்சி!',
   NOW() - INTERVAL '13 days'),

  -- Replies to: Tips for entrepreneurs
  ('f7777777-7777-7777-7777-777777777777', 'e4444444-4444-4444-4444-444444444444', 'a3333333-3333-3333-3333-333333333333',
   'Point 2 is so important! I spent 6 months building a product nobody wanted. Now I always do customer discovery first. The Lean Startup methodology really works in the Indian context too.',
   'புள்ளி 2 மிகவும் முக்கியம்! யாரும் விரும்பாத ஒரு தயாரிப்பை உருவாக்க 6 மாதங்கள் செலவிட்டேன். இப்போது எப்போதும் முதலில் வாடிக்கையாளர் கண்டுபிடிப்பு செய்கிறேன்.',
   NOW() - INTERVAL '11 days'),
  ('f8888888-8888-8888-8888-888888888888', 'e4444444-4444-4444-4444-444444444444', 'a4444444-4444-4444-4444-444444444444',
   'As an investor, I would add: 6) Have a clear revenue model from day one. Too many Indian startups chase growth without a path to profitability. 7) Build relationships with CA firms early — they are invaluable for navigating Indian tax complexity.',
   'ஒரு முதலீட்டாளராக, நான் சேர்ப்பேன்: 6) முதல் நாளிலிருந்தே தெளிவான வருவாய் மாதிரி வைத்திருங்கள். 7) CA நிறுவனங்களுடன் ஆரம்பத்திலேயே உறவுகளை உருவாக்குங்கள்.',
   NOW() - INTERVAL '10 days'),

  -- Replies to: Handloom payment challenges
  ('f9999999-9999-9999-9999-999999999999', 'e5555555-5555-5555-5555-555555555555', 'a7777777-7777-7777-7777-777777777777',
   'For multi-party payments, look into Razorpay Route. It supports split payments with configurable settlement schedules. You can set different settlement cycles for different weavers. For UPI autopay, the mandate limit is 1 lakh per transaction which should be sufficient for subscription boxes.',
   'பல தரப்பு கொடுப்பனவுகளுக்கு, Razorpay Route-ஐ பாருங்கள். இது கட்டமைக்கக்கூடிய தீர்வு அட்டவணைகளுடன் பிரிக்கப்பட்ட கொடுப்பனவுகளை ஆதரிக்கிறது.',
   NOW() - INTERVAL '7 days'),
  ('fa111111-1111-1111-1111-111111111111', 'e5555555-5555-5555-5555-555555555555', 'a1111111-1111-1111-1111-111111111111',
   'Thanks Vikram! Razorpay Route is exactly what I needed. One follow-up: how do you handle GST invoicing when payments are split? Each weaver is a separate GST entity and the marketplace takes a commission.',
   'நன்றி விக்ரம்! Razorpay Route சரியாக எனக்கு தேவையானது. ஒரு தொடர் கேள்வி: கொடுப்பனவுகள் பிரிக்கப்படும்போது GST விலைப்பட்டியலை எப்படி கையாள்வது?',
   NOW() - INTERVAL '6 days'),

  -- Replies to: Telemedicine regulatory
  ('fa222222-2222-2222-2222-222222222222', 'e6666666-6666-6666-6666-666666666666', 'a6666666-6666-6666-6666-666666666666',
   'I mentored a healthtech startup last year on this exact topic. Key points: 1) You need registration with the State Medical Council. 2) Data must be stored in India per the IT Act. 3) AYUSH practitioners can be onboarded but need separate compliance. I can share a detailed regulatory checklist if helpful.',
   'கடந்த ஆண்டு இதே தலைப்பில் ஒரு ஹெல்த்டெக் ஸ்டார்ட்அப்புக்கு வழிகாட்டினேன். முக்கிய புள்ளிகள்: 1) மாநில மருத்துவ கவுன்சிலில் பதிவு தேவை. 2) IT சட்டத்தின்படி தரவு இந்தியாவில் சேமிக்கப்பட வேண்டும்.',
   NOW() - INTERVAL '4 days'),
  ('fa333333-3333-3333-3333-333333333333', 'e6666666-6666-6666-6666-666666666666', 'a8888888-8888-8888-8888-888888888888',
   'From a marketing perspective, telemedicine for elderly care needs a different approach. The decision makers are often the children, not the elderly patients themselves. Focus your marketing on 30-45 age group professionals who are looking for healthcare solutions for their parents.',
   'சந்தைப்படுத்தல் கண்ணோட்டத்தில், முதியோர் பராமரிப்புக்கான டெலிமெடிசினுக்கு வேறுபட்ட அணுகுமுறை தேவை. முடிவெடுப்பவர்கள் பெரும்பாலும் குழந்தைகள், முதியோர் நோயாளிகள் அல்ல.',
   NOW() - INTERVAL '3 days')
ON CONFLICT (id) DO NOTHING;


-- ============================================================
-- 8. Discussion Votes
-- ============================================================
INSERT INTO public.discussion_votes (id, discussion_id, reply_id, user_id, vote)
VALUES
  -- Upvotes on discussions
  ('11111111-aaaa-1111-1111-111111111111', 'e1111111-1111-1111-1111-111111111111', NULL, 'a1111111-1111-1111-1111-111111111111', 1),
  ('22222222-aaaa-2222-2222-222222222222', 'e1111111-1111-1111-1111-111111111111', NULL, 'a3333333-3333-3333-3333-333333333333', 1),
  ('33333333-aaaa-3333-3333-333333333333', 'e2222222-2222-2222-2222-222222222222', NULL, 'a9999999-9999-9999-9999-999999999999', 1),
  ('44444444-aaaa-4444-4444-444444444444', 'e2222222-2222-2222-2222-222222222222', NULL, 'a1111111-1111-1111-1111-111111111111', 1),
  ('55555555-aaaa-5555-5555-555555555555', 'e2222222-2222-2222-2222-222222222222', NULL, 'a4444444-4444-4444-4444-444444444444', 1),
  ('66666666-aaaa-6666-6666-666666666666', 'e4444444-4444-4444-4444-444444444444', NULL, 'a3333333-3333-3333-3333-333333333333', 1),
  ('77777777-aaaa-7777-7777-777777777777', 'e4444444-4444-4444-4444-444444444444', NULL, 'a4444444-4444-4444-4444-444444444444', 1),
  ('88888888-aaaa-8888-8888-888888888888', 'e4444444-4444-4444-4444-444444444444', NULL, 'a1111111-1111-1111-1111-111111111111', 1),
  ('99999999-aaaa-9999-9999-999999999999', 'e4444444-4444-4444-4444-444444444444', NULL, 'a2222222-2222-2222-2222-222222222222', 1),
  -- Upvotes on replies
  ('11111111-bbbb-1111-1111-111111111111', NULL, 'f1111111-1111-1111-1111-111111111111', 'a4444444-4444-4444-4444-444444444444', 1),
  ('22222222-bbbb-2222-2222-222222222222', NULL, 'f2222222-2222-2222-2222-222222222222', 'a4444444-4444-4444-4444-444444444444', 1),
  ('33333333-bbbb-3333-3333-333333333333', NULL, 'f2222222-2222-2222-2222-222222222222', 'a1111111-1111-1111-1111-111111111111', 1),
  ('44444444-bbbb-4444-4444-444444444444', NULL, 'f3333333-3333-3333-3333-333333333333', 'a3333333-3333-3333-3333-333333333333', 1),
  ('55555555-bbbb-5555-5555-555555555555', NULL, 'f3333333-3333-3333-3333-333333333333', 'a2222222-2222-2222-2222-222222222222', 1),
  ('66666666-bbbb-6666-6666-666666666666', NULL, 'f9999999-9999-9999-9999-999999999999', 'a2222222-2222-2222-2222-222222222222', 1),
  ('77777777-bbbb-7777-7777-777777777777', NULL, 'f9999999-9999-9999-9999-999999999999', 'a1111111-1111-1111-1111-111111111111', 1),
  ('88888888-bbbb-8888-8888-888888888888', NULL, 'fa222222-2222-2222-2222-222222222222', 'a4444444-4444-4444-4444-444444444444', 1),
  ('99999999-bbbb-9999-9999-999999999999', NULL, 'fa222222-2222-2222-2222-222222222222', 'a3333333-3333-3333-3333-333333333333', 1)
ON CONFLICT DO NOTHING;
