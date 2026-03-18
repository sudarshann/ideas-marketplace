import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createOrder } from "@/lib/razorpay";

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { service_id, notes } = await request.json();

  if (!service_id) {
    return NextResponse.json(
      { error: "Missing required field: service_id" },
      { status: 400 }
    );
  }

  // Fetch the partner service
  const { data: service, error: serviceErr } = await supabase
    .from("partner_services")
    .select("id, partner_id, title, price, active")
    .eq("id", service_id)
    .single();

  if (serviceErr || !service) {
    return NextResponse.json({ error: "Service not found" }, { status: 404 });
  }

  if (!service.active) {
    return NextResponse.json(
      { error: "Service is not available" },
      { status: 400 }
    );
  }

  if (service.partner_id === user.id) {
    return NextResponse.json(
      { error: "Cannot book your own service" },
      { status: 400 }
    );
  }

  const amountPaise = Math.round(service.price * 100);

  // Create Razorpay order
  const order = await createOrder({
    amount: amountPaise,
    receipt: `partner_booking_${Date.now()}`,
    notes: { service_id, client_id: user.id },
  });

  // Create partner booking record
  const { error: bookingErr } = await supabase
    .from("partner_bookings")
    .insert({
      service_id,
      client_id: user.id,
      status: "pending",
      razorpay_order_id: order.id,
    });

  if (bookingErr) {
    return NextResponse.json(
      { error: "Failed to create booking" },
      { status: 500 }
    );
  }

  return NextResponse.json({
    razorpay_order_id: order.id,
    amount: amountPaise,
  });
}
