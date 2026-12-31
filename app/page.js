import Live from '@/components/Live';
import { getNation, getStates } from '@/lib/live';
import { siteUrl } from '@/lib/site';

// The page carries a recent reading of its own, so search engines and slow phones get numbers at once.
export const revalidate = 300;
export const maxDuration = 60;
export const metadata = { alternates: { canonical: '/' } };

export default async function Home() {
  const [nation, regions] = await Promise.all([getNation().catch(() => null), getStates().catch(() => null)]);
  if (!nation && process.env.NEXT_PHASE !== 'phase-production-build') throw new Error('No national reading');
  const site = { '@context': 'https://schema.org', '@type': 'WebSite', name: 'The Big Meter', url: `${siteUrl()}/`, description: "India's electricity demand and generation, live" };
  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(site) }} />
      <Live nation={nation} regions={regions} />
    </main>
  );
}
