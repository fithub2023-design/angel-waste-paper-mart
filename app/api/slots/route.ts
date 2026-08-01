import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

export async function GET() {
  const { data } = await supabaseAdmin.from('time_slots').select('*').order('sort_order');
  return NextResponse.json({ slots: data || [] });
}

export async function POST(request: Request) {
  const body = await request.json();
  const { data, error } = await supabaseAdmin.from('time_slots').insert({ slot_label: body.slotLabel, sort_order: body.sortOrder || 99 }).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true, slot: data });
}

export async function PUT(request: Request) {
  const body = await request.json();
  const { error } = await supabaseAdmin.from('time_slots').update({ is_active: body.isActive }).eq('id', body.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}

export async function DELETE(request: Request) {
  const body = await request.json();
  const { error } = await supabaseAdmin.from('time_slots').delete().eq('id', body.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}