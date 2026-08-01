import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const params = await context.params;
  const { data, error } = await supabaseAdmin.from('bookings').select('*').eq('id', params.id).single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 404 });
  }
  return NextResponse.json({ booking: data });
}

export async function PUT(request: Request, context: { params: Promise<{ id: string }> }) {
  const params = await context.params;
  const body = await request.json();

  const updateData: Record<string, unknown> = {};
  if (body.status) updateData.status = body.status;
  if (body.assignedStaff !== undefined) updateData.assigned_staff = body.assignedStaff;
  if (body.actualWeight !== undefined) updateData.actual_weight_kg = body.actualWeight;
  if (body.actualAmount !== undefined) updateData.actual_amount = body.actualAmount;
  if (body.cancellationReason !== undefined) updateData.cancellation_reason = body.cancellationReason;

  if (body.reschedule) {
    updateData.preferred_date = body.reschedule.date;
    updateData.preferred_time_slot = body.reschedule.timeSlot;
  }

  if (body.status === 'completed') updateData.completed_at = new Date().toISOString();
  updateData.updated_at = new Date().toISOString();

  const { data, error } = await supabaseAdmin
    .from('bookings')
    .update(updateData)
    .eq('id', params.id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true, booking: data });
}