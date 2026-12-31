// Builds lib/data/grid.json from the public source files in data/raw.
// Missing source files are downloaded first. Run: npm run data
import fs from 'node:fs';
import path from 'node:path';

const RAW = path.resolve('data/raw');
const OUT = path.resolve('lib/data/grid.json');
const ZENODO = 'https://zenodo.org/api/records/14983362/files';

const SOURCES = {
  'corrected_daily_energy_met_MU.csv': `${ZENODO}/corrected_daily_energy_met_MU.csv/content`,
  'corrected_peak_met_MW.csv': `${ZENODO}/corrected_peak_met_MW.csv/content`,
  'ember_india_monthly.csv': 'https://files.ember-energy.org/public-downloads/india_monthly_full_release_long_format.csv',
  'wb_pc.json': 'https://api.worldbank.org/v2/country/IND/indicator/EG.USE.ELEC.KH.PC?format=json&per_page=100',
};

// code, display name, column in the Zenodo files, state name in Ember
const STATES = [
  ['AP', 'Andhra Pradesh'], ['AR', 'Arunachal Pradesh'], ['AS', 'Assam'], ['BR', 'Bihar'],
  ['CH', 'Chandigarh'], ['CT', 'Chhattisgarh'], ['DL', 'Delhi'], ['GA', 'Goa'], ['GJ', 'Gujarat'],
  ['HR', 'Haryana'], ['HP', 'Himachal Pradesh'], ['JK', 'Jammu and Kashmir'], ['JH', 'Jharkhand'],
  ['KA', 'Karnataka'], ['KL', 'Kerala'], ['MP', 'Madhya Pradesh'], ['MH', 'Maharashtra'],
  ['MN', 'Manipur'], ['ML', 'Meghalaya'], ['MZ', 'Mizoram'], ['NL', 'Nagaland'], ['OR', 'Odisha'],
  ['PY', 'Puducherry'], ['PB', 'Punjab'], ['RJ', 'Rajasthan'], ['SK', 'Sikkim'], ['TN', 'Tamil Nadu'],
  ['TG', 'Telangana'], ['TR', 'Tripura'], ['UP', 'Uttar Pradesh'], ['UK', 'Uttarakhand'], ['WB', 'West Bengal'],
];

// The Damodar Valley Corporation runs plants and serves users in both Jharkhand and West Bengal, but the
// daily figures count its users separately, so a made-vs-used figure for those two states would mislead.
const NO_SELF_MADE = new Set(['JH', 'WB']);

// Andhra Pradesh was split on 2 June 2014, so its figures before then include Telangana.
const FIRST_COMPARABLE_YEAR = { AP: 2015, TG: 2015 };

async function ensure(file) {
  const p = path.join(RAW, file);
  if (fs.existsSync(p)) return p;
  fs.mkdirSync(RAW, { recursive: true });
  console.log('downloading', file);
  const res = await fetch(SOURCES[file]);
  if (!res.ok) throw new Error(`${file}: HTTP ${res.status}`);
  fs.writeFileSync(p, Buffer.from(await res.arrayBuffer()));
  return p;
}

function parseCsvLine(line) {
  const out = [];
  let cur = '';
  let q = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (q) {
      if (c === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (c === '"') q = false;
      else cur += c;
    } else if (c === '"') q = true;
    else if (c === ',') { out.push(cur); cur = ''; }
    else cur += c;
  }
  out.push(cur);
  return out;
}

function readWide(p) {
  const lines = fs.readFileSync(p, 'utf8').trim().split(/\r?\n/);
  const header = parseCsvLine(lines[0]);
  return { header, rows: lines.slice(1).map(parseCsvLine) };
}

const round1 = (v) => Math.round(v * 10) / 10;

async function main() {
  // Daily energy met (MU = GWh) per state, from 2013-01-01, one value per day.
  const energy = readWide(await ensure('corrected_daily_energy_met_MU.csv'));
  const peak = readWide(await ensure('corrected_peak_met_MW.csv'));
  const start = energy.rows[0][0];
  const end = energy.rows[energy.rows.length - 1][0];
  const dayIndex = (d) => Math.round((Date.parse(d) - Date.parse(start)) / 86400000);
  const nDays = dayIndex(end) + 1;

  const series = (table, col) => {
    const i = table.header.indexOf(col);
    if (i < 0) throw new Error(`missing column ${col}`);
    const arr = new Array(nDays).fill(null);
    for (const r of table.rows) {
      const v = parseFloat(r[i]);
      if (Number.isFinite(v) && v > 0) arr[dayIndex(r[0])] = round1(v);
    }
    return arr;
  };

  const daily = { India: series(energy, 'Total') };
  for (const [code, name] of STATES) daily[code] = series(energy, name);
  const indiaPeak = series(peak, 'Total');

  // State rank by energy used in the last full calendar year.
  const lastFullYear = Number(end.slice(0, 4)) - 1;
  const yearTotal = (arr, y) => {
    let s = 0;
    for (let d = 0; d < nDays; d++) {
      const date = new Date(Date.parse(start) + d * 86400000).toISOString();
      if (date.startsWith(String(y)) && arr[d]) s += arr[d];
    }
    return s;
  };
  const ranking = STATES.map(([code]) => [code, yearTotal(daily[code], lastFullYear)])
    .sort((a, b) => b[1] - a[1])
    .map(([code, total], i) => ({ code, rank: i + 1, twh: round1(total / 1000) }));

  // Seasonal shape: each month's average day relative to its year's average day, averaged over full years.
  const byYM = {};
  daily.India.forEach((v, d) => {
    if (!v) return;
    const iso = new Date(Date.parse(start) + d * 86400000).toISOString();
    const y = iso.slice(0, 4);
    const m = Number(iso.slice(5, 7));
    ((byYM[y] ||= {})[m] ||= []).push(v);
  });
  const rel = Array.from({ length: 13 }, () => []);
  for (const months of Object.values(byYM)) {
    if (Object.keys(months).length < 12) continue;
    const avg = Object.fromEntries(Object.entries(months).map(([m, a]) => [m, a.reduce((s, x) => s + x) / a.length]));
    const mean = Object.values(avg).reduce((s, x) => s + x) / 12;
    for (const [m, v] of Object.entries(avg)) rel[m].push(v / mean);
  }
  const seasonal = rel.slice(1).map((a) => Math.round((a.reduce((s, x) => s + x) / a.length) * 1000) / 1000);

  // Record day in the data.
  let recordDay = 0;
  indiaPeak.forEach((v, d) => { if (v && v > (indiaPeak[recordDay] || 0)) recordDay = d; });

  // Ember: generation mix per state, latest 12 months and calendar 2019.
  const emberLines = fs.readFileSync(await ensure('ember_india_monthly.csv'), 'utf8').trim().split(/\r?\n/);
  const eh = parseCsvLine(emberLines[0]);
  const col = (n) => eh.indexOf(n);
  const [cState, cDate, cCat, cVar, cUnit, cVal] = ['State', 'Date', 'Category', 'Variable', 'Unit', 'Value'].map(col);
  const gen = {}; // state -> month -> variable -> GWh
  const co2 = {}; // state -> month -> ktCO2
  let lastMonth = '';
  for (const line of emberLines.slice(1)) {
    const r = parseCsvLine(line);
    const v = parseFloat(r[cVal]);
    if (!Number.isFinite(v)) continue;
    const st = r[cState];
    const m = r[cDate].slice(0, 7);
    if (r[cCat] === 'Electricity generation' && r[cUnit] === 'GWh') {
      ((gen[st] ||= {})[m] ||= {})[r[cVar]] = v;
      if (st === 'India Total' && m > lastMonth) lastMonth = m;
    } else if (r[cCat] === 'Power sector emissions' && r[cVar] === 'Total emissions') {
      (co2[st] ||= {})[m] = v;
    }
  }
  const monthsBack = (m, n) => {
    const [y, mm] = m.split('-').map(Number);
    const out = [];
    for (let i = 0; i < n; i++) {
      const d = new Date(Date.UTC(y, mm - 1 - i, 1));
      out.push(d.toISOString().slice(0, 7));
    }
    return out;
  };
  const latest12 = monthsBack(lastMonth, 12);
  const year2019 = Array.from({ length: 12 }, (_, i) => `2019-${String(i + 1).padStart(2, '0')}`);

  const mixOf = (st, months) => {
    const sum = (k) => months.reduce((s, m) => s + ((gen[st] || {})[m]?.[k] || 0), 0);
    const total = sum('Total Generation');
    if (!total) return null;
    const pct = (k) => Math.round((sum(k) / total) * 1000) / 10;
    const kt = months.reduce((s, m) => s + ((co2[st] || {})[m] || 0), 0);
    return {
      twh: round1(total / 1000),
      coal: pct('Coal'), solar: pct('Solar'), wind: pct('Wind'), hydro: pct('Hydro'),
      nuclear: pct('Nuclear'), gas: pct('Gas'), bio: pct('Bioenergy'), otherRe: pct('Other Renewables'),
      thermal: pct('Fossil'), clean: pct('Clean'),
      twhBy: { thermal: round1(sum('Fossil') / 1000), solar: round1(sum('Solar') / 1000), wind: round1(sum('Wind') / 1000) },
      gco2: Math.round((kt * 1e6) / (total * 1e6) * 1000) / 1, // ktCO2/GWh -> g/kWh
    };
  };
  // Generation and use over the same calendar year, to show how much of its own power a state makes.
  const yearMonths = (y) => Array.from({ length: 12 }, (_, i) => `${y}-${String(i + 1).padStart(2, '0')}`);
  const mix = {};
  for (const [code, name] of [['India', 'India Total'], ...STATES]) {
    const made = mixOf(name, yearMonths(lastFullYear));
    const used = yearTotal(daily[code], lastFullYear) / 1000;
    mix[code] = {
      latest: mixOf(name, latest12),
      y2019: mixOf(name, year2019),
      selfMade: !NO_SELF_MADE.has(code) && made && used ? Math.round((made.twh / used) * 100) : null,
    };
  }

  // World Bank: electric power consumption, kWh per person.
  const wb = JSON.parse(fs.readFileSync(await ensure('wb_pc.json'), 'utf8'))[1];
  const perCapita = Object.fromEntries(
    wb.filter((x) => x.value).map((x) => [x.date, Math.round(x.value)]).sort((a, b) => a[0] - b[0]),
  );

  const out = {
    builtAt: new Date().toISOString().slice(0, 10),
    daily: { start, end, series: daily },
    states: STATES.map(([code, name]) => ({ code, name, firstYear: FIRST_COMPARABLE_YEAR[code] || 2013 })),
    ranking: { year: lastFullYear, list: ranking },
    seasonal,
    record: {
      date: new Date(Date.parse(start) + recordDay * 86400000).toISOString().slice(0, 10),
      gw: round1(indiaPeak[recordDay] / 1000),
    },
    mix: { period: `${latest12[11]} to ${latest12[0]}`, byState: mix },
    perCapita,
  };
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify(out));
  console.log(`wrote ${OUT} (${(fs.statSync(OUT).size / 1024).toFixed(0)} KB)`);
  console.log('range', start, end, '| mix', out.mix.period, '| record', out.record, '| seasonal', seasonal.join(' '));
  console.log('India', mix.India.latest);
  console.log('selfMade', Object.entries(mix).map(([k, v]) => `${k}:${v.selfMade}`).join(' '));
  console.log('rank', ranking.slice(0, 5));
}

main().catch((e) => { console.error(e); process.exit(1); });
