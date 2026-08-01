import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

export async function GET(request: Request) {
  const url = new URL(request.url);
  const page = url.searchParams.get('page') || 'home';

  let query = supabaseAdmin.from('popup_banners').select('*').eq('is_active', true);
  if (page === 'home') query = query.eq('show_on_home', true);
  else if (page === 'book') query = query.eq('show_on_book', true);
  else if (page === 'products') query = query.eq('show_on_products', true);

  const { data, error } = await query.limit(1).single();
  if (error) return NextResponse.json({ popup: null });
  return NextResponse.json({ popup: data });
}

export async function POST(request: Request) {
  const body = await request.json();
  const { data, error } = await supabaseAdmin.from('popup_banners').insert({
    title: body.title,
    body_text: body.bodyText,
    image_url: body.imageUrl || null,
    button_text: body.buttonText || null,
    button_url: body.buttonUrl || null,
    bg_color: body.bgColor || 'white',
    show_on_home: body.showOnHome !== false,
    show_on_book: body.showOnBook || false,
    show_on_products: body.showOnProducts || false,
    is_active: body.isActive !== false,
    show_once: body.showOnce || false,
  }).select().single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true, popup: data });
}

export async function PUT(request: Request) {
  const body = await request.json();
  const updateData: Record<string, unknown> = {};
  if (body.title !== undefined) updateData.title = body.title;
  if (body.bodyText !== undefined) updateData.body_text = body.bodyText;
  if (body.imageUrl !== undefined) updateData.image_url = body.imageUrl;
  if (body.buttonText !== undefined) updateData.button_text = body.buttonText;
  if (body.buttonUrl !== undefined) updateData.button_url = body.buttonUrl;
  if (body.bgColor !== undefined) updateData.bg_color = body.bgColor;
  if (body.showOnHome !== undefined) updateData.show_on_home = body.showOnHome;
  if (body.showOnBook !== undefined) updateData.show_on_book = body.showOnBook;
  if (body.showOnProducts !== undefined) updateData.show_on_products = body.showOnProducts;
  if (body.isActive !== undefined) updateData.is_active = body.isActive;
  if (body.showOnce !== undefined) updateData.show_once = body.showOnce;
  updateData.updated_at = new Date().toISOString();

  const { data, error } = await supabaseAdmin.from('popup_banners').update(updateData).eq('id', body.id).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true, popup: data });
}

export async function DELETE(request: Request) {
  const body = await request.json();
  await supabaseAdmin.from('popup_banners').delete().eq('id', body.id);
  return NextResponse.json({ success: true });
}