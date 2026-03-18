/**
 * Trust Score Calculation Logic
 *
 * Computes a trust score (0–100) as a weighted sum of:
 *   - Profile completeness (20%): full_name, bio, avatar_url, phone, location
 *   - Verification status (25%): identity, business, financial verifications
 *   - Average review rating (25%): mean of all ratings received as seller
 *   - Transaction count (15%): completed transactions as seller
 *   - Account age (15%): days since profile creation
 */

export const WEIGHTS = {
  profileCompleteness: 20,
  verificationStatus: 25,
  reviewAverage: 25,
  transactionCount: 15,
  accountAge: 15,
};

export const MAX_TRANSACTIONS_FOR_FULL_SCORE = 50;
export const MAX_ACCOUNT_AGE_DAYS = 365;

export interface ProfileRow {
  id: string;
  full_name: string | null;
  bio: string | null;
  avatar_url: string | null;
  phone: string | null;
  location: string | null;
  created_at: string;
}

export interface VerificationRow {
  verification_type: string;
  status: string;
}

export interface ReviewRow {
  rating: number;
}

export interface TrustComponents {
  profileCompleteness: number;
  verificationStatus: number;
  reviewAverage: number;
  transactionCount: number;
  accountAge: number;
}

/** Profile completeness score (0–1). Each of 5 fields contributes 0.2. */
export function calcProfileCompleteness(profile: ProfileRow): number {
  const fields = [
    profile.full_name,
    profile.bio,
    profile.avatar_url,
    profile.phone,
    profile.location,
  ];
  const filled = fields.filter((f) => f != null && f.trim() !== "").length;
  return filled / fields.length;
}

/** Verification score (0–1). 3 types: identity, business, financial. */
export function calcVerificationScore(verifications: VerificationRow[]): number {
  const verifiedCount = verifications.filter(
    (v) => v.status === "verified"
  ).length;
  return Math.min(verifiedCount / 3, 1);
}

/** Review average score (0–1). Maps rating 1–5 to 0–1. Returns 0 if none. */
export function calcReviewScore(reviews: ReviewRow[]): number {
  if (reviews.length === 0) return 0;
  const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
  const avg = sum / reviews.length;
  return (avg - 1) / 4; // maps 1→0, 5→1
}

/** Transaction count score (0–1). Capped at MAX_TRANSACTIONS_FOR_FULL_SCORE. */
export function calcTransactionScore(count: number): number {
  return Math.min(count / MAX_TRANSACTIONS_FOR_FULL_SCORE, 1);
}

/** Account age score (0–1). Capped at MAX_ACCOUNT_AGE_DAYS. */
export function calcAccountAgeScore(createdAt: string): number {
  const created = new Date(createdAt);
  const now = new Date();
  const diffMs = now.getTime() - created.getTime();
  const diffDays = Math.max(diffMs / (1000 * 60 * 60 * 24), 0);
  return Math.min(diffDays / MAX_ACCOUNT_AGE_DAYS, 1);
}

/** Compute final trust score (0–100) from component scores. */
export function computeTrustScore(components: TrustComponents): number {
  const raw =
    components.profileCompleteness * WEIGHTS.profileCompleteness +
    components.verificationStatus * WEIGHTS.verificationStatus +
    components.reviewAverage * WEIGHTS.reviewAverage +
    components.transactionCount * WEIGHTS.transactionCount +
    components.accountAge * WEIGHTS.accountAge;
  return Math.round(Math.min(Math.max(raw, 0), 100));
}
