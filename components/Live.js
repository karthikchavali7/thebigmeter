'use client';
import { useEffect, useState } from 'react';
import Meter from './Meter';
import FaceOff from './FaceOff';
import Board from './Board';
import Gauges from './Gauges';
import { useFeed, useGlide } from './useLive';
import { clock, fmt } from '@/lib/format';
import { co2PerSecond, SOURCES } from '@/lib/sources';
import { STATE_NAMES } from '@/lib/states.mjs';
import styles from './Live.module.css';

// Counts up from the last reading, so it is plain how fresh the numbers are.
function Reading({ feed }) {
  const [now, setNow] = useState(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  if (!feed.data || !now) return <p className={styles.reading}>Connecting to the national feed…</p>;
  const age = Math.max(0, Math.round((now - Date.parse(feed.data.at)) / 1000));
  return (
    <p className={styles.reading}>
      <i data-old={age > 300 ? '1' : '0'} />
      {age < 120 ? `Read ${age} seconds ago` : `Last reading ${clock(feed.data.at)} IST`}{feed.failed ? ', source not answering' : ', updates by itself'}
    </p>
  );
}

export default function Live() {
  const nation = useFeed('/api/live', 60000);
  const regions = useFeed('/api/states', 120000);
  const lack = useFeed('/api/shortage', 1800000);
  const [copied, setCopied] = useState(false);
  const mw = nation.data?.mw;
  const load = useGlide(mw?.demand ?? null);
  const day = nation.data?.day;
  const diff = day ? day.nowGw - day.yesterdayGw : 0;
  const made = mw ? SOURCES.reduce((a, s) => a + Math.max(0, mw[s.key] || 0), 0) : 0;
  const coal = made ? Math.round((mw.thermal / made) * 100) : null;
  const clean = made ? Math.round(((mw.solarWind || 0) / made) * 100) : null;
  const short = Object.entries(lack.data?.states || {}).filter(([, s]) => s.mu > 0).sort((a, b) => b[1].pct - a[1].pct);
  const heard = Object.keys(lack.data?.states || {}).length;

  async function share() {
    const url = window.location.href;
    const text = mw ? `India is using ${fmt(Math.round(mw.demand / 1000))} GW of electricity right now. Watch the meter run:` : 'Watch India’s electricity meter run live:';
    try {
      if (navigator.share) await navigator.share({ text, url });
      else {
        await navigator.clipboard.writeText(`${text} ${url}`);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch { /* the share sheet was closed */ }
  }

  return (
    <>
      <Board feed={regions.data} failed={regions.failed} shortage={lack.data?.at ? lack.data.states : null}>
        <h1 className={styles.now}>
          <span>India is using, right now</span>
          <strong>{load == null ? '· · ·' : fmt(Math.round(load))}</strong>
          <em>megawatts</em>
        </h1>
        <ul className={styles.facts}>
          {day ? <li>{diff === 0 ? 'Same as at this time yesterday' : `${fmt(Math.abs(diff))} GW ${diff > 0 ? 'more' : 'less'} than at this time yesterday`}</li> : null}
          {coal != null ? <li>Coal is making {coal}%, solar and wind {clean}%</li> : null}
          {mw ? <li>Enough for {fmt(Math.round((mw.demand * 1e6) / 75 / 1e7))} crore ceiling fans</li> : null}
          {day?.price ? <li>₹{day.price.toFixed(2)} a unit on the power exchange</li> : null}
        </ul>
        <button type="button" className="btn" onClick={share}>{copied ? 'Link copied' : 'Share it live'}</button>
        <Reading feed={nation} />
      </Board>

      <section className={`wrap ${styles.section}`}>
        <h2 className="display">What is making it</h2>
        <p className={styles.sub}>
          Live output from every source in the country, and how much CO₂ each one adds to the air for every unit it makes.
          Each dial has its own scale. The total runs a little above what India is using, because plants and power lines use some themselves.
        </p>
        <Gauges mw={mw} />
      </section>

      <section className={`wrap ${styles.section} ${styles.pair}`}>
        <div>
          <h2 className="display">Since you got here</h2>
          <p className={styles.sub}>
            Every fan, factory, metro train and phone charger on the national grid, running through one house meter.
          </p>
        </div>
        <Meter mw={mw?.demand ?? null} co2={mw ? co2PerSecond(mw) : 0} />
      </section>

      <section className={`wrap ${styles.section}`}>
        <h2 className="display">State vs state</h2>
        <p className={styles.sub}>Two states, one live tug of war. Settle an argument.</p>
        <FaceOff states={regions.data?.states} />
      </section>

      <section className={`wrap ${styles.section}`}>
        <h2 className="display">Who ran short yesterday</h2>
        <p className={styles.sub}>
          Electricity that states needed but could not get, as they reported it. It does not count local faults or a
          transformer blowing on your street: nobody publishes those for the whole country.
        </p>
        {lack.data?.at ? (
          short.length ? (
            <ul className={styles.short}>
              {short.map(([c, s]) => (
                <li key={c}>
                  <span>{STATE_NAMES[c]}</span>
                  <i><b style={{ width: `${Math.max(1.5, (s.pct / Math.max(...short.map(([, x]) => x.pct))) * 100)}%` }} /></i>
                  <em>{s.pct.toFixed(1)}% short, {fmt(s.mu * 10)} lakh units</em>
                </li>
              ))}
            </ul>
          ) : <p>{heard >= 32 ? 'No state reported a shortage yesterday.' : 'No shortage in the states read so far.'}</p>
        ) : <p>The shortage figures are being collected. This can take a few minutes.</p>}
        {lack.data?.at && heard < 32 ? <p className={styles.stampline}>{heard} of 32 states read so far.</p> : null}
      </section>
    </>
  );
}
