import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

async function generateQuotationNumber(): Promise<string> {
  const { count } = await supabaseAdmin.from('quotations').select('*', { count: 'exact', head: true });
  const num = String((count || 0) + 1).padStart(4, '0');
  return 'AWP-QT-' + num;
}

export async function GET() {
  const { data, error } = await supabaseAdmin.from('quotations').select('*').order('created_at', { ascending: false });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ quotations: data });
}

export async function POST(request: Request) {
  const body = await request.json();
  const subtotal = (body.items || []).reduce((s: number, i: { subtotal: number }) => s + i.subtotal, 0);
  const taxAmount = subtotal * (body.taxPercent || 0) / 100;
  const total = subtotal + taxAmount - (body.discount || 0);
  const number = await generateQuotationNumber();

  const { data, error } = await supabaseAdmin.from('quotations').insert({
    quotation_number: number,
    party_name: body.partyName,
    party_mobile: body.partyMobile || null,
    party_address: body.partyAddress || null,
    items: body.items || [],
    subtotal: subtotal,
    tax_percent: body.taxPercent || 0,
    tax_amount: taxAmount,
    discount: body.discount || 0,
    total_amount: total,
    valid_days: body.validDays || 7,
    notes: body.notes || null,
  }).select().single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true, quotation: data });
}