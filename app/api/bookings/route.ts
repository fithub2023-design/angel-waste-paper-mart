import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

async function generateBookingId(): Promise<string> {
  const year = new Date().getFullYear();
  const result = await supabaseAdmin.from('bookings').select('*', { count: 'exact', head: true });
  const count = result.count || 0;
  const num = String(count + 1).padStart(4, '0');
  return 'AWP-' + year + '-' + num;
}

export async function GET() {
  const { data, error } = await supabaseAdmin
    .from('bookings')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ bookings: data });
}

export async function POST(request: Request) {
  const body = await request.json();

  const otpResult = await supabaseAdmin
    .from('otp_logs')
    .select('*')
    .eq('mobile', body.mobile)
    .eq('is_verified', true)
    .order('created_at', { ascending: false })
    .limit(1)
    .single();

  if (!otpResult.data) {
    return NextResponse.json({ error: 'OTP not verified' }, { status: 403 });
  }

  const customerResult = await supabaseAdmin
    .from('customers')
    .upsert(
      { name: body.customerName, mobile: body.mobile, address: body.address },
      { onConflict: 'mobile' }
    )
    .select()
    .single();

  const bookingId = await generateBookingId();

  const bookingResult = await supabaseAdmin
    .from('bookings')
    .insert({
      booking_id: bookingId,
      customer_id: customerResult.data ? customerResult.data.id : null,
      customer_name: body.customerName,
      mobile: body.mobile,
      address: body.address,
      landmark: body.landmark,
      scrap_types: body.scrapTypes,
      estimated_weight_kg: body.estimatedWeight || null,
      preferred_date: body.preferredDate,
      preferred_time_slot: body.timeSlot,
      notes: body.notes,
      otp_verified: true,
    })
    .select()
    .single();

  if (bookingResult.error) {
    return NextResponse.json({ error: bookingResult.error.message }, { status: 500 });
  }

  await supabaseAdmin.from('notifications').insert({
    type: 'new_booking',
    title: 'New Pickup Request',
    message: body.customerName + ' (' + body.mobile + ') booked pickup for ' + body.preferredDate,
    reference_id: bookingResult.data.id,
  });

  return NextResponse.json({ success: true, booking: bookingResult.data });
}