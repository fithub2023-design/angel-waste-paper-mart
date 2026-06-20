import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

async function generateBookingId(): Promise<string> {
  const year = new Date().getFullYear()
  const { count } = await supabaseAdmin
    .from('bookings')
    .select('*', { count: 'exact', head: true })
  const num = String((count || 0) + 1).padStart(4, '0')
  return `AWP-${year}-${num}`
}

export async function POST(request: Request) {
  const body = await request.json()
  
  // Verify OTP was verified
  const { data: otpData } = await supabaseAdmin
    .from('otp_logs')
    .select('*')
    .eq('mobile', body.mobile)
    .eq('is_verified', true)
    .order('created_at', { ascending: false })
    .limit(1)
    .single()

  if (!otpData) {
    return NextResponse.json({ error: 'OTP not verified' }, { status: 403 })
  }

  // Upsert customer
  const { data: customer } = await supabaseAdmin
    .from('customers')
    .upsert({ name: body.customerName, mobile: body.mobile, address: body.address },
      { onConflict: 'mobile' })
    .select().single()

  const bookingId = await generateBookingId()

  const { data: booking } = await supabaseAdmin
    .from('bookings')
    .insert({
      booking_id: bookingId,
      customer_id: customer?.id,
      customer_name: body.customerName,
      mobile: body.mobile,
      address: body.address,
      landmark: body.landmark,
      scrap_types: body.scrapTypes,
      estimated_weight_kg: body.estimatedWeight,
      preferred_date: body.preferredDate,
      preferred_time_slot: body.timeSlot,
      notes: body.notes,
      otp_verified: true
    })
    .select().single()

  // Create notification
  await supabaseAdmin.from('notifications').insert({
    type: 'new_booking',
    title: 'New Pickup Request',
    message: `${body.customerName} (${body.mobile}) booked pickup for ${body.preferredDate}`,
    reference_id: booking?.id
  })

  return NextResponse.json({ success: true, booking })
}