import { SOURCES } from '@/lib/sources';
import styles from './about.module.css';

export const metadata = {
  title: 'Where the numbers come from',
  description: 'The government sources behind The Big Meter, how often each figure is read, and how harmful each power source is.',
  alternates: { canonical: '/about' },
};

export default function About() {
  return (
    <main className={`wrap ${styles.page}`}>
      <h1 className="display">Where the numbers come from</h1>
      <p className={styles.lede}>
        The live figures are published by the Government of India. We read them, share one reading with everyone who is
        watching, and show the time it was taken.
      </p>

      <h2 className="display">What is live</h2>
      <dl className={styles.list}>
        <dt>National load and generation by source</dt>
        <dd>From <a href="https://meritindia.in/">MERIT India</a>. We take a new reading about once a minute. Solar and wind arrive as one combined figure.</dd>
        <dt>State load and imports</dt>
        <dd>Also from MERIT India, about every two minutes. A state&apos;s imports are everything it draws from the grid, including its share of central power stations. Ladakh, Lakshadweep, Andaman and Nicobar, and Dadra and Nagar Haveli and Daman and Diu are left blank because we have no reliable reading for them.</dd>
        <dt>Each state&apos;s generation by source</dt>
        <dd>This one is not live, because no live version is published. It covers the latest 12 months in <a href="https://ember-energy.org/data/india-electricity-data/">Ember&apos;s India electricity data</a> (CC BY 4.0) and counts plants located in the state, wherever their power goes. The states add up to 99.9% of Ember&apos;s national total.</dd>
        <dt>Power shortage</dt>
        <dd>From <a href="https://vidyutpravah.in/">Vidyut Pravah</a>, which also gives the comparison with this time yesterday and the exchange price. The shortage is yesterday&apos;s figure, reported by the states, not a live one.</dd>
      </dl>

      <h2 className="display">What we work out</h2>
      <dl className={styles.list}>
        <dt>Units since you opened the page</dt>
        <dd>The latest national load multiplied by the time that has passed. One unit is one kilowatt-hour. The load is only re-read once a minute, so between readings the drums assume it holds steady.</dd>
        <dt>Tonnes of CO₂</dt>
        <dd>An estimate: live coal and gas output multiplied by the life-cycle figures below. &quot;Coal&quot; is what the source calls thermal, which includes lignite.</dd>
      </dl>

      <h2 className="display">How harmful is each source?</h2>
      <p>Grams of CO₂-equivalent per unit over a plant&apos;s whole life, from building it to taking it down. World median values from the IPCC&apos;s Fifth Assessment Report (2014), Working Group III, Annex III.</p>
      <table className={styles.table}>
        <thead><tr><th>Source</th><th>CO₂ per unit</th><th>Other effects</th></tr></thead>
        <tbody>{SOURCES.map((s) => <tr key={s.key}><td>{s.label}</td><td>{s.co2}</td><td>{s.note}</td></tr>)}</tbody>
      </table>

      <h2 className="display">What nobody publishes</h2>
      <p>There is no open, countrywide feed of electricity use or generation by district or city, or of local power cuts. We would rather leave them out than show a guess.</p>

      <p className={styles.small}>
        State boundaries: <a href="https://github.com/datameet/maps">DataMeet India community</a>, CC BY 4.0, simplified.
        The Big Meter is an independent project and is not connected to the Government of India or any power company. Do
        not use it for grid operations or safety decisions.
      </p>
    </main>
  );
}
