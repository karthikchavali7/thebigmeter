import { SOURCES } from '@/lib/sources';
import { fmt } from '@/lib/format';
import styles from './SourceTable.module.css';

export default function SourceTable({ mw }) {
  const total = mw ? SOURCES.reduce((a, s) => a + Math.max(0, mw[s.key] || 0), 0) : 0;
  const share = (s) => (total ? (Math.max(0, mw[s.key] || 0) / total) * 100 : 0);
  return (
    <div>
      <div className={styles.strip} aria-hidden="true">
        {SOURCES.map((s) => (
          <div key={s.key} style={{ flexGrow: share(s) || 0.001, background: s.color }} title={`${s.label}: ${share(s).toFixed(1)}%`} />
        ))}
      </div>
      <div className={styles.scroll}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th scope="col">Source</th>
              <th scope="col" className={styles.n}>Making now</th>
              <th scope="col" className={styles.n}>Share</th>
              <th scope="col">CO₂ per unit</th>
            </tr>
          </thead>
          <tbody>
            {SOURCES.map((s) => (
              <tr key={s.key}>
                <th scope="row">
                  <i style={{ background: s.color }} />{s.label}
                  <small>{s.note}</small>
                </th>
                <td className={styles.n}>{mw?.[s.key] != null ? `${fmt(mw[s.key])} MW` : '–'}</td>
                <td className={styles.n}>{total ? `${share(s).toFixed(1)}%` : '–'}</td>
                <td className={styles.harm}>
                  <span>{s.co2}</span>
                  {s.g ? <b style={{ width: `${Math.max(2, (s.g / 820) * 100)}%` }} /> : null}
                </td>
              </tr>
            ))}
            <tr className={styles.total}>
              <th scope="row">All of India, all sources</th>
              <td className={styles.n}>{total ? `${fmt(total)} MW` : '–'}</td>
              <td className={styles.n}>{total ? '100%' : '–'}</td>
              <td />
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
