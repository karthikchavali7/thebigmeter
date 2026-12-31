import { siteUrl } from '@/lib/site';
import { slugOf, STATE_NAMES } from '@/lib/states.mjs';

export default function sitemap() {
  return ['/', ...Object.keys(STATE_NAMES).map((c) => `/state/${slugOf(c)}`), '/about'].map((p) => ({ url: `${siteUrl()}${p}` }));
}
