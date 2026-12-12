import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const headers = { 'User-Agent': 'Mozilla/5.0' };
    const [drwRes, infoRes] = await Promise.all([
      fetch('https://map.amap.com/service/subway?srhdata=1100_drw_beijing.json', {
        headers,
        cache: 'no-store',
      }),
      fetch('https://map.amap.com/service/subway?srhdata=1100_info_beijing.json', {
        headers,
        cache: 'no-store',
      }),
    ]);

    if (!drwRes.ok || !infoRes.ok) {
      throw new Error(`Upstream HTTP ${drwRes.status}/${infoRes.status}`);
    }

    const [drw, info] = await Promise.all([drwRes.json(), infoRes.json()]);
    return NextResponse.json(
      {
        source: 'amap-live',
        fetchedAt: new Date().toISOString(),
        drw,
        info,
      },
      {
        headers: {
          'Cache-Control': 'no-store, max-age=0',
        },
      }
    );
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 502 });
  }
}
