'use client';
import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { SOURCES } from '@/lib/sources';
import { fmt } from '@/lib/format';
import { useGlide } from './useLive';
import styles from './Gauges.module.css';

const FULL = { thermal: 250, hydro: 50, solarWind: 150, nuclear: 10, gas: 25, other: 20 }; // end of each dial, GW
const SWEEP = 240;
const at = (deg, r) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [Math.round((100 + r * Math.cos(a)) * 100) / 100, Math.round((100 + r * Math.sin(a)) * 100) / 100];
};
const arc = (a, b, r) => `M${at(a, r)} A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${at(b, r)}`;

function Gauge({ source, mw, share }) {
  const needle = useRef(null);
  const full = FULL[source.key];
  const shown = useGlide(mw, 1200);
  const turn = -SWEEP / 2 + Math.min(1, Math.max(0, (mw ?? 0) / 1000 / full)) * SWEEP;
  useEffect(() => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const t = gsap.to(needle.current, { rotation: turn, svgOrigin: '100 100', duration: calm ? 0 : 1.8, ease: 'elastic.out(1, 0.55)' });
    return () => t.kill();
  }, [turn]);
  return (
    <article className={styles.gauge}>
      <svg viewBox="0 0 200 172" aria-hidden="true">
        <circle cx="100" cy="100" r="96" fill="#111a16" />
        <circle cx="100" cy="100" r="88" fill="#f3ecdb" />
        <path d={arc(-SWEEP / 2, SWEEP / 2, 74)} fill="none" stroke="#1b1f1c" strokeWidth="1.5" />
        <path d={arc(-SWEEP / 2, Math.max(turn, -SWEEP / 2 + 0.5), 69)} fill="none" stroke={source.color} strokeWidth="9" />
        {Array.from({ length: 26 }, (_, i) => {
          const d = -SWEEP / 2 + (i / 25) * SWEEP;
          const [x1, y1] = at(d, 74);
          const [x2, y2] = at(d, i % 5 ? 79 : 84);
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#1b1f1c" strokeWidth={i % 5 ? 0.9 : 2} />;
        })}
        {Array.from({ length: 6 }, (_, i) => {
          const [x, y] = at(-SWEEP / 2 + (i / 5) * SWEEP, 53);
          return <text key={i} x={x} y={y + 4} textAnchor="middle" className={styles.tick}>{(full / 5) * i}</text>;
        })}
        <text x="100" y="134" textAnchor="middle" className={styles.unit}>GW</text>
        <g ref={needle}>
          <path d="M97.6 116 L99.2 30 L100.8 30 L102.4 116 Z" fill="#c8361b" />
        </g>
        <circle cx="100" cy="100" r="8" fill="#1b1f1c" />
        <circle cx="100" cy="100" r="2.6" fill="#c9a765" />
      </svg>
      <div className={styles.text}>
        <h3><i style={{ background: source.color }} />{source.label}</h3>
        <p className={styles.now}>{shown == null ? '–' : fmt(Math.round(shown))} <small>MW, {share.toFixed(1)}%</small></p>
        <div className={styles.harm}>
          <span>CO₂ per unit</span><b>{source.co2}</b>
          <div><i style={{ width: source.g ? `${Math.max(1.5, (source.g / 820) * 100)}%` : 0 }} /></div>
        </div>
        <p className={styles.note}>{source.note}</p>
      </div>
    </article>
  );
}

export default function Gauges({ mw }) {
  const total = mw ? SOURCES.reduce((a, s) => a + Math.max(0, mw[s.key] || 0), 0) : 0;
  const share = (s) => (total ? (Math.max(0, mw[s.key] || 0) / total) * 100 : 0);
  const shown = useGlide(total || null, 1200);
  return (
    <>
      <div className={styles.grid}>
        {SOURCES.map((s) => <Gauge key={s.key} source={s} mw={mw?.[s.key] ?? null} share={share(s)} />)}
      </div>
      <div className={styles.bus}>
        <div className={styles.strip} aria-hidden="true">
          {SOURCES.map((s) => <i key={s.key} style={{ flexGrow: share(s) || 0.001, background: s.color }} />)}
        </div>
        <p><span>All sources together</span><b>{shown == null ? '–' : `${fmt(Math.round(shown))} MW`}</b></p>
      </div>
    </>
  );
}
