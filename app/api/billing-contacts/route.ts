import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

export async function GET(request: Request) {
  const url = new URL(request.url);
  const q = url.searchParams.get('q') || '';

  if (q.length < 3) {
    return NextResponse.json({ contacts: [] });
  }

  const { data } = await supabaseAdmin
    .from('billing_contacts')
    .select('mobile, name')
    .ilike('mobile', q + '%')
    .limit(5);

  return NextResponse.json({ contacts: data || [] });
}

export async function POST(request: Request) {
  const body = await request.json();
  if (!body.mobile) {
    return NextResponse.json({ error: 'mobile required' }, { status: 400 });
  }

  await supabaseAdmin
    .from('billing_contacts')
    .upsert({ mobile: body.mobile, name: body.name || null }, { onConflict: 'mobile' });

  return NextResponse.json({ success: true });
}