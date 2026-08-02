import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

export async function GET() {
  const { data } = await supabaseAdmin.from('service_pincodes').select('*').order('created_at');
  return NextResponse.json({ pincodes: data || [] });
}

export async function POST(request: Request) {
  const body = await request.json();
  const { data, error } = await supabaseAdmin.from('service_pincodes').insert({ code: body.code, area: body.area }).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true, pincode: data });
}

export async function DELETE(request: Request) {
  const body = await request.json();
  await supabaseAdmin.from('service_pincodes').delete().eq('id', body.id);
  return NextResponse.json({ success: true });
}