import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createOrder } from "@/lib/razorpay";

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { mentor_profile_id, scheduled_at, duration_minutes, notes } = await request.json();

  if (!mentor_profile_id || !scheduled_at || !duration_minutes) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  // Fetch mentor profile with hourly rate
  const { data: mentor, error: mentorErr } = await supabase
    .from("mentor_profiles")
    .select("id, profile_id, hourly_rate")
    .eq("id", mentor_profile_id)
    .single();

  if (mentorErr || !mentor) {
    return NextResponse.json({ error: "Mentor not found" }, { status: 404 });
  }

  if (mentor.profile_id === user.id) {
    return NextResponse.json({ error: "Cannot book yourself" }, { status: 400 });
  }

  const amountPaise = Math.round((mentor.hourly_rate * duration_minutes) / 60) * 100;

  // Create Razorpay order
  const order = await createOrder({
    amount: amountPaise,
    receipt: `mentorship_${Date.now()}`,
    notes: { mentor_profile_id, mentee_id: user.id },
  });

  // Create mentorship session
  const { error: sessionErr } = await supabase.from("mentorship_sessions").insert({
    mentor_id: mentor.profile_id,
    mentee_id: user.id,
    scheduled_at,
    duration_minutes,
    notes: notes || null,
    status: "requested",
    razorpay_order_id: order.id,
  });

  if (sessionErr) {
    return NextResponse.json({ error: "Failed to create session" }, { status: 500 });
  }

  return NextResponse.json({ razorpay_order_id: order.id, amount: amountPaise });
}
