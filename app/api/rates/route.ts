import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

export async function GET() {
  const { data, error } = await supabaseAdmin
    .from('scrap_rates')
    .select('id, rate_per_kg, category_id, categories(name, slug)')
    .order('rate_per_kg', { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ rates: data });
}

export async function POST(request: Request) {
  const body = await request.json();
  const name = body.name;
  const ratePerKg = body.ratePerKg;

  if (!name || !ratePerKg) {
    return NextResponse.json({ error: 'name and ratePerKg required' }, { status: 400 });
  }

  const slug = name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');

  const catResult = await supabaseAdmin
    .from('categories')
    .insert({ name: name, slug: slug, description: name + ' scrap', icon_name: 'Package' })
    .select()
    .single();

  if (catResult.error) {
    return NextResponse.json({ error: catResult.error.message }, { status: 500 });
  }

  const rateResult = await supabaseAdmin
    .from('scrap_rates')
    .insert({ category_id: catResult.data.id, rate_per_kg: ratePerKg })
    .select()
    .single();

  if (rateResult.error) {
    return NextResponse.json({ error: rateResult.error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true, rate: rateResult.data });
}