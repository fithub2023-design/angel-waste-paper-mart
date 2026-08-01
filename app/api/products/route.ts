import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

export async function GET() {
  const { data, error } = await supabaseAdmin.from('products').select('*').eq('is_active', true).order('created_at', { ascending: false });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ products: data });
}

export async function POST(request: Request) {
  const body = await request.json();
  const { data, error } = await supabaseAdmin.from('products').insert({
    name: body.name,
    description: body.description || null,
    price: body.price,
    original_price: body.originalPrice || null,
    condition: body.condition || 'used',
    category: body.category || null,
    image_urls: body.imageUrls || [],
    stock_count: body.stockCount || 1,
    whatsapp_number: body.whatsappNumber || null,
    is_active: true,
  }).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true, product: data });
}