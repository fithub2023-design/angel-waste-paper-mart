import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const params = await context.params;

  const invoiceResult = await supabaseAdmin.from('invoices').select('*').eq('id', params.id).single();
  if (invoiceResult.error) {
    return NextResponse.json({ error: invoiceResult.error.message }, { status: 404 });
  }

  const itemsResult = await supabaseAdmin.from('invoice_items').select('*').eq('invoice_id', params.id);

  return NextResponse.json({ invoice: invoiceResult.data, items: itemsResult.data || [] });
}