import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'

async function generateInvoiceNumber(): Promise<string> {
  const { count } = await supabaseAdmin
    .from('invoices').select('*', { count: 'exact', head: true })
  const num = String((count || 0) + 1).padStart(5, '0')
  return `AWP-INV-${num}`
}

export async function POST(request: Request) {
  const body = await request.json()
  const { customerName, customerMobile, customerAddress, items,
    transportCharge = 0, extraCharge = 0, discount = 0 } = body

  const subtotal = items.reduce((s: number, i: any) => s + i.subtotal, 0)
  const totalWeight = items.reduce((s: number, i: any) => s + i.weight_kg, 0)
  const totalAmount = subtotal + transportCharge + extraCharge - discount
  const invoiceNumber = await generateInvoiceNumber()

  const { data: invoice } = await supabaseAdmin
    .from('invoices')
    .insert({
      invoice_number: invoiceNumber,
      customer_name: customerName,
      customer_mobile: customerMobile,
      customer_address: customerAddress,
      subtotal,
      transport_charge: transportCharge,
      extra_charge: extraCharge,
      discount,
      total_amount: totalAmount,
      total_weight_kg: totalWeight
    }).select().single()

  // Insert items
  const itemsToInsert = items.map((item: any) => ({
    invoice_id: invoice?.id,
    category_id: item.category_id,
    particular: item.particular,
    weight_kg: item.weight_kg,
    rate_per_kg: item.rate_per_kg,
    subtotal: item.subtotal
  }))

  await supabaseAdmin.from('invoice_items').insert(itemsToInsert)

  return NextResponse.json({ success: true, invoice })
}