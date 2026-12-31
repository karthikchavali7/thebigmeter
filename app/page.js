import KundliForm from '@/components/KundliForm';
import KundliChart from '@/components/KundliChart';
import PowerMix from '@/components/PowerMix';
import { STATES, MIX_PERIOD, mixFor, RECORD, prettyDate } from '@/lib/kundli';
import { RASHIS } from '@/lib/rashi';
import styles from './home.module.css';

export default function Home() {
  const india = mixFor('India');
  return (
    <main>
      <section className={`wrap ${styles.hero}`}>
        <div className={styles.copy}>
          <p className={styles.kicker}>
            <span className="stamp">Made from real grid data</span>
          </p>
          <h1 className={styles.title}>
            <span className="display">बिजली कुंडली</span>
            <small>Bijli Kundli, your electricity horoscope</small>
          </h1>
          <p className={styles.lede}>
            Every Indian was born into a different grid. Some arrived when a fan was a luxury, some when the
            whole street ran on solar. Tell us your birthday and your state, and we&apos;ll read your power chart.
          </p>
          <ul className={styles.list}>
            <li>Your <b>Bijli Rashi</b>, a power sign for your birth month</li>
            <li>What your state&apos;s grid did <b>on your birthday</b></li>
            <li>How much of your state&apos;s power is <b>coal, solar, wind, hydro or nuclear</b></li>
            <li>A card made for your <b>WhatsApp status</b></li>
          </ul>
        </div>
        <div className={styles.formSide}>
          <KundliForm states={STATES} />
        </div>
      </section>

      <section className={`wrap ${styles.rashis}`}>
        <h2 className="display">The twelve Bijli Rashis</h2>
        <p className={styles.sub}>
          One for each month, named for what India&apos;s grid goes through that time of year. The signs are for fun.
          Every number on your card is real.
        </p>
        <ol className={styles.grid}>
          {RASHIS.map((r, i) => (
            <li key={r.name}>
              <KundliChart size={86} month={i + 1} />
              <div>
                <span className="mono">{new Date(Date.UTC(2000, i, 1)).toLocaleDateString('en-IN', { month: 'short', timeZone: 'UTC' }).toUpperCase()}</span>
                <b>{r.name}</b>
                <small>{r.title}</small>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className={`wrap ${styles.mix}`}>
        <div className={styles.mixHead}>
          <h2 className="display">Where India&apos;s electricity comes from</h2>
          <p className={styles.sub}>
            {Math.round(india.thermal)} of every 100 units come from burning coal and gas. The cleanest sources, wind
            and nuclear, release about 70 times less CO₂ per unit than coal. India&apos;s highest demand in our data
            was {RECORD.gw} GW, on {prettyDate(RECORD.date)}.
          </p>
        </div>
        <PowerMix mix={india} place="India" period={MIX_PERIOD} />
      </section>
    </main>
  );
}
