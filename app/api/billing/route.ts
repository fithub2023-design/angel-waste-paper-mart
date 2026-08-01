import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

async function generateInvoiceNumber(): Promise<string> {
  const result = await supabaseAdmin.from('invoices').select('*', { count: 'exact', head: true });
  const count = result.count || 0;
  const num = String(count + 1).padStart(5, '0');
  return 'AWP-INV-' + num;
}

export async function GET() {
  const { data, error } = await supabaseAdmin
    .from('invoices')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ invoices: data });
}

export async function POST(request: Request) {
  const body = await request.json();
  const items = body.items || [];

  const subtotal = items.reduce((sum: number, item: { subtotal: number }) => sum + item.subtotal, 0);
  const totalWeight = items.reduce((sum: number, item: { weight_kg: number }) => sum + item.weight_kg, 0);
  const transportCharge = body.transportCharge || 0;
  const extraCharge = body.extraCharge || 0;
  const discount = body.discount || 0;
  const totalAmount = subtotal + transportCharge + extraCharge - discount;
  const invoiceNumber = await generateInvoiceNumber();

  const invoiceResult = await supabaseAdmin
    .from('invoices')
    .insert({
      invoice_number: invoiceNumber,
      customer_name: body.customerName,
      customer_mobile: body.customerMobile,
      customer_address: body.customerAddress || null,
      subtotal: subtotal,
      transport_charge: transportCharge,
      extra_charge: extraCharge,
      discount: discount,
      total_amount: totalAmount,
      total_weight_kg: totalWeight,
       created_at: body.billDate || new Date().toISOString(),
    })
    .select()
    .single();

  if (invoiceResult.error) {
    return NextResponse.json({ error: invoiceResult.error.message }, { status: 500 });
  }

  const itemsToInsert = items.map((item: { category_id: string; particular: string; weight_kg: number; rate_per_kg: number; subtotal: number }) => ({
    invoice_id: invoiceResult.data.id,
    category_id: item.category_id,
    particular: item.particular,
    weight_kg: item.weight_kg,
    rate_per_kg: item.rate_per_kg,
    subtotal: item.subtotal,
  }));

  await supabaseAdmin.from('invoice_items').insert(itemsToInsert);

  return NextResponse.json({ success: true, invoice: invoiceResult.data });
}