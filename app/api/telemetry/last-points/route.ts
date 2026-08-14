import { NextRequest, NextResponse } from 'next/server';
import { getLastPoints } from '@/lib/influxdb/telemetry-service';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const tagsParam = searchParams.get('tags');

  if (!tagsParam) {
    return NextResponse.json({ error: 'tags query param is required' }, { status: 400 });
  }

  const tags = tagsParam.split(',').map((t) => t.trim()).filter(Boolean);
  const data = await getLastPoints(tags);

  return NextResponse.json(data);
}
