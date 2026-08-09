import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const params = await context.params;
  const { data, error } = await supabaseAdmin.from('products').select('*').eq('id', params.id).single();
  if (error) return NextResponse.json({ error: error.message }, { status: 404 });
  return NextResponse.json({ product: data });
}

export async function PUT(request: Request, context: { params: Promise<{ id: string }> }) {
  const params = await context.params;
  const body = await request.json();
  const updateData: Record<string, unknown> = {};
  if (body.name !== undefined) updateData.name = body.name;
  if (body.description !== undefined) updateData.description = body.description;
  if (body.price !== undefined) updateData.price = body.price;
  if (body.originalPrice !== undefined) updateData.original_price = body.originalPrice;
  if (body.condition !== undefined) updateData.condition = body.condition;
  if (body.category !== undefined) updateData.category = body.category;
  if (body.imageUrls !== undefined) updateData.image_urls = body.imageUrls;
  if (body.stockCount !== undefined) updateData.stock_count = body.stockCount;
  if (body.isActive !== undefined) updateData.is_active = body.isActive;
  if (body.whatsappNumber !== undefined) updateData.whatsapp_number = body.whatsappNumber;
  if (body.youtubeUrl !== undefined) updateData.youtube_url = body.youtubeUrl;
  updateData.updated_at = new Date().toISOString();

  const { data, error } = await supabaseAdmin.from('products').update(updateData).eq('id', params.id).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true, product: data });
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  const params = await context.params;
  await supabaseAdmin.from('products').update({ is_active: false }).eq('id', params.id);
  return NextResponse.json({ success: true });
}