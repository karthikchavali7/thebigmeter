'use client';
import { useEffect, useRef } from 'react';
import { fmt } from '@/lib/format';
import { useGlide } from './useLive';
import styles from './Meter.module.css';

const DRUMS = 9;
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0];

// An old electromechanical house meter, wired to the whole country. The drums count the units (kWh) used
// since the page was opened: live load x time. Drums that turn too fast to read are blurred, as on a real one.
export default function Meter({ mw, co2 }) {
  const load = useGlide(mw);
  const drums = useRef([]);
  const disc = useRef(null);
  const tonnes = useRef(null);
  const live = useRef({ mw: null, co2: 0 });
  live.current = { mw, co2 };

  useEffect(() => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf;
    let units = 0;
    let gas = 0;
    let angle = 0;
    let prev = performance.now();
    let drawn = 0;
    const frame = (t) => {
      const dt = Math.min(5, (t - prev) / 1000);
      prev = t;
      const { mw: m, co2: c } = live.current;
      if (m) {
        const perSecond = m / 3.6;
        units += perSecond * dt;
        gas += c * dt;
        if (!calm || t - drawn > 1000) {
          drawn = t;
          drums.current.forEach((el, i) => {
            if (!el) return;
            const place = 10 ** (DRUMS - 1 - i);
            const speed = perSecond / place;
            let pos = (units / place) % 10;
            // Slow drums rest on a digit and roll over only as the drum to their right passes nine.
            if (calm || speed < 1) {
              const whole = Math.floor(pos);
              const part = pos - whole;
              pos = calm ? whole : whole + Math.max(0, (part - 0.9) * 10);
            }
            el.style.transform = `translateY(${(-pos / DIGITS.length) * 100}%)`;
            el.dataset.fast = !calm && speed > 5 ? '1' : '0';
          });
          if (tonnes.current) tonnes.current.textContent = fmt(Math.floor(gas));
        }
        if (!calm) {
          angle = (angle + dt * (m / 230000) * 190) % 360;
          if (disc.current) disc.current.style.backgroundPositionX = `${(-angle / 360) * 520}px`;
        }
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <figure className={styles.meter}>
      <div className={styles.screws} aria-hidden="true"><i /><i /></div>
      <div className={styles.glass}>
        <p className={styles.plate}><span>SINGLE NATION, ONE GRID</span><span>50 Hz</span></p>
        <p className={styles.caption}>India is using, right now</p>
        <p className={styles.load}>
          <strong>{load == null ? '· · ·' : fmt(Math.round(load))}</strong> <span>megawatts</span>
        </p>
        <div className={styles.drums} aria-hidden="true">
          {Array.from({ length: DRUMS }, (_, i) => (
            <div key={i} className={`${styles.drum} ${i >= DRUMS - 4 ? styles.red : ''}`}>
              <div ref={(el) => { drums.current[i] = el; }} className={styles.roll}>
                {DIGITS.map((d, j) => <b key={j}>{d}</b>)}
              </div>
            </div>
          ))}
          <em>kWh</em>
        </div>
        <p className={styles.under}>units used across India since you opened this page</p>
        <div className={styles.slot} aria-hidden="true"><div ref={disc} className={styles.disc} /></div>
        <p className={styles.co2}>
          In that time, coal and gas plants gave off about <b ref={tonnes}>0</b> tonnes of CO₂.
        </p>
      </div>
      <div className={styles.terminal} aria-hidden="true"><i /><i /><i /><i /></div>
    </figure>
  );
}
