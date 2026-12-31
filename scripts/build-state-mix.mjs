// Writes lib/data/mix.json: electricity generated in each state by source over the latest 12 months.
// Source: Ember, India monthly electricity data (CC BY 4.0). Run: npm run data
import fs from 'node:fs';
import { STATE_NAMES } from '../lib/states.mjs';

const URL_ = 'https://files.ember-energy.org/public-downloads/india_monthly_full_release_long_format.csv';
const KEYS = {
  thermal: ['Coal', 'Other Fossil'], hydro: ['Hydro'], solarWind: ['Solar', 'Wind'], nuclear: ['Nuclear'], gas: ['Gas'],
  other: ['Bioenergy', 'Other Renewables'],
};
const cells = (l) => (l.match(/("([^"]|"")*"|[^,]*)(,|$)/g) || []).map((c) => c.replace(/,$/, '').replace(/^"|"$/g, ''));

const res = await fetch(URL_);
if (!res.ok) throw new Error(`Ember answered ${res.status}`);
const [head, ...lines] = (await res.text()).trim().split(/\r?\n/);
const h = cells(head);
const at = Object.fromEntries(['State', 'Date', 'Category', 'Variable', 'Unit', 'Value'].map((n) => [n, h.indexOf(n)]));
const gen = {};
let last = '';
for (const line of lines) {
  const c = cells(line);
  if (c[at.Category] !== 'Electricity generation' || c[at.Unit] !== 'GWh' || c[at.Value] === '') continue;
  const m = c[at.Date].slice(0, 7);
  ((gen[c[at.State]] ||= {})[m] ||= {})[c[at.Variable]] = Number(c[at.Value]);
  if (c[at.State] === 'India Total' && m > last) last = m;
}
const [y, mo] = last.split('-').map(Number);
const months = Array.from({ length: 12 }, (_, i) => new Date(Date.UTC(y, mo - 12 + i, 1)).toISOString().slice(0, 7));
const mixOf = (name) => {
  const out = {};
  for (const [k, vars] of Object.entries(KEYS)) {
    out[k] = Math.round(months.reduce((a, m) => a + vars.reduce((b, v) => b + (gen[name]?.[m]?.[v] || 0), 0), 0) * 10) / 10;
  }
  return out;
};
const states = {};
for (const [code, name] of Object.entries(STATE_NAMES)) {
  if (!gen[name]) { console.log('not in Ember:', name); continue; }
  states[code] = mixOf(name);
}
const sum = (o) => Object.values(o).reduce((a, b) => a + b, 0);
const india = mixOf('India Total');
fs.writeFileSync(new URL('../lib/data/mix.json', import.meta.url), JSON.stringify({ from: months[0], to: last, unit: 'GWh', india, states }));
const indiaTotal = months.reduce((a, m) => a + gen['India Total'][m]['Total Generation'], 0);
console.log(months[0], 'to', last, '| India', india, 'sum', Math.round(sum(india)), 'reported', Math.round(indiaTotal), '| states sum', Math.round(Object.values(states).reduce((a, s) => a + sum(s), 0)));
console.log(Object.entries(states).map(([c, s]) => { const t = sum(s); const [k, v] = Object.entries(s).sort((a, b) => b[1] - a[1])[0]; return `${c}:${t ? `${k} ${Math.round(v / t * 100)}%` : 'none'}`; }).join('  '));
console.log(Object.keys(gen).filter((n) => !Object.values(STATE_NAMES).includes(n)).map((n) => `${n}=${Math.round(sum(mixOf(n)))}`).join(' '));
