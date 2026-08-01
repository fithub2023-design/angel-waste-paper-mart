import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

export async function GET(request: Request) {
  const url = new URL(request.url);
  const page = url.searchParams.get('page') || 'home';

  let query = supabaseAdmin.from('banners').select('*').eq('is_active', true);
  if (page === 'home') query = query.eq('show_on_home', true);
  else if (page === 'book') query = query.eq('show_on_book', true);
  else if (page === 'products') query = query.eq('show_on_products', true);

  const { data, error } = await query.order('created_at');
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ banners: data });
}

export async function POST(request: Request) {
  const body = await request.json();
  const { data, error } = await supabaseAdmin.from('banners').insert({
    text_1: body.text1,
    text_2: body.text2 || null,
    image_url: body.imageUrl || null,
    bg_color: body.bgColor || 'green',
    show_on_home: body.showOnHome !== false,
    show_on_book: body.showOnBook !== false,
    show_on_products: body.showOnProducts !== false,
    is_active: true,
  }).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true, banner: data });
}

export async function PUT(request: Request) {
  const body = await request.json();
  const updateData: Record<string, unknown> = {};
  if (body.text1 !== undefined) updateData.text_1 = body.text1;
  if (body.text2 !== undefined) updateData.text_2 = body.text2;
  if (body.imageUrl !== undefined) updateData.image_url = body.imageUrl;
  if (body.bgColor !== undefined) updateData.bg_color = body.bgColor;
  if (body.showOnHome !== undefined) updateData.show_on_home = body.showOnHome;
  if (body.showOnBook !== undefined) updateData.show_on_book = body.showOnBook;
  if (body.showOnProducts !== undefined) updateData.show_on_products = body.showOnProducts;
  if (body.isActive !== undefined) updateData.is_active = body.isActive;
  updateData.updated_at = new Date().toISOString();

  const { data, error } = await supabaseAdmin.from('banners').update(updateData).eq('id', body.id).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true, banner: data });
}

export async function DELETE(request: Request) {
  const body = await request.json();
  await supabaseAdmin.from('banners').delete().eq('id', body.id);
  return NextResponse.json({ success: true });
}