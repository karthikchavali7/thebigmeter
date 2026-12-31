import { DATA_RANGE, MIX_PERIOD, prettyDate } from '@/lib/kundli';
import { SOURCE_INFO } from '@/lib/sources';
import styles from './about.module.css';

export const metadata = { title: 'How it works · Wattstrology' };

export default function About() {
  return (
    <main className={`wrap ${styles.page}`}>
      <h1 className="display">How your power chart is read</h1>
      <p className={styles.lede}>
        The Power Sign is a joke with a real fact inside it. Everything else on the card is measured data from public
        sources, worked out the same way for everyone.
      </p>

      <h2 className="display">The four numbers</h2>
      <dl className={styles.list}>
        <dt>The year you were born</dt>
        <dd>
          Electricity used per person in India that year, from the World Bank (indicator EG.USE.ELEC.KH.PC). The series
          starts in 1990, so anyone born earlier is compared with 1990.
        </dd>
        <dt>Your birthday on the grid</dt>
        <dd>
          The electricity your state drew from the grid on that date, in million units (1 unit = 1 kWh). These are
          Grid-India&apos;s daily Power Supply Position reports, collected and checked by researchers at the University
          of Reading and published on Zenodo. They run from {prettyDate(DATA_RANGE.start)} to{' '}
          {prettyDate(DATA_RANGE.end)}. If you were born inside that range we show the day itself. If not, we show your
          most recent birthday in the data and compare it with the same date in 2013. The ceiling fans assume a 75 W fan
          running for 24 hours, which uses 1.8 units.
        </dd>
        <dt>How your state makes power</dt>
        <dd>
          Ember&apos;s monthly India data, {MIX_PERIOD}, for the power plants located in each state. A state can use far
          more power than it makes (Delhi) or far less (Chhattisgarh), because electricity moves between states over the
          national grid. &quot;Thermal&quot; means coal, lignite, gas and other fossil fuels.
        </dd>
        <dt>Power rank</dt>
        <dd>Each state&apos;s total electricity use in the last full year of daily data, from the same Grid-India figures.</dd>
      </dl>

      <h2 className="display">How harmful is each source?</h2>
      <p>
        Figures are life-cycle emissions per unit of electricity: building the plant, mining or growing its fuel, running
        it and taking it down. They are median values from the IPCC&apos;s Fifth Assessment Report (2014), Annex III.
      </p>
      <table className={styles.table}>
        <thead>
          <tr><th>Source</th><th>g CO₂ per unit</th><th>Other effects</th></tr>
        </thead>
        <tbody>
          {SOURCE_INFO.map((s) => (
            <tr key={s.key}><td>{s.label}</td><td className="mono">{s.gco2 ?? 'not rated'}</td><td>{s.note}</td></tr>
          ))}
        </tbody>
      </table>

      <h2 className="display">What we don&apos;t have</h2>
      <p>
        India does not publish electricity use by district or city in one open dataset, so cards stop at the state. Delhi
        is the only big metro with its own grid figures, because it is counted as a state. Jharkhand and West Bengal share
        the Damodar Valley Corporation&apos;s plants and customers, so we don&apos;t show a made-vs-used figure for them.
        Andhra Pradesh figures before June 2014 include Telangana, so its comparisons start in 2015.
      </p>

      <h2 className="display">Sources and licences</h2>
      <ul className={styles.sources}>
        <li>
          Daily state demand: Grid-India (formerly POSOCO) reports, via &quot;Daily electricity demand data for Indian
          states (2014–2024)&quot;, Zenodo record 14983362, CC BY 4.0.{' '}
          <a href="https://zenodo.org/records/14983362">zenodo.org/records/14983362</a>
        </li>
        <li>
          Generation mix and emissions: Ember, India Electricity Data, CC BY 4.0.{' '}
          <a href="https://ember-energy.org/data/india-electricity-data/">ember-energy.org</a>
        </li>
        <li>
          Electricity use per person: World Bank, World Development Indicators, CC BY 4.0.{' '}
          <a href="https://data.worldbank.org/indicator/EG.USE.ELEC.KH.PC?locations=IN">data.worldbank.org</a>
        </li>
        <li>Life-cycle emissions: IPCC AR5 Working Group III, Annex III (2014).</li>
      </ul>
      <p className={styles.small}>
        Wattstrology is an independent project. It is not made by or connected to Grid-India, Ember, the World Bank or any
        government body. Nothing you type is stored on a server; a card exists only as its link.
      </p>
    </main>
  );
}
