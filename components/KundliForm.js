'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import styles from './KundliForm.module.css';

export default function KundliForm({ states, defaults = {} }) {
  const router = useRouter();
  const [name, setName] = useState(defaults.name || '');
  const [date, setDate] = useState(defaults.date || '');
  const [state, setState] = useState(defaults.state || '');
  const [busy, setBusy] = useState(false);
  const today = new Date().toISOString().slice(0, 10);

  function submit(e) {
    e.preventDefault();
    if (!date || !state) return;
    setBusy(true);
    const clean = name.replace(/[^\p{L}\p{M} .'-]/gu, '').trim().slice(0, 24);
    router.push(`/k/${state}/${date}${clean ? `/${encodeURIComponent(clean)}` : ''}`);
  }

  return (
    <form className={styles.form} onSubmit={submit}>
      <div className={styles.head}>
        <span className="mono">FORM BK-1</span>
        <span className="mono">Fill in block letters, or don&apos;t</span>
      </div>
      <label className={styles.row}>
        <span className={styles.label}>Name <em>(optional)</em></span>
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={24} placeholder="Priya" autoComplete="given-name" />
      </label>
      <label className={styles.row}>
        <span className={styles.label}>Date of birth</span>
        <input type="date" required value={date} min="1920-01-01" max={today} onChange={(e) => setDate(e.target.value)} />
      </label>
      <label className={styles.row}>
        <span className={styles.label}>Home state</span>
        <select required value={state} onChange={(e) => setState(e.target.value)}>
          <option value="" disabled>Choose your state</option>
          {states.map((s) => (
            <option key={s.code} value={s.code}>{s.name}</option>
          ))}
        </select>
      </label>
      <button className={`btn ${styles.go}`} disabled={busy}>
        {busy ? 'Reading the grid…' : 'Cast my Bijli Kundli →'}
      </button>
      <p className={styles.note}>Nothing you type is stored. Your card lives in its own link.</p>
    </form>
  );
}
