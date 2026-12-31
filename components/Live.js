'use client';
import { useState } from 'react';
import Meter from './Meter';
import FaceOff from './FaceOff';
import HeatMap from './HeatMap';
import SourceTable from './SourceTable';
import { useFeed } from './useLive';
import { clock, fmt } from '@/lib/format';
import { co2PerSecond, SOURCES } from '@/lib/sources';
import { STATE_NAMES } from '@/lib/states.mjs';
import styles from './Live.module.css';

export default function Live() {
  const nation = useFeed('/api/live', 60000);
  const regions = useFeed('/api/states', 120000);
  const lack = useFeed('/api/shortage', 1800000);
  const [copied, setCopied] = useState(false);
  const mw = nation.data?.mw;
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
      <section className={`wrap ${styles.hero}`}>
        <div className={styles.copy}>
          <h1 className="display">One meter for all of India</h1>
          <p className={styles.lede}>
            Every fan, factory, metro train and phone charger on the national grid, added up and running live in front of you.
          </p>
          <ul className={styles.facts}>
            {day ? (
              <li>{diff === 0 ? 'The load is the same as at this time yesterday.' : `That is ${fmt(Math.abs(diff))} GW ${diff > 0 ? 'more' : 'less'} than at this time yesterday.`}</li>
            ) : null}
            {coal != null ? <li>Coal is making {coal}% of it. Solar and wind are making {clean}%.</li> : null}
            {mw ? <li>It could run {fmt(Math.round((mw.demand * 1e6) / 75 / 1e7))} crore ceiling fans at once.</li> : null}
            {day?.price ? <li>Power is trading at ₹{day.price.toFixed(2)} a unit on the exchange.</li> : null}
          </ul>
          <div className={styles.actions}>
            <button type="button" className="btn" onClick={share}>{copied ? 'Link copied' : 'Share the live meter'}</button>
            <a href="#map">See your state</a>
          </div>
          <p className={styles.stampline}>
            {nation.data
              ? `Last reading ${clock(nation.data.at)} IST. ${nation.failed ? 'The source is not answering, so this is the latest one we have.' : 'Updates by itself.'}`
              : nation.failed ? 'The government feed is not answering. We keep trying.' : 'Reading the meter…'}
          </p>
        </div>
        <Meter mw={mw?.demand ?? null} co2={mw ? co2PerSecond(mw) : 0} />
      </section>

      <section className={`wrap ${styles.section}`}>
        <h2 className="display">What is making it</h2>
        <p className={styles.sub}>
          Live output from every source in the country, and how much CO₂ each one adds to the air for every unit it makes. The total runs a little above what India is using, because plants and power lines use some themselves.
        </p>
        <SourceTable mw={mw} />
      </section>

      <section className={`wrap ${styles.section}`} id="map">
        <h2 className="display">State by state</h2>
        <p className={styles.sub}>
          Tap a state to zoom in and see what it uses and what its power plants run on, or choose one from the menu.
          {regions.data ? ` State readings from ${clock(regions.data.at)} IST.` : ''}
        </p>
        <HeatMap feed={regions.data} failed={regions.failed} shortage={lack.data?.states} />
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
        {lack.data ? (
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
        {lack.data && heard < 32 ? <p className={styles.stampline}>{heard} of 32 states read so far.</p> : null}
      </section>
    </>
  );
}
