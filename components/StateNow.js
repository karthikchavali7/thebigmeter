'use client';
import { useFeed, useGlide } from './useLive';
import { clock, fmt } from '@/lib/format';
import styles from './StateNow.module.css';

export default function StateNow({ code, name, first }) {
  const { data } = useFeed('/api/states', 120000, first);
  const s = data?.states?.[code] || first?.states?.[code];
  const at = data?.states?.[code] ? data.at : first?.at;
  const now = useGlide(s?.now ?? null);
  return (
    <div className={styles.box}>
      <p className={styles.now}><span>{name} is using, right now</span><strong>{now == null ? '· · ·' : fmt(Math.round(now))}</strong><span>megawatts</span></p>
      <dl>
        <div><dt>Drawn from the national grid</dt><dd>{s?.imported != null ? `${fmt(s.imported)} MW` : '–'}</dd></div>
        <div><dt>From its own power plants</dt><dd>{s?.own != null ? `${fmt(s.own)} MW` : '–'}</dd></div>
        <div><dt>Last reading</dt><dd>{at ? `${clock(at)} IST` : 'Connecting…'}</dd></div>
      </dl>
    </div>
  );
}
