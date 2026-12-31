import { ImageResponse } from 'next/og';
import fs from 'node:fs/promises';
import path from 'node:path';
import { getNation } from '@/lib/live';
import { clock, fmt } from '@/lib/format';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 30;

// Link preview: the load at the moment the link was shared, stamped with its time.
export async function GET() {
  const font = (f) => fs.readFile(path.join(process.cwd(), 'assets/fonts', f));
  const [tiro, mono, nation] = await Promise.all([font('Tiro.ttf'), font('PlexMono-SemiBold.ttf'), getNation().catch(() => null)]);
  const digits = nation ? fmt(nation.mw.demand) : null;
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', background: '#2b3b35', padding: 36, fontFamily: 'Tiro', color: '#1b1f1c' }}>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#fbf6ea', border: '10px solid #d9cfb6', borderRadius: 26 }}>
          <div style={{ fontSize: 46 }}>{digits ? 'India is using, right now' : 'How much electricity is India using?'}</div>
          {digits ? (
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, margin: '26px 0 22px' }}>
              {[...digits].map((c, i) => c === ',' ? (
                <div key={i} style={{ display: 'flex', fontSize: 80, fontFamily: 'Mono' }}>,</div>
              ) : (
                <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 106, height: 150, background: '#1d1b22', color: '#f7f1e2', borderRadius: 8, fontFamily: 'Mono', fontSize: 104 }}>{c}</div>
              ))}
            </div>
          ) : null}
          <div style={{ display: 'flex', fontSize: 40 }}>{digits ? `megawatts of electricity, at ${clock(nation.at)} IST` : 'Watch the meter run live'}</div>
          <div style={{ display: 'flex', fontSize: 58, color: '#c8361b', marginTop: 34 }}>The Big Meter</div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [{ name: 'Tiro', data: tiro }, { name: 'Mono', data: mono, weight: 600 }],
      headers: { 'Cache-Control': 'public, max-age=60, s-maxage=300, stale-while-revalidate=3600' },
    },
  );
}
