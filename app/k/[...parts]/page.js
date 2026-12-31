import { notFound } from 'next/navigation';
import Card from '@/components/Card';
import ShareBar from '@/components/ShareBar';
import PowerMix from '@/components/PowerMix';
import KundliForm from '@/components/KundliForm';
import { STATES, MIX_PERIOD, DATA_RANGE, computeKundli, parseParts, kundliPath, prettyDate } from '@/lib/kundli';
import { shareText } from '@/lib/facts';
import { siteUrl } from '@/lib/site';
import styles from './k.module.css';

// Every card is built once from fixed data, then served from the CDN cache.
export const revalidate = false;
export const dynamicParams = true;
export function generateStaticParams() {
  return [];
}

function load(params) {
  const input = parseParts(params.parts);
  if (input.errors || params.parts.length > 3) return null;
  return computeKundli(input);
}

const imageQuery = (k) => {
  const q = new URLSearchParams({ d: k.date, s: k.state.code });
  if (k.name) q.set('n', k.name);
  return q.toString();
};

export function generateMetadata({ params }) {
  const k = load(params);
  if (!k) return {};
  const who = k.name ? `${k.name} is` : "I'm";
  const title = `${who} a ${k.rashi.name}, ${k.rashi.title} · Bijli Kundli`;
  const description = k.birthday
    ? `On ${k.name ? 'their' : 'my'} birthday ${k.state.name} used ${k.birthday.mu} million units of electricity. What's your power sign?`
    : 'What is your power sign?';
  const image = `/api/card?${imageQuery(k)}`;
  return {
    title,
    description,
    alternates: { canonical: kundliPath(k) },
    openGraph: { title, description, images: [{ url: image, width: 1200, height: 630 }] },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  };
}

export default function KundliPage({ params }) {
  const k = load(params);
  if (!k) notFound();
  const url = `${siteUrl()}${kundliPath(k)}`;
  const p = k.power;
  const slug = `bijli-kundli-${k.state.code}-${k.date}`.toLowerCase();

  return (
    <main className="wrap">
      <nav className={styles.crumb}>
        <a href="/">← Cast another kundli</a>
      </nav>

      <Card k={k} />
      <ShareBar url={url} text={shareText(k, url)} imagePath={`/api/card?${imageQuery(k)}`} fileName={slug} />

      {p ? (
        <section className={styles.section}>
          <h2 className="display">How {k.state.name} makes its power</h2>
          <p className={styles.sub}>
            {p.selfMade != null && p.selfMade < 60 ? (
              <>
                Power plants inside {k.state.name} make only about <b>{p.selfMade}%</b> of the electricity it uses. The
                rest comes in over the national grid from other states.{' '}
              </>
            ) : null}
            {p.selfMade != null && p.selfMade > 140 ? (
              <>
                {k.state.name} makes about <b>{(p.selfMade / 100).toFixed(1)} times</b> the electricity it uses, and
                sends the rest to other states.{' '}
              </>
            ) : null}
            Every unit of electricity from {k.state.name}&apos;s plants released about <b>{p.gco2} g of CO₂</b> on average.
            The national figure is {p.india.gco2} g.
          </p>
          <PowerMix mix={p} place={k.state.name} period={MIX_PERIOD} />
        </section>
      ) : null}

      <section className={styles.section}>
        <h2 className="display">Cast one for a friend</h2>
        <p className={styles.sub}>Find out whose birthday took more power to light up.</p>
        <div className={styles.again}>
          <KundliForm states={STATES} defaults={{ state: k.state.code }} />
        </div>
      </section>

      <p className={styles.fine}>
        Daily grid figures run from {prettyDate(DATA_RANGE.start)} to {prettyDate(DATA_RANGE.end)}. Where your birthday falls
        outside that range, we use the most recent birthday in the data. See <a href="/about">how it works</a>.
      </p>
    </main>
  );
}
