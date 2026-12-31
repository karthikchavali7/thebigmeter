'use client';
import { useEffect, useMemo, useState } from 'react';
import map from '@/lib/data/map.json';
import { STATE_NAMES } from '@/lib/states.mjs';
import mix from '@/lib/data/mix.json';
import { SOURCES } from '@/lib/sources';
import { clock, fmt } from '@/lib/format';
import styles from './HeatMap.module.css';

const EMPTY = '#d9d2c2';

const month = (m) => new Date(`${m}-01T00:00:00Z`).toLocaleDateString('en-IN', { month: 'long', year: 'numeric', timeZone: 'UTC' });
const PERIOD = `${month(mix.from)} to ${month(mix.to)}`;
const short = (label) => label.replace(' (thermal)', '');

// What each state's power plants generated over the latest 12 published months, largest source first.
const STATE_MIX = Object.fromEntries(Object.entries(mix.states).map(([code, m]) => {
  const total = SOURCES.reduce((a, x) => a + m[x.key], 0);
  const parts = SOURCES.map((x) => ({ ...x, gwh: m[x.key], pct: total ? (m[x.key] / total) * 100 : 0 }));
  return [code, { total, parts, main: [...parts].sort((a, b) => b.gwh - a.gwh)[0] }];
}));
const NATION = SOURCES.reduce((a, x) => a + mix.india[x.key], 0);
const MAIN = SOURCES.filter((x) => Object.values(STATE_MIX).some((m) => m.main.key === x.key));

const VIEWS = {
  load: {
    tab: 'Using now',
    title: 'Electricity each state is using right now',
    value: (s) => s?.now ?? null,
    show: (v) => `${fmt(v)} MW`,
    stops: [500, 2000, 5000, 10000, 20000],
    colors: ['#f8e1cf', '#f0bd9c', '#e3926b', '#cf6241', '#a93a24', '#6f1f15'],
    labels: ['under 500 MW', '500 to 2,000', '2,000 to 5,000', '5,000 to 10,000', '10,000 to 20,000', 'over 20,000'],
  },
  source: {
    tab: 'Main source',
    title: `Biggest source of the power made in each state, ${PERIOD}`,
    value: (s, code) => STATE_MIX[code]?.main.pct ?? null,
    show: (v, code) => `${short(STATE_MIX[code].main.label)} ${Math.round(v)}%`,
    color: (code) => STATE_MIX[code]?.main.color,
    colors: MAIN.map((x) => x.color),
    labels: MAIN.map((x) => x.label),
  },
  imports: {
    tab: 'Imports',
    title: 'Share of its power each state is drawing from the grid',
    value: (s) => (s?.imported != null && s.now ? Math.min(100, Math.max(0, (s.imported / s.now) * 100)) : null),
    show: (v) => `${Math.round(v)}%`,
    stops: [20, 40, 60, 80],
    colors: ['#dbe7ee', '#a9c9de', '#6ba3c9', '#2f75aa', '#174a75'],
    labels: ['under 20%', '20 to 40%', '40 to 60%', '60 to 80%', 'over 80%'],
  },
  short: {
    tab: 'Power shortage',
    title: 'Share of electricity demand that went unmet yesterday',
    value: (s) => s?.shortPct ?? null,
    show: (v) => (v > 0 ? `${v.toFixed(1)}% short` : 'No shortage reported'),
    stops: [0.001, 1, 3, 6],
    colors: ['#efe7d5', '#e9c3e0', '#c98abc', '#96508c', '#5a2256'],
    labels: ['none reported', 'under 1%', '1 to 3%', '3 to 6%', 'over 6%'],
  },
};

const shade = (view, code, v) => {
  if (v == null) return EMPTY;
  return view.color ? view.color(code) : view.colors[step(view, v)];
};
const step = (view, v) => {
  let i = 0;
  while (i < view.stops.length && v >= view.stops[i]) i++;
  return i;
};
const mapCodes = new Set(map.shapes.map((s) => s.code));

export default function HeatMap({ feed, failed, shortage }) {
  const [viewKey, setViewKey] = useState('load');
  const [picked, setPicked] = useState('');
  const [tip, setTip] = useState(null);
  const view = VIEWS[viewKey];
  const states = useMemo(
    () => Object.fromEntries(Object.entries(feed?.states || {}).map(([c, s]) => [c, { ...s, shortMu: shortage?.[c]?.mu ?? null, shortPct: shortage?.[c]?.pct ?? null }])),
    [feed, shortage],
  );

  useEffect(() => {
    const s = new URLSearchParams(window.location.search).get('state')?.toUpperCase();
    if (s && STATE_NAMES[s]) setPicked(s);
  }, []);

  function pick(code) {
    const next = STATE_NAMES[code] ? code : '';
    setPicked(next);
    setTip(null);
    const url = new URL(window.location.href);
    if (next) url.searchParams.set('state', next);
    else url.searchParams.delete('state');
    window.history.replaceState(null, '', url);
  }

  const ranked = useMemo(
    () => Object.keys(STATE_NAMES)
      .map((code) => ({ code, v: view.value(states[code], code) }))
      .sort((a, b) => (b.v ?? -Infinity) - (a.v ?? -Infinity) || STATE_NAMES[a.code].localeCompare(STATE_NAMES[b.code])),
    [states, view],
  );
  const byLoad = Object.entries(states).sort((a, b) => b[1].now - a[1].now).map(([c]) => c);
  const total = Object.values(states).reduce((a, s) => a + s.now, 0);

  const shape = mapCodes.has(picked) ? map.shapes.find((s) => s.code === picked) : null;
  let transform = 'translate(0px, 0px) scale(1)';
  if (shape) {
    const [x0, y0, x1, y1] = shape.box;
    const k = Math.min(9, 0.62 * Math.min(map.w / (x1 - x0), map.h / (y1 - y0)));
    transform = `translate(${map.w / 2 - (k * (x0 + x1)) / 2}px, ${map.h / 2 - (k * (y0 + y1)) / 2}px) scale(${k})`;
  }
  const s = states[picked];
  const read = (code) => view.value(states[code], code);
  const fill = (code) => shade(view, code, read(code));
  const plants = STATE_MIX[picked];
  const place = (e) => {
    const r = e.currentTarget.closest('[data-map]').getBoundingClientRect();
    return { x: Math.min(e.clientX - r.left, r.width - 170), y: e.clientY - r.top };
  };

  return (
    <div>
      <div className={styles.controls}>
        <div className={styles.tabs} role="group" aria-label="What the map shows">
          {Object.entries(VIEWS).map(([k, v]) => (
            <button key={k} type="button" aria-pressed={k === viewKey} onClick={() => setViewKey(k)}>{v.tab}</button>
          ))}
        </div>
        <label className={styles.select}>
          Go to{' '}
          <select value={picked} onChange={(e) => pick(e.target.value)}>
            <option value="">All India</option>
            {Object.entries(STATE_NAMES).map(([c, n]) => <option key={c} value={c}>{n}</option>)}
          </select>
        </label>
      </div>

      <div className={styles.cols}>
        <div>
          <h3 className={styles.title}>{view.title}</h3>
          <div className={styles.map} data-map>
            <svg viewBox={`0 0 ${map.w} ${map.h}`} role="img" aria-label={`Map of India. ${view.title}. The same figures are in the list beside it.`}>
              <rect width={map.w} height={map.h} fill="transparent" onClick={() => pick('')} />
              <g className={styles.zoom} style={{ transform }}>
                {map.shapes.map((sh) => (
                  <path
                    key={sh.code}
                    d={sh.d}
                    fill={fill(sh.code)}
                    className={`${styles.state} ${picked && picked !== sh.code ? styles.dim : ''}`}
                    onClick={() => pick(sh.code === picked ? '' : sh.code)}
                    onPointerMove={(e) => e.pointerType === 'mouse' && setTip({ code: sh.code, name: sh.name, ...place(e) })}
                    onPointerLeave={() => setTip(null)}
                  />
                ))}
                {shape ? <path d={shape.d} className={styles.outline} /> : null}
              </g>
            </svg>
            {tip ? (
              <div className={styles.tip} style={{ left: tip.x + 14, top: tip.y + 14 }}>
                <b>{read(tip.code) == null ? 'No reading' : view.show(read(tip.code), tip.code)}</b>
                <span>{tip.name}</span>
              </div>
            ) : null}
            {picked ? <button type="button" className={styles.back} onClick={() => pick('')}>← All India</button> : null}
            {feed && viewKey === 'short' && !shortage ? <p className={styles.wait}>Shortage figures are being collected. This can take a few minutes.</p> : null}
            {!feed ? <p className={styles.wait}>{failed ? 'The state feed is not answering. We keep trying.' : 'Fetching state readings…'}</p> : null}
          </div>
          <ul className={styles.legend}>
            {view.labels.map((l, i) => <li key={l}><i style={{ background: view.colors[i] }} />{l}</li>)}
            <li><i style={{ background: EMPTY }} />no reading</li>
          </ul>
        </div>

        <div className={styles.side}>
          {picked ? (
            <div className={styles.panel} aria-live="polite">
              <h3 className="display">{STATE_NAMES[picked]}</h3>
              {s ? (
                <>
                  <p className={styles.big}>{fmt(s.now)} <small>MW now</small></p>
                  <dl>
                    {s.imported != null ? <div><dt>Drawn from the grid</dt><dd>{fmt(s.imported)} MW ({VIEWS.imports.show(VIEWS.imports.value(s))})</dd></div> : null}
                    {s.own != null ? <div><dt>Own power plants</dt><dd>{fmt(s.own)} MW</dd></div> : null}
                    {byLoad.length >= 30 ? <div><dt>Share of all states&apos; load</dt><dd>{((s.now / total) * 100).toFixed(1)}%</dd></div> : null}
                    {byLoad.length >= 30 ? <div><dt>Rank by load</dt><dd>{byLoad.indexOf(picked) + 1} of {byLoad.length}</dd></div> : null}
                    <div><dt>Unmet demand yesterday</dt><dd>{s.shortMu == null ? 'No reading' : s.shortMu > 0 ? `${fmt(s.shortMu * 10, 0)} lakh units (${s.shortPct?.toFixed(1)}%)` : 'None reported'}</dd></div>
                    <div><dt>Read at</dt><dd>{clock(feed.at)}</dd></div>
                  </dl>
                </>
              ) : <p>No live reading for this state at the moment.</p>}
              {plants?.total ? (
                <div className={styles.plants}>
                  <h4>What its power plants made</h4>
                  <div className={styles.strip} aria-hidden="true">
                    {plants.parts.filter((x) => x.gwh > 0).map((x) => <i key={x.key} style={{ flexGrow: x.gwh, background: x.color }} />)}
                  </div>
                  <ul>
                    {plants.parts.filter((x) => x.gwh > 0).sort((a, b2) => b2.gwh - a.gwh).map((x) => (
                      <li key={x.key}>
                        <i style={{ background: x.color }} /><span>{x.label}</span>
                        <b>{fmt(x.gwh)} GWh</b><em>{x.pct < 0.1 ? 'under 0.1' : x.pct.toFixed(1)}%</em>
                      </li>
                    ))}
                    <li className={styles.sum}><i /><span>Total</span><b>{fmt(plants.total)} GWh</b><em>{((plants.total / NATION) * 100).toFixed(1)}% of India</em></li>
                  </ul>
                  <p>{PERIOD}. Source by source, states are only published monthly, not live.</p>
                </div>
              ) : null}
            </div>
          ) : null}
          <ol className={styles.list}>
            {ranked.map(({ code, v }) => (
              <li key={code}>
                <button type="button" aria-pressed={picked === code} onClick={() => pick(code === picked ? '' : code)}>
                  <i style={{ background: shade(view, code, v) }} />
                  <span>{STATE_NAMES[code]}</span>
                  <b>{v == null ? '–' : view.show(v, code).replace('No shortage reported', '0%').replace(' short', '')}</b>
                </button>
              </li>
            ))}
          </ol>
          {viewKey === 'load' && feed ? <p className={styles.total}><span>{byLoad.length} states and territories together</span><b>{fmt(total)} MW</b></p> : null}
        </div>
      </div>
    </div>
  );
}
