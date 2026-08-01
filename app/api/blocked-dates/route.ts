import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

export async function GET() {
  const { data } = await supabaseAdmin.from('blocked_dates').select('*').order('blocked_date');
  return NextResponse.json({ dates: data || [] });
}

export async function POST(request: Request) {
  const body = await request.json();
  const { data, error } = await supabaseAdmin.from('blocked_dates').insert({ blocked_date: body.date, reason: body.reason || null }).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true, date: data });
}

export async function DELETE(request: Request) {
  const body = await request.json();
  const { error } = await supabaseAdmin.from('blocked_dates').delete().eq('id', body.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}