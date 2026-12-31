'use client';
import { Component, useEffect, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { slugOf, STATE_NAMES } from '@/lib/states.mjs';
import { EMPTY, NATION_GWH, PERIOD, shade, STATE_MIX, VIEWS } from '@/lib/views';
import { clock, fmt } from '@/lib/format';
import { useGlide } from './useLive';
import FlatMap from './FlatMap';
import styles from './Board.module.css';

const Map3D = dynamic(() => import('./Map3D'), { ssr: false, loading: () => <p className={styles.wait}>Setting up the board…</p> });

class Guard extends Component {
  state = { broken: false };
  static getDerivedStateFromError() { return { broken: true }; }
  render() { return this.state.broken ? this.props.fallback : this.props.children; }
}
const can3D = () => {
  try { return Boolean(document.createElement('canvas').getContext('webgl2')); } catch { return false; }
};

function StatePanel({ code, s, at, rank, count, total }) {
  const now = useGlide(s?.now ?? null, 900);
  const plants = STATE_MIX[code];
  const imports = s ? VIEWS.imports.value(s) : null;
  return (
    <div aria-live="polite">
      <h2>{STATE_NAMES[code]}</h2>
      {s ? (
        <>
          <p className={styles.big}>{now == null ? '–' : fmt(Math.round(now))} <small>MW now</small></p>
          <dl>
            {s.imported != null ? <div><dt>From the grid</dt><dd>{fmt(s.imported)} MW ({Math.round(imports)}%)</dd></div> : null}
            {s.own != null ? <div><dt>Own power plants</dt><dd>{fmt(s.own)} MW</dd></div> : null}
            {count >= 30 ? <div><dt>Share of all states</dt><dd>{((s.now / total) * 100).toFixed(1)}%, rank {rank} of {count}</dd></div> : null}
            <div><dt>Unmet yesterday</dt><dd>{s.shortMu == null ? 'No reading yet' : s.shortMu > 0 ? `${fmt(s.shortMu * 10, 0)} lakh units (${s.shortPct?.toFixed(1)}%)` : 'None reported'}</dd></div>
            <div><dt>Read at</dt><dd>{clock(at)}</dd></div>
          </dl>
        </>
      ) : <p>No live reading for this state at the moment.</p>}
      {plants?.total ? (
        <div className={styles.plants}>
          <h3>What its power plants made</h3>
          <div className={styles.strip} aria-hidden="true">
            {plants.parts.filter((x) => x.gwh > 0).map((x) => <i key={x.key} style={{ flexGrow: x.gwh, background: x.color }} />)}
          </div>
          <ul>
            {plants.parts.filter((x) => x.gwh > 0).sort((a, b) => b.gwh - a.gwh).map((x) => (
              <li key={x.key}><i style={{ background: x.color }} /><span>{x.label}</span><b>{fmt(x.gwh)}</b><em>{x.pct < 0.1 ? '<0.1' : x.pct.toFixed(1)}%</em></li>
            ))}
            <li className={styles.sum}><i /><span>Total, GWh</span><b>{fmt(plants.total)}</b><em /></li>
          </ul>
          <p><a href={`/state/${slugOf(code)}`}>More about {STATE_NAMES[code]}</a></p>
          <p>{PERIOD}, {((plants.total / NATION_GWH) * 100).toFixed(1)}% of all India. By source, states are published monthly, not live.</p>
        </div>
      ) : null}
    </div>
  );
}

export default function Board({ feed, failed, shortage, children }) {
  const [viewKey, setViewKey] = useState('load');
  const [picked, setPicked] = useState('');
  const [hovered, setHovered] = useState(null);
  const [at, setAt] = useState({ x: 0, y: 0 });
  const [solid, setSolid] = useState(null);
  const view = VIEWS[viewKey];
  const states = useMemo(
    () => Object.fromEntries(Object.entries(feed?.states || {}).map(([c, s]) => [c, { ...s, shortMu: shortage?.[c]?.mu ?? null, shortPct: shortage?.[c]?.pct ?? null }])),
    [feed, shortage],
  );

  useEffect(() => {
    setSolid(can3D());
    const s = new URLSearchParams(window.location.search).get('state')?.toUpperCase();
    if (s && STATE_NAMES[s]) setPicked(s);
  }, []);

  function pick(code) {
    const next = STATE_NAMES[code] && code !== picked ? code : '';
    setPicked(next);
    const url = new URL(window.location.href);
    if (next) url.searchParams.set('state', next);
    else url.searchParams.delete('state');
    window.history.replaceState(null, '', url);
  }

  const read = (code) => view.value(states[code], code);
  const colorOf = (code) => shade(view, code, read(code));
  const ranked = Object.keys(STATE_NAMES)
    .map((code) => ({ code, v: read(code) }))
    .sort((a, b) => (b.v ?? -Infinity) - (a.v ?? -Infinity) || STATE_NAMES[a.code].localeCompare(STATE_NAMES[b.code]));
  const byLoad = Object.entries(states).sort((a, b) => b[1].now - a[1].now).map(([c]) => c);
  const total = Object.values(states).reduce((a, s) => a + s.now, 0);
  const flat = <FlatMap colorOf={colorOf} picked={picked} onPick={pick} />;

  return (
    <section className={styles.board} id="map">
      <div
        className={`${styles.stage} ${hovered ? styles.point : ''}`}
        role="img"
        aria-label={`Model of India. ${view.title}. The same figures are in the list of states.`}
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          if (e.pointerType === 'mouse') setAt({ x: e.clientX - r.left, y: e.clientY - r.top });
        }}
      >
        {solid == null ? null : solid ? (
          <Guard fallback={flat}>
            <Map3D states={states} colorOf={colorOf} picked={picked} hovered={hovered} onPick={pick} onHover={setHovered} />
          </Guard>
        ) : flat}
        {hovered ? (
          <div className={styles.tip} style={{ left: at.x + 16, top: at.y + 16 }}>
            <b>{read(hovered) == null ? 'No reading' : view.show(read(hovered), hovered)}</b>
            <span>{STATE_NAMES[hovered] || 'Not in the live feed'}</span>
          </div>
        ) : null}
      </div>

      <div className={styles.left}>{children}</div>

      <div className={styles.right}>
        <label className={styles.select}>
          <span>State</span>
          <select value={picked} onChange={(e) => { if (e.target.value !== picked) pick(e.target.value || picked); }}>
            <option value="">All India</option>
            {Object.entries(STATE_NAMES).map(([c, n]) => <option key={c} value={c}>{n}</option>)}
          </select>
        </label>
        <div className={styles.scroll}>
          {picked ? (
            <StatePanel key={picked} code={picked} s={states[picked]} at={feed?.at} rank={byLoad.indexOf(picked) + 1} count={byLoad.length} total={total} />
          ) : (
            <>
              <ol className={styles.list}>
                {ranked.map(({ code, v }) => (
                  <li key={code}>
                    <button type="button" onClick={() => pick(code)} onMouseEnter={() => setHovered(null)}>
                      <i style={{ background: v == null ? EMPTY : colorOf(code) }} />
                      <span>{STATE_NAMES[code]}</span>
                      <b>{v == null ? '–' : view.show(v, code)}</b>
                    </button>
                  </li>
                ))}
              </ol>
            </>
          )}
        </div>
        {picked ? <button type="button" className={styles.back} onClick={() => pick('')}>Back to all India</button>
          : feed ? <p className={styles.total}><span>{byLoad.length} states together</span><b>{fmt(total)} MW</b></p> : null}
      </div>

      <div className={styles.dock}>
        <div className={styles.tabs} role="group" aria-label="What the colours show">
          {Object.entries(VIEWS).map(([k, v]) => (
            <button key={k} type="button" aria-pressed={k === viewKey} onClick={() => setViewKey(k)}>{v.tab}</button>
          ))}
        </div>
        <p className={styles.title}>{view.title}. Height always shows live load.</p>
        <ul className={styles.legend}>
          {view.labels.map((l, i) => <li key={l}><i style={{ background: view.colors[i] }} />{l}</li>)}
          <li><i style={{ background: EMPTY }} />no reading</li>
        </ul>
        {viewKey === 'short' && !shortage ? <p className={styles.note}>Shortage figures are being collected. This can take a few minutes.</p> : null}
        {!feed ? <p className={styles.note}>{failed ? 'Connecting to the state feed…' : 'Fetching state readings…'}</p> : null}
      </div>
    </section>
  );
}
