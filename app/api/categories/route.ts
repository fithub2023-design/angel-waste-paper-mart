import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

export async function GET() {
  const { data, error } = await supabaseAdmin
    .from('categories')
    .select('*')
    .order('sort_order');
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ categories: data });
}

export async function PUT(request: Request) {
  const body = await request.json();
  const updateData: Record<string, unknown> = {};
  if (body.name !== undefined) updateData.name = body.name;
  if (body.description !== undefined) updateData.description = body.description;
  if (body.emoji !== undefined) updateData.emoji = body.emoji;
  if (body.imageUrl !== undefined) updateData.image_url = body.imageUrl;
  if (body.bgColor !== undefined) updateData.bg_color = body.bgColor;
  if (body.isVisible !== undefined) updateData.is_visible = body.isVisible;
  if (body.sortOrder !== undefined) updateData.sort_order = body.sortOrder;

  const { data, error } = await supabaseAdmin
    .from('categories')
    .update(updateData)
    .eq('id', body.id)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true, category: data });
}