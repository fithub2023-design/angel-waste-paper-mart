import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

export async function GET() {
  const { data: invData } = await supabaseAdmin
    .from('inventory')
    .select('total_collected_kg, total_sold_kg, current_stock_kg, categories(name)')
    .order('total_collected_kg', { ascending: false });

  const { data: rawItems } = await supabaseAdmin
    .from('invoice_items')
    .select('particular, weight_kg, category_id, invoices(created_at)')
    .is('category_id', null);

  const { data: customItems } = await supabaseAdmin
    .from('invoice_items')
    .select('particular, weight_kg')
    .is('category_id', null);

  const customMap: Record<string, number> = {};
  (customItems || []).forEach((it) => {
    const key = it.particular.replace(' (nos)', '').trim();
    customMap[key] = (customMap[key] || 0) + Number(it.weight_kg);
  });

  const rawWithDates = (rawItems || []).map((it: Record<string, unknown>) => ({
    particular: it.particular,
    weight_kg: it.weight_kg,
    category_id: it.category_id,
    created_at: (it.invoices as { created_at?: string } | null)?.created_at || '',
  }));

  return NextResponse.json({ inventory: invData || [], customItems: customMap, rawItems: rawWithDates });
}