import { SOURCE_INFO } from '@/lib/sources';
import styles from './PowerMix.module.css';

// A stacked strip of where the power comes from, then each source with its life-cycle CO2 per unit.
export default function PowerMix({ mix, place, period }) {
  const parts = SOURCE_INFO.map((s) => ({ ...s, pct: mix[s.key] || 0 })).filter((s) => s.pct > 0);
  const shown = parts.reduce((a, s) => a + s.pct, 0);
  const other = Math.max(0, Math.round((100 - shown) * 10) / 10);
  const maxG = SOURCE_INFO[0].gco2;
  return (
    <div className={styles.box}>
      <div className={styles.strip} role="img" aria-label={`${place} power mix: ${parts.map((p) => `${p.label} ${Math.round(p.pct)}%`).join(', ')}`}>
        {parts.map((p) => (
          <div key={p.key} className={styles.seg} style={{ width: `${p.pct}%`, background: p.color }} title={`${p.label} ${p.pct}%`}>
            {p.pct >= 7 ? <span>{p.label} {Math.round(p.pct)}%</span> : null}
          </div>
        ))}
      </div>
      <p className={styles.caption}>
        Where {place}&apos;s power plants got their electricity, {period}.
        {other >= 1 ? ` Other sources: ${other}%.` : ''}
      </p>
      <table className={styles.table}>
        <thead>
          <tr>
            <th scope="col">Source</th>
            <th scope="col">Share</th>
            <th scope="col">CO₂ per unit, life-cycle</th>
          </tr>
        </thead>
        <tbody>
          {SOURCE_INFO.map((s) => (
            <tr key={s.key}>
              <td>
                <span className={styles.dot} style={{ background: s.color }} />
                <b>{s.label}</b> <small>{s.group}</small>
                <div className={styles.note}>{s.note}</div>
              </td>
              <td className="mono">{(mix[s.key] || 0).toFixed(1)}%</td>
              <td>
                {s.gco2 == null ? (
                  <span className="mono">not rated</span>
                ) : (
                  <div className={styles.bar}>
                    <i style={{ width: `${Math.max(1.5, (s.gco2 / maxG) * 100)}%`, background: s.gco2 > 200 ? 'var(--sindoor)' : 'var(--stamp)' }} />
                    <span className="mono">{s.gco2} g</span>
                  </div>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
