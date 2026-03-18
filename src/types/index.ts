export type Language = "en" | "ta";
export type Classification = "business" | "entrepreneur" | "startup";
export type PricingTier = "student" | "builder" | "hni_operator";
export type Role = "user" | "buyer" | "seller" | "mentor" | "admin";

export type IdeaStatus =
  | "draft"
  | "pending_review"
  | "published"
  | "rejected"
  | "changes_requested"
  | "archived";

export type TransactionStatus = "created" | "captured" | "failed" | "refunded";

export interface Profile {
  id: string;
  full_name: string;
  avatar_url: string | null;
  bio: string;
  preferred_language: Language;
  role: Role;
  phone: string | null;
  phone_verified: boolean;
  location: string;
  trust_score: number;
  bank_details: Record<string, unknown>;
  balance_paise: number;
  created_at: string;
  updated_at: string;
}

export interface Idea {
  id: string;
  seller_id: string;
  title: string;
  classification: Classification;
  category: string;
  snippet: string;
  full_content: string;
  language: Language;
  pricing_tier: PricingTier;
  price_paise: number;
  status: IdeaStatus;
  view_count: number;
  purchase_count: number;
  created_at: string;
  updated_at: string;
}


export interface MentorProfile {
  id: string;
  profile_id: string;
  expertise: string[];
  hourly_rate: number;
  availability: Record<string, { start: string; end: string }>;
  bio_extended: string;
  verified: boolean;
  created_at: string;
}


export type MentorshipSessionStatus = "requested" | "accepted" | "completed" | "cancelled";

export interface MentorshipSession {
  id: string;
  mentor_id: string;
  mentee_id: string;
  idea_id: string | null;
  status: MentorshipSessionStatus;
  scheduled_at: string | null;
  duration_minutes: number;
  notes: string;
  razorpay_order_id: string | null;
  created_at: string;
  mentor_profile?: { full_name: string; avatar_url: string | null };
  mentee_profile?: { full_name: string; avatar_url: string | null };
}



export type ExecutionPlanStatus = "planning" | "in_progress" | "completed" | "paused";

export interface ExecutionPlan {
  id: string;
  idea_id: string;
  owner_id: string;
  title: string;
  status: ExecutionPlanStatus;
  created_at: string;
  updated_at: string;
  idea?: { title: string };
}

export type ExecutionMilestoneStatus = "pending" | "in_progress" | "completed";

export interface ExecutionMilestone {
  id: string;
  plan_id: string;
  title: string;
  description: string;
  due_date: string | null;
  status: ExecutionMilestoneStatus;
  order_index: number;
  created_at: string;
}

// Enterprise & Partner types (Phase 3)

export type CompanySize = "1-10" | "11-50" | "51-200" | "201-500" | "500+";
export type SubscriptionTier = "basic" | "pro" | "enterprise";
export type PartnerServiceType = "legal" | "financial" | "marketing" | "technical";
export type PartnerBookingStatus = "pending" | "confirmed" | "completed" | "cancelled";

export interface EnterpriseAccount {
  id: string;
  profile_id: string;
  company_name: string;
  company_size: CompanySize;
  industry: string;
  verified: boolean;
  subscription_tier: SubscriptionTier;
  created_at: string;
}

export interface PartnerService {
  id: string;
  partner_id: string;
  service_type: PartnerServiceType;
  title: string;
  description: string;
  price: number;
  active: boolean;
  created_at: string;
}

export interface PartnerBooking {
  id: string;
  service_id: string;
  client_id: string;
  status: PartnerBookingStatus;
  razorpay_order_id: string | null;
  created_at: string;
}

// Analytics, Trust & Notifications types (Phase 3)

export type VerificationType = "identity" | "business" | "financial";
export type VerificationStatus = "pending" | "verified" | "rejected";
export type NotificationType = "payment" | "review" | "mentorship" | "system" | "community";

export interface IdeaAnalytics {
  id: string;
  idea_id: string;
  views: number;
  saves: number;
  inquiries: number;
  date: string;
}

export interface TrustVerification {
  id: string;
  profile_id: string;
  verification_type: VerificationType;
  status: VerificationStatus;
  verified_at: string | null;
  verifier_notes: string | null;
}

export interface Notification {
  id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  body: string;
  read: boolean;
  link: string | null;
  created_at: string;
}
