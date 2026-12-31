import KundliChart from './KundliChart';
import { cardFacts } from '@/lib/facts';
import { prettyDate } from '@/lib/kundli';
import styles from './Card.module.css';

export default function Card({ k }) {
  const facts = cardFacts(k);
  const serial = `BK/${k.state.code}/${k.date.slice(0, 7).replace('-', '/')}`;
  return (
    <article className={styles.card} aria-label="Your Bijli Kundli">
      <header className={styles.top}>
        <span className="mono">{serial}</span>
        <span className="display">बिजली कुंडली</span>
        <span className="mono">{k.state.name.toUpperCase()}</span>
      </header>

      <div className={styles.body}>
        <div className={styles.left}>
          <p className={styles.for}>
            {k.name ? <>Cast for <b>{k.name}</b></> : 'Cast for you'}, born {prettyDate(k.date)}
          </p>
          <div className={styles.chart}>
            <KundliChart size={240} month={Number(k.date.slice(5, 7))} />
          </div>
          <h2 className={`display ${styles.rashi}`}>{k.rashi.name}</h2>
          <p className={styles.title}>{k.rashi.title}</p>
          <p className={styles.trait}>{k.rashi.trait}</p>
          <p className={styles.lucky}><span className="mono">LUCKY APPLIANCE</span> {k.rashi.lucky}</p>
        </div>

        <dl className={styles.facts}>
          {facts.map((f) => (
            <div key={f.label} className={styles.fact}>
              <dt className="mono">{f.label}</dt>
              <dd>
                <strong className="mono">{f.big}</strong>
                <span>{f.small}</span>
              </dd>
            </div>
          ))}
          <p className={styles.gridFact}>{k.rashi.fact}</p>
        </dl>
      </div>

      <footer className={styles.bottom}>
        <span className="stamp">Real grid data</span>
        <span className={styles.src}>Grid-India via Zenodo · Ember · World Bank. The Rashi is for fun.</span>
      </footer>
    </article>
  );
}
