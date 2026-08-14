import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase/client';
import { inMemoryScreens } from '../route';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ screenId: string }> }
) {
  const { screenId } = await params;

  try {
    const { data, error } = await supabase
      .from('screens')
      .select('*')
      .eq('id', screenId)
      .single();

    if (!error && data && data.layout_json) {
      return NextResponse.json(data.layout_json);
    }
  } catch (e) {
    console.warn('Supabase fetch fallback:', e);
  }

  if (inMemoryScreens[screenId]) {
    return NextResponse.json(inMemoryScreens[screenId]);
  }

  return NextResponse.json({ error: 'Screen not found' }, { status: 404 });
}
