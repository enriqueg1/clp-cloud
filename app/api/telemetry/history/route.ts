import { NextRequest, NextResponse } from 'next/server';
import { getHistoricalData } from '@/lib/influxdb/telemetry-service';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const tag = searchParams.get('tag');
  const minutes = Number(searchParams.get('minutes') || 30);

  if (!tag) {
    return NextResponse.json({ error: 'tag query param is required' }, { status: 400 });
  }

  const data = await getHistoricalData(tag, minutes);

  return NextResponse.json({ tag, points: data });
}
