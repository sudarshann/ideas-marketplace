import { createAdminClient } from "@/lib/supabase/admin";
import type { NotificationType } from "@/types";

// ── Core insert ──────────────────────────────────────────────

interface CreateNotificationInput {
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  link?: string;
}

/**
 * Insert a notification record using the service-role client.
 * Safe to call from server actions, route handlers, and webhooks.
 */
export async function createNotification(input: CreateNotificationInput) {
  const supabase = createAdminClient();
  const { error } = await supabase.from("notifications").insert({
    user_id: input.userId,
    type: input.type,
    title: input.title,
    body: input.body,
    link: input.link ?? null,
  });
  if (error) {
    console.error("Failed to create notification:", error.message);
  }
}

// ── Payment helpers ──────────────────────────────────────────

/**
 * Notify both buyer and seller when a payment completes.
 */
export async function notifyPaymentComplete(
  buyerId: string,
  sellerId: string,
  ideaTitle: string,
) {
  await Promise.all([
    createNotification({
      userId: buyerId,
      type: "payment",
      title: "Purchase successful",
      body: `You purchased "${ideaTitle}".`,
      link: "/purchases",
    }),
    createNotification({
      userId: sellerId,
      type: "payment",
      title: "New sale!",
      body: `Your idea "${ideaTitle}" was purchased.`,
      link: "/earnings",
    }),
  ]);
}

// ── Review helper ────────────────────────────────────────────

/**
 * Notify the seller when their idea receives a new review.
 */
export async function notifyNewReview(
  sellerId: string,
  ideaTitle: string,
  rating: number,
) {
  await createNotification({
    userId: sellerId,
    type: "review",
    title: "New review received",
    body: `Your idea "${ideaTitle}" received a ${rating}-star review.`,
  });
}

// ── Mentorship helper ────────────────────────────────────────

const STATUS_LABELS: Record<string, string> = {
  accepted: "accepted",
  completed: "completed",
  cancelled: "cancelled",
};

/**
 * Notify a user about a mentorship session status change.
 */
export async function notifyMentorshipStatusChange(
  userId: string,
  sessionId: string,
  newStatus: string,
) {
  const label = STATUS_LABELS[newStatus] ?? newStatus;
  await createNotification({
    userId,
    type: "mentorship",
    title: "Mentorship session update",
    body: `Your mentorship session has been ${label}.`,
    link: "/mentorship/sessions",
  });
}

// ── Verification helper ──────────────────────────────────────

/**
 * Notify a user about a verification decision.
 */
export async function notifyVerificationUpdate(
  userId: string,
  verificationType: string,
  status: string,
) {
  const isApproved = status === "verified";
  await createNotification({
    userId,
    type: "system",
    title: isApproved ? "Verification approved" : "Verification update",
    body: `Your ${verificationType} verification has been ${status}.`,
    link: "/verification",
  });
}
