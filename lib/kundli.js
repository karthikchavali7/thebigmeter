import grid from './data/grid.json';
import { rashiFor } from './rashi';

export const STATES = grid.states;
export const SOURCES_NOTE = 'Data: Grid-India daily reports via Zenodo (CC BY 4.0), Ember (CC BY 4.0), World Bank.';

const DAY = 86400000;
const startMs = Date.parse(grid.daily.start);
const endMs = Date.parse(grid.daily.end);
const pcYears = Object.keys(grid.perCapita).map(Number);
const PC_FIRST = Math.min(...pcYears);
const PC_LAST = Math.max(...pcYears);

const valueOn = (code, iso) => {
  const ms = Date.parse(iso);
  if (ms < startMs || ms > endMs) return null;
  return grid.daily.series[code][Math.round((ms - startMs) / DAY)] ?? null;
};

const isLeap = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
const dateIn = (y, m, d) => {
  const day = m === 2 && d === 29 && !isLeap(y) ? 28 : d;
  return `${y}-${String(m).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
};

// One ceiling fan of 75 W running all day uses 1.8 kWh.
const FAN_KWH_PER_DAY = 0.075 * 24;

export function indianNumber(n) {
  if (n >= 1e7) return `${(n / 1e7).toFixed(n >= 1e9 ? 0 : 1).replace(/\.0$/, '')} crore`;
  if (n >= 1e5) return `${(n / 1e5).toFixed(1).replace(/\.0$/, '')} lakh`;
  return Math.round(n).toLocaleString('en-IN');
}

export function parseInput({ d, s, n }) {
  const errors = [];
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d || '');
  let date = null;
  if (!m) errors.push('date');
  else {
    const [y, mo, da] = m.slice(1).map(Number);
    const ms = Date.UTC(y, mo - 1, da);
    const valid = new Date(ms).getUTCDate() === da && y >= 1920 && ms <= Date.now();
    if (!valid) errors.push('date');
    else date = { y, m: mo, d: da, iso: m[0] };
  }
  const state = STATES.find((x) => x.code === s);
  if (!state) errors.push('state');
  const name = (n || '').replace(/[^\p{L}\p{M} .'-]/gu, '').trim().slice(0, 24);
  return errors.length ? { errors } : { date, state, name };
}

export function computeKundli({ date, state, name }) {
  const code = state.code;

  // 1. The year you were born vs now, per person (World Bank).
  const thenYear = Math.min(Math.max(date.y, PC_FIRST), PC_LAST);
  const thenKwh = grid.perCapita[thenYear];
  const nowKwh = grid.perCapita[PC_LAST];
  const life = {
    year: thenYear,
    clamped: thenYear !== date.y,
    thenKwh,
    nowKwh,
    nowYear: PC_LAST,
    times: Math.round((nowKwh / thenKwh) * 10) / 10,
  };

  // 2. Your birthday on your state's grid.
  const bornIso = date.iso;
  const bornValue = valueOn(code, bornIso);
  let birthday;
  if (bornValue) {
    birthday = { kind: 'born', date: bornIso, mu: bornValue, india: valueOn('India', bornIso) };
  } else {
    const endY = Number(grid.daily.end.slice(0, 4));
    let y = endY;
    while (y >= state.firstYear && !valueOn(code, dateIn(y, date.m, date.d))) y--;
    const latest = dateIn(y, date.m, date.d);
    let fy = state.firstYear;
    while (fy < y && !valueOn(code, dateIn(fy, date.m, date.d))) fy++;
    const first = dateIn(fy, date.m, date.d);
    const mu = valueOn(code, latest);
    const firstMu = valueOn(code, first);
    birthday = {
      kind: 'recent',
      date: latest,
      mu,
      india: valueOn('India', latest),
      first: first !== latest && firstMu ? { date: first, mu: firstMu, growth: Math.round((mu / firstMu - 1) * 100) } : null,
    };
  }
  if (!birthday.mu) birthday = null;
  else {
    birthday.fans = indianNumber((birthday.mu * 1e6) / FAN_KWH_PER_DAY);
    birthday.shareOfIndia = birthday.india ? Math.round((birthday.mu / birthday.india) * 1000) / 10 : null;
  }

  // 3. How your state's power is made (Ember), and how that changed since 2019.
  const mix = grid.mix.byState[code];
  const power = mix.latest
    ? {
        period: grid.mix.period,
        ...mix.latest,
        clean2019: mix.y2019?.clean ?? null,
        selfMade: mix.selfMade,
        india: grid.mix.byState.India.latest,
      }
    : null;

  // 4. Where your state ranks.
  const r = grid.ranking.list.find((x) => x.code === code);
  const rank = { ...r, of: grid.ranking.list.length, year: grid.ranking.year };

  return {
    name,
    state,
    date: date.iso,
    rashi: rashiFor(date.m, grid.seasonal),
    life,
    birthday,
    power,
    rank,
    record: grid.record,
  };
}

export function prettyDate(iso, opts = { day: 'numeric', month: 'long', year: 'numeric' }) {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-IN', { ...opts, timeZone: 'UTC' });
}

// Each card has its own fixed path, so the CDN can cache the page and its image.
export function kundliPath({ date, state, name }) {
  return `/k/${state.code}/${date}${name ? `/${encodeURIComponent(name)}` : ''}`;
}

export function parseParts(parts = []) {
  const [s, d, n] = parts.map((p) => decodeURIComponent(p));
  return parseInput({ s, d, n });
}

const monthName = (ym) => new Date(`${ym}-01T00:00:00Z`).toLocaleDateString('en-IN', { month: 'short', year: 'numeric', timeZone: 'UTC' });
export const MIX_PERIOD = (() => {
  const [a, b] = grid.mix.period.split(' to ');
  return `${monthName(a)} to ${monthName(b)}`;
})();
export const mixFor = (code) => grid.mix.byState[code]?.latest || null;
export const RECORD = grid.record;
export const DATA_RANGE = { start: grid.daily.start, end: grid.daily.end };
