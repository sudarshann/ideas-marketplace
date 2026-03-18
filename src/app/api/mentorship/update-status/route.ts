import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase";
import { notifyMentorshipStatusChange } from "@/lib/notifications/create-notification";
import type { MentorshipSessionStatus } from "@/types";

const VALID_STATUSES: MentorshipSessionStatus[] = ["accepted", "completed", "cancelled"];

const ALLOWED_TRANSITIONS: Record<string, MentorshipSessionStatus[]> = {
  requested: ["accepted", "cancelled"],
  accepted: ["completed", "cancelled"],
};

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { session_id, status } = await request.json();

  if (!session_id || !status || !VALID_STATUSES.includes(status)) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  // Fetch the session to validate ownership and transition
  const { data: session, error: fetchErr } = await supabase
    .from("mentorship_sessions")
    .select("id, mentor_id, mentee_id, status")
    .eq("id", session_id)
    .single();

  if (fetchErr || !session) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 });
  }

  const isMentor = session.mentor_id === user.id;
  const isMentee = session.mentee_id === user.id;

  if (!isMentor && !isMentee) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }


  // Only mentors can accept/complete; both can cancel
  if ((status === "accepted" || status === "completed") && !isMentor) {
    return NextResponse.json({ error: "Only mentors can accept or complete sessions" }, { status: 403 });
  }

  // Validate status transition
  const allowed = ALLOWED_TRANSITIONS[session.status as string];
  if (!allowed || !allowed.includes(status)) {
    return NextResponse.json(
      { error: `Cannot transition from ${session.status} to ${status}` },
      { status: 400 },
    );
  }

  const { error: updateErr } = await supabase
    .from("mentorship_sessions")
    .update({ status })
    .eq("id", session_id);

  if (updateErr) {
    return NextResponse.json({ error: "Failed to update session" }, { status: 500 });
  }

  // Notify the other party about the status change
  const recipientId = isMentor ? session.mentee_id : session.mentor_id;
  if (recipientId) {
    notifyMentorshipStatusChange(recipientId, session_id, status).catch(
      (err) => console.error("Mentorship notification error:", err)
    );
  }

  return NextResponse.json({ success: true, status });
}
