import mix from './data/mix.json';
import { SOURCES } from './sources';
import { fmt } from './format';

export const EMPTY = '#3d3d42';

const month = (m) => new Date(`${m}-01T00:00:00Z`).toLocaleDateString('en-IN', { month: 'short', year: 'numeric', timeZone: 'UTC' });
export const PERIOD = `${month(mix.from)} to ${month(mix.to)}`;
const short = (label) => label.replace(' (thermal)', '');

// What each state's power plants generated over the latest 12 published months, largest source first.
export const STATE_MIX = Object.fromEntries(Object.entries(mix.states).map(([code, m]) => {
  const total = SOURCES.reduce((a, x) => a + m[x.key], 0);
  const parts = SOURCES.map((x) => ({ ...x, gwh: m[x.key], pct: total ? (m[x.key] / total) * 100 : 0 }));
  return [code, { total, parts, main: [...parts].sort((a, b) => b.gwh - a.gwh)[0] }];
}));
export const NATION_GWH = SOURCES.reduce((a, x) => a + mix.india[x.key], 0);
const MAIN = SOURCES.filter((x) => Object.values(STATE_MIX).some((m) => m.main.key === x.key));

export const VIEWS = {
  load: {
    tab: 'Using now',
    title: 'Electricity in use right now',
    value: (s) => s?.now ?? null,
    show: (v) => `${fmt(v)} MW`,
    stops: [500, 2000, 5000, 10000, 20000],
    colors: ['#5c2a1d', '#87331b', '#b8431c', '#e06922', '#f79d38', '#ffdf8f'],
    labels: ['under 500 MW', '500 to 2,000', '2,000 to 5,000', '5,000 to 10,000', '10,000 to 20,000', 'over 20,000'],
  },
  source: {
    tab: 'Main source',
    title: `Biggest source of power made in each state, ${PERIOD}`,
    value: (s, code) => STATE_MIX[code]?.main.pct ?? null,
    show: (v, code) => `${short(STATE_MIX[code].main.label)} ${Math.round(v)}%`,
    color: (code) => STATE_MIX[code]?.main.color,
    colors: MAIN.map((x) => x.color),
    labels: MAIN.map((x) => x.label),
  },
  imports: {
    tab: 'Imports',
    title: 'Share of its power each state draws from the grid',
    value: (s) => (s?.imported != null && s.now ? Math.min(100, Math.max(0, (s.imported / s.now) * 100)) : null),
    show: (v) => `${Math.round(v)}%`,
    stops: [20, 40, 60, 80],
    colors: ['#365a7c', '#4478a3', '#5f9bc8', '#90bfe0', '#d0e7f5'],
    labels: ['under 20%', '20 to 40%', '40 to 60%', '60 to 80%', 'over 80%'],
  },
  short: {
    tab: 'Shortage',
    title: 'Demand that went unmet yesterday',
    value: (s) => s?.shortPct ?? null,
    show: (v) => (v > 0 ? `${v.toFixed(1)}% short` : 'None reported'),
    stops: [0.001, 1, 3, 6],
    colors: ['#6d5a70', '#93608e', '#b777ad', '#d79acb', '#f6cfe9'],
    labels: ['none reported', 'under 1%', '1 to 3%', '3 to 6%', 'over 6%'],
  },
};

export function shade(view, code, v) {
  if (v == null) return EMPTY;
  if (view.color) return view.color(code);
  let i = 0;
  while (i < view.stops.length && v >= view.stops[i]) i++;
  return view.colors[i];
}
