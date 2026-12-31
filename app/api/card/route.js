import { ImageResponse } from 'next/og';
import fs from 'node:fs/promises';
import path from 'node:path';
import KundliChart from '@/components/KundliChart';
import { computeKundli, parseInput, prettyDate } from '@/lib/kundli';
import { cardFacts } from '@/lib/facts';

export const runtime = 'nodejs';

const C = { paper: '#f3ead7', card: '#fbf6ea', ink: '#1f1b3d', ink2: '#4a4566', sindoor: '#c8361b', haldi: '#e3a21a', rule: 'rgba(31,27,61,0.28)' };

let fontsPromise;
function fonts() {
  fontsPromise ||= Promise.all(
    [
      ['Tiro', 'Tiro.ttf', 400, 'normal'],
      ['Tiro', 'TiroItalic.ttf', 400, 'italic'],
      ['Mono', 'PlexMono-Regular.ttf', 400, 'normal'],
      ['Mono', 'PlexMono-SemiBold.ttf', 600, 'normal'],
    ].map(async ([name, file, weight, style]) => ({
      name,
      weight,
      style,
      data: await fs.readFile(path.join(process.cwd(), 'assets/fonts', file)),
    })),
  );
  return fontsPromise;
}

const CACHE = 'public, max-age=86400, s-maxage=31536000, immutable';

export async function GET(req) {
  const sp = new URL(req.url).searchParams;
  const story = sp.get('format') === 'story';
  const input = sp.get('d') ? parseInput({ d: sp.get('d'), s: sp.get('s'), n: sp.get('n') }) : null;
  const k = input && !input.errors ? computeKundli(input) : null;
  const [w, h] = story ? [1080, 1920] : [1200, 630];
  const el = k ? (story ? <Story k={k} /> : <Wide k={k} />) : <Intro />;
  return new ImageResponse(el, { width: w, height: h, fonts: await fonts(), headers: { 'Cache-Control': CACHE } });
}

const Frame = ({ children, pad = 28 }) => (
  <div style={{ width: '100%', height: '100%', display: 'flex', background: C.paper, padding: pad, fontFamily: 'Mono', color: C.ink }}>
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: C.card, border: `3px solid ${C.ink}`, boxShadow: `14px 14px 0 rgba(31,27,61,0.14)` }}>
      {children}
    </div>
  </div>
);

const Stamp = ({ size = 18 }) => (
  <div style={{ display: 'flex', border: `3px solid ${C.sindoor}`, color: C.sindoor, borderRadius: 8, padding: '4px 14px', fontSize: size, fontWeight: 600, letterSpacing: 3, transform: 'rotate(-4deg)', opacity: 0.9 }}>
    REAL GRID DATA
  </div>
);

function Wide({ k }) {
  const facts = cardFacts(k).slice(0, 3);
  return (
    <Frame>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 26px', borderBottom: `3px solid ${C.ink}`, fontSize: 18, letterSpacing: 2 }}>
        <span>WATTSTROLOGY</span>
        <span>{k.state.name.toUpperCase()}</span>
      </div>
      <div style={{ flex: 1, display: 'flex' }}>
        <div style={{ width: 400, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', borderRight: `2px dashed ${C.rule}`, padding: 20 }}>
          <KundliChart size={210} month={Number(k.date.slice(5, 7))} />
          <div style={{ fontFamily: 'Tiro', fontSize: 50, marginTop: 14, lineHeight: 1 }}>{k.rashi.name}</div>
          <div style={{ fontFamily: 'Tiro', fontStyle: 'italic', fontSize: 26, color: C.sindoor, marginTop: 6 }}>{k.rashi.title}</div>
        </div>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '10px 34px' }}>
          <div style={{ display: 'flex', fontSize: 20, color: C.ink2, marginBottom: 6 }}>
            {k.name ? `${k.name}, born ${prettyDate(k.date)}` : `Born ${prettyDate(k.date)}`}
          </div>
          {facts.map((f, i) => (
            <div key={f.label} style={{ display: 'flex', flexDirection: 'column', padding: '10px 0', borderBottom: i < facts.length - 1 ? `2px dashed ${C.rule}` : 'none' }}>
              <span style={{ fontSize: 15, letterSpacing: 2, color: C.ink2 }}>{f.label.toUpperCase()}</span>
              <span style={{ fontSize: 38, fontWeight: 600, color: i === 0 ? C.sindoor : C.ink, lineHeight: 1.15 }}>{f.big}</span>
            </div>
          ))}
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 26px', borderTop: `3px solid ${C.ink}`, fontSize: 18 }}>
        <Stamp />
        <span style={{ color: C.ink2 }}>What&apos;s your power sign?</span>
      </div>
    </Frame>
  );
}

function Story({ k }) {
  const facts = cardFacts(k);
  return (
    <Frame pad={48}>
      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '18px 34px', borderBottom: `3px solid ${C.ink}`, fontSize: 26, letterSpacing: 3 }}>
        <span>WATTSTROLOGY</span>
        <span>{k.state.code}</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '40px 40px 26px', borderBottom: `2px dashed ${C.rule}` }}>
        <div style={{ display: 'flex', fontSize: 28, color: C.ink2, marginBottom: 26 }}>
          {k.name ? `${k.name} · ${prettyDate(k.date)}` : prettyDate(k.date)}
        </div>
        <KundliChart size={420} month={Number(k.date.slice(5, 7))} />
        <div style={{ fontFamily: 'Tiro', fontSize: 92, marginTop: 26, lineHeight: 1 }}>{k.rashi.name}</div>
        <div style={{ fontFamily: 'Tiro', fontStyle: 'italic', fontSize: 44, color: C.sindoor, marginTop: 10 }}>{k.rashi.title}</div>
        <div style={{ display: 'flex', fontSize: 28, marginTop: 16, textAlign: 'center' }}>{k.rashi.trait}</div>
      </div>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 52px' }}>
        {facts.map((f, i) => (
          <div key={f.label} style={{ display: 'flex', flexDirection: 'column', padding: '18px 0', borderBottom: i < facts.length - 1 ? `2px dashed ${C.rule}` : 'none' }}>
            <span style={{ fontSize: 22, letterSpacing: 3, color: C.ink2 }}>{f.label.toUpperCase()}</span>
            <span style={{ fontSize: 54, fontWeight: 600, color: i === 0 ? C.sindoor : C.ink, lineHeight: 1.15 }}>{f.big}</span>
            <span style={{ fontSize: 24, color: C.ink, marginTop: 4 }}>{f.small}</span>
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '22px 34px', borderTop: `3px solid ${C.ink}`, fontSize: 26 }}>
        <Stamp size={24} />
        <span>Read yours · Wattstrology</span>
      </div>
    </Frame>
  );
}

function Intro() {
  return (
    <Frame>
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', padding: '0 60px', gap: 56 }}>
        <KundliChart size={330} month={6} />
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
          <Stamp />
          <div style={{ fontFamily: 'Tiro', fontSize: 92, color: C.sindoor, marginTop: 26, lineHeight: 1 }}>Wattstrology</div>
          <div style={{ fontFamily: 'Tiro', fontStyle: 'italic', fontSize: 36, marginTop: 10 }}>Your electricity horoscope</div>
          <div style={{ display: 'flex', fontSize: 24, color: C.ink2, marginTop: 24, lineHeight: 1.4 }}>
            Your birthday, your state, and the real story of the power that lit up your life.
          </div>
        </div>
      </div>
    </Frame>
  );
}
