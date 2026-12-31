'use client';
import { useState } from 'react';
import { STATE_NAMES } from '@/lib/states.mjs';
import { fmt } from '@/lib/format';
import { useGlide } from './useLive';
import styles from './FaceOff.module.css';

function verdict(a, b, na, nb) {
  const [hi, lo, nh, nl] = a >= b ? [a, b, na, nb] : [b, a, nb, na];
  const r = hi / lo;
  if (r < 1.03) return `${na} and ${nb} are neck and neck.`;
  if (r < 1.95) return `${nh} is using ${Math.round((r - 1) * 100)}% more than ${nl}.`;
  return `${nh} is using ${r < 10 ? r.toFixed(1).replace('.0', '') : fmt(Math.round(r))} times as much as ${nl}.`;
}

export default function FaceOff({ states }) {
  const [a, setA] = useState('MH');
  const [b, setB] = useState('DL');
  const [copied, setCopied] = useState(false);
  const va = states?.[a]?.now ?? null;
  const vb = states?.[b]?.now ?? null;
  const ga = useGlide(va, 900);
  const gb = useGlide(vb, 900);
  const ready = va && vb && a !== b;
  const line = ready ? verdict(va, vb, STATE_NAMES[a], STATE_NAMES[b]) : a === b ? 'Pick two different states.' : states ? `No live reading for ${STATE_NAMES[va ? b : a]} at the moment.` : 'Waiting for live readings.';

  async function share() {
    const url = `${window.location.origin}/`;
    const text = `${line} That's live electricity use, right now:`;
    try {
      if (navigator.share) await navigator.share({ text, url });
      else {
        await navigator.clipboard.writeText(`${text} ${url}`);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch { /* the share sheet was closed */ }
  }
  const side = (code, set, g, label) => (
    <div className={styles.side}>
      <select aria-label={label} value={code} onChange={(e) => set(e.target.value)}>
        {Object.entries(STATE_NAMES).map(([c, n]) => <option key={c} value={c}>{n}</option>)}
      </select>
      <p><strong>{g == null ? '–' : fmt(Math.round(g))}</strong> MW</p>
    </div>
  );
  return (
    <div className={styles.box}>
      <div className={styles.row}>
        {side(a, setA, ga, 'First state')}
        <span className="display">vs</span>
        {side(b, setB, gb, 'Second state')}
      </div>
      <div className={styles.rope} aria-hidden="true">
        <i style={{ flexGrow: ready ? va : 1 }} />
        <b style={{ flexGrow: ready ? vb : 1 }} />
      </div>
      <div className={styles.end}>
        <p className={`display ${styles.verdict}`} aria-live="polite">{line}</p>
        {ready ? <button type="button" className="btn light" onClick={share}>{copied ? 'Copied' : 'Share this'}</button> : null}
      </div>
    </div>
  );
}
