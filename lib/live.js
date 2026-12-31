// Reads live figures from two public Government of India pages:
//   MERIT India (meritindia.in): national demand, generation by source, and demand per state
//   Vidyut Pravah (vidyutpravah.in): the comparison with yesterday, price, and yesterday's shortage per state
// Every figure is passed on as published. Anything unreadable becomes null, never a guess.

import https from 'node:https';
import { unstable_cache } from 'next/cache';

const HEADERS = { 'User-Agent': 'Mozilla/5.0 (compatible; TheBigMeter/1.0)' };

// Plain https rather than fetch: Next.js would cache fetch separately and hand back an older reading.
function getText(url, ms, form) {
  return new Promise((resolve, reject) => {
    const options = form
      ? { method: 'POST', headers: { ...HEADERS, 'Content-Type': 'application/x-www-form-urlencoded', 'Content-Length': Buffer.byteLength(form) } }
      : { headers: HEADERS };
    const req = https.request(url, options, (res) => {
      if (res.statusCode !== 200) {
        res.resume();
        reject(new Error(`${url} answered ${res.statusCode}`));
        return;
      }
      res.setEncoding('utf8');
      let body = '';
      res.on('data', (d) => { body += d; });
      res.on('end', () => resolve(body));
      res.on('error', reject);
    });
    const timer = setTimeout(() => req.destroy(new Error(`${url} timed out`)), ms);
    req.on('error', reject);
    req.on('close', () => clearTimeout(timer));
    req.end(form);
  });
}

const num = (s) => {
  const m = /-?[\d,]*\.?\d+/.exec(s || '');
  if (!m) return null;
  const n = Number(m[0].replace(/,/g, ''));
  return Number.isFinite(n) ? n : null;
};
const strip = (html) => html.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();

const MERIT_LABELS = {
  'DEMAND MET': 'demand',
  'THERMAL GENERATION': 'thermal',
  'GAS GENERATION': 'gas',
  'NUCLEAR GENERATION': 'nuclear',
  'HYDRO GENERATION': 'hydro',
  'RENEWABLE GENERATION': 'solarWind',
  'STORAGE GENERATION': 'storage',
  'OTHER GENERATION': 'other',
  'TRANS NATIONAL EXCHANGE': 'imports',
};

export function parseMerit(html) {
  const out = {};
  const re = /class="gen_title_sec"\s*>([\s\S]*?)<\/div>[\s\S]*?class="counter"\s*>([\s\S]*?)<\/span>/g;
  for (const m of html.matchAll(re)) {
    const key = MERIT_LABELS[strip(m[1]).toUpperCase()];
    if (key && !(key in out)) out[key] = num(m[2]);
  }
  return out;
}

export async function getNation() {
  const [merit, top] = await Promise.allSettled([
    getText('https://meritindia.in/Dashboard/BindAllIndiaMap', 12000),
    getText('https://vidyutpravah.in/PXDashboard/BindTopStatisticsFromJS', 12000),
  ]);
  if (merit.status !== 'fulfilled') throw merit.reason;
  const mw = parseMerit(merit.value);
  if (!(mw.demand > 50000) || !(mw.thermal > 0)) throw new Error('MERIT figures could not be read');

  let day = null;
  if (top.status === 'fulfilled') {
    try {
      const t = JSON.parse(top.value)[0];
      const now = num(strip(t.demand));
      const yesterday = num(strip(t.demandYest));
      if (now && yesterday) day = { nowGw: now, yesterdayGw: yesterday, price: num(strip(t.UMCP)) };
    } catch { /* the comparison is optional */ }
  }
  return { at: new Date().toISOString(), mw, day };
}

// Our state code: [MERIT code, Vidyut Pravah page]
const STATE_SOURCES = {
  AP: ['AP', 'andhra-pradesh'], AR: ['ACP', 'arunachal-pradesh'], AS: ['ASM', 'assam'], BR: ['BHR', 'bihar'],
  CH: ['CHG', 'chandigarh'], CT: ['CTG', 'chhattisgarh'], DL: ['DL', 'delhi'], GA: ['GOA', 'goa'], GJ: ['GJT', 'gujarat'],
  HR: ['HRN', 'haryana'], HP: ['HP', 'himachal-pradesh'], JK: ['JAK', 'jammu-kashmir'], JH: ['JHK', 'jharkhand'],
  KA: ['KRT', 'karnataka'], KL: ['KRL', 'kerala'], MP: ['MPD', 'madhya-pradesh'], MH: ['MHA', 'maharashtra'],
  MN: ['MIP', 'manipur'], ML: ['MGA', 'meghalaya'], MZ: ['MZM', 'mizoram'], NL: ['NGD', 'nagaland'], OR: ['ODI', 'Odisha'],
  PY: ['PU', 'puducherry'], PB: ['PNB', 'punjab'], RJ: ['RJ', 'rajasthan'], SK: ['SKM', 'sikkim'], TN: ['TND', 'tamil-nadu'],
  TG: ['TLG', 'telangana'], TR: ['TPA', 'tripura'], UP: ['UP', 'uttar-pradesh'], UK: ['UTK', 'uttarakhand'], WB: ['BGL', 'west-bengal'],
};

// Runs a job per state, a few at a time, stopping when the time budget is spent. Failures are left out.
async function perState(workers, budgetMs, job) {
  const queue = Object.entries(STATE_SOURCES);
  const deadline = Date.now() + budgetMs;
  const out = {};
  const worker = async () => {
    for (let next = queue.shift(); next && Date.now() < deadline; next = queue.shift()) {
      const [code, src] = next;
      try {
        const v = await job(code, src);
        if (v) out[code] = v;
      } catch { /* this state shows as "no reading" */ }
    }
  };
  await Promise.all(Array.from({ length: workers }, worker));
  return out;
}

async function readState(merit) {
  const row = JSON.parse(await getText('https://meritindia.in/StateWiseDetails/BindCurrentStateStatus', 8000, `StateCode=${merit}`))[0];
  const now = num(row.Demand);
  return now > 0 ? { now, own: num(row.ISGS), imported: num(row.ImportData) } : null;
}

export async function getState(code) {
  const state = await readState(STATE_SOURCES[code][0]);
  if (!state) throw new Error(`No reading for ${code}`);
  return { at: new Date().toISOString(), states: { [code]: state } };
}

export async function getStates() {
  const states = await perState(4, 40000, (code, [merit]) => readState(merit));
  if (Object.keys(states).length < 25) throw new Error('Too few states answered');
  return { at: new Date().toISOString(), states };
}

export function parseShortage(html) {
  const m = /class="value_TotalEnergy_en[^"]*"[^>]*>([\s\S]*?)<\/span>\s*<\/span>/.exec(html);
  const text = m ? strip(m[1]) : '';
  const pct = /\(([\d.]+)\s*%\)/.exec(text);
  return pct ? { mu: num(text), pct: Number(pct[1]) } : null;
}

// These pages are slow and the figure changes once a day, so each state's answer is kept for four hours.
const shortageFor = unstable_cache(
  async (slug) => {
    const s = parseShortage(await getText(`https://vidyutpravah.in/state-data/${slug}`, 40000));
    if (!s) throw new Error('No shortage figure on the page');
    return s;
  },
  ['shortage-v1'],
  { revalidate: 14400 },
);

export async function getShortages() {
  const states = await perState(3, 200000, (code, [, slug]) => shortageFor(slug));
  if (!Object.keys(states).length) throw new Error('No shortage figures answered');
  return { at: new Date().toISOString(), states };
}
