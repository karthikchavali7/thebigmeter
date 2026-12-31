import { notFound } from 'next/navigation';
import StateNow from '@/components/StateNow';
import { getState } from '@/lib/live';
import { codeOf, slugOf, STATE_NAMES } from '@/lib/states.mjs';
import { NATION_GWH, PERIOD, STATE_MIX } from '@/lib/views';
import { fmt } from '@/lib/format';
import styles from './state.module.css';

export const revalidate = 900;
export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(STATE_NAMES).map((c) => ({ slug: slugOf(c) }));

const plain = (label) => label.replace(' (thermal)', '').toLowerCase();
const pct = (v) => (v > 0 && v < 0.1 ? 'under 0.1' : v.toFixed(1));

export function generateMetadata({ params }) {
  const code = codeOf(params.slug);
  if (!code) return {};
  const name = STATE_NAMES[code];
  const mix = STATE_MIX[code];
  const title = `${name} electricity demand live and power sources`;
  const description = `How much electricity ${name} is using right now in megawatts, how much it draws from the grid${mix?.total ? `, and what its power plants run on (mostly ${plain(mix.main.label)})` : ''}.`;
  return { title, description, alternates: { canonical: `/state/${params.slug}` }, openGraph: { title, description, images: [{ url: '/api/og', width: 1200, height: 630 }] } };
}

export default async function StatePage({ params }) {
  const code = codeOf(params.slug);
  if (!code) notFound();
  const name = STATE_NAMES[code];
  // Without a reading the page still has its yearly figures, and the browser fetches the live one.
  const first = await getState(code).catch(() => null);
  const mix = STATE_MIX[code];
  const parts = mix?.total ? mix.parts.filter((x) => x.gwh > 0).sort((a, b) => b.gwh - a.gwh) : [];
  const order = Object.entries(STATE_MIX).sort((a, b) => b[1].total - a[1].total).map(([c]) => c);
  return (
    <main className={`wrap ${styles.page}`}>
      <h1 className="display">{name}: electricity, live</h1>
      <StateNow code={code} name={name} first={first} />
      <p className={styles.map}><a href={`/?state=${code}`}>See {name} on the 3D map</a></p>

      {parts.length ? (
        <section>
          <h2 className="display">What its power plants run on</h2>
          <p>
            Power plants in {name} generated {fmt(mix.total)} GWh from {PERIOD}, {pct((mix.total / NATION_GWH) * 100)}% of India&apos;s
            electricity. That ranks it {order.indexOf(code) + 1} of {order.length} states and territories listed here. The biggest source
            was {plain(parts[0].label)}, at {pct(parts[0].pct)}%{parts[1] ? `, followed by ${plain(parts[1].label)} at ${pct(parts[1].pct)}%` : ''}.
          </p>
          <table className={styles.table}>
            <thead><tr><th>Source</th><th>Generated</th><th>Share</th><th aria-label="Share as a bar" /></tr></thead>
            <tbody>
              {parts.map((x) => (
                <tr key={x.key}><th scope="row">{x.label}</th><td>{fmt(x.gwh)} GWh</td><td>{pct(x.pct)}%</td><td><i style={{ width: `${Math.max(0.6, x.pct)}%`, background: x.color }} /></td></tr>
              ))}
            </tbody>
          </table>
          <p className={styles.small}>Generation is counted where the plant stands, wherever its power goes. By source, states are published monthly, not live. <a href="/about">Where the numbers come from</a></p>
        </section>
      ) : null}

      <section>
        <h2 className="display">Other states</h2>
        <ul className={styles.links}>
          {Object.keys(STATE_NAMES).filter((c) => c !== code).map((c) => <li key={c}><a href={`/state/${slugOf(c)}`}>{STATE_NAMES[c]}</a></li>)}
        </ul>
      </section>
    </main>
  );
}
