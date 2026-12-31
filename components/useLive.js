'use client';
import { useEffect, useRef, useState } from 'react';

// Polls a feed while the tab is visible. Keeps the last good reading if a request fails.
export function useFeed(url, everyMs, initial = null) {
  const [data, setData] = useState(initial);
  const [failed, setFailed] = useState(false);
  const last = useRef(0);
  useEffect(() => {
    let alive = true;
    let timer;
    const run = async () => {
      clearTimeout(timer);
      last.current = Date.now();
      let next = everyMs;
      try {
        const res = await fetch(url);
        if (!res.ok) throw new Error(String(res.status));
        const d = await res.json();
        if (!alive) return;
        if (d.at) {
          setData(d);
          setFailed(false);
        } else setFailed(true);
        // An old reading means a refresh has just been started for us: come back for it soon.
        if (!d.at || Date.now() - Date.parse(d.at) > everyMs * 0.9) next = d.at ? 7000 : 5000;
      } catch {
        if (alive) setFailed(true);
      }
      if (alive && !document.hidden) timer = setTimeout(run, next);
    };
    const wake = () => {
      clearTimeout(timer);
      if (!document.hidden) timer = setTimeout(run, Math.max(0, everyMs - (Date.now() - last.current)));
    };
    run();
    document.addEventListener('visibilitychange', wake);
    return () => {
      alive = false;
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', wake);
    };
  }, [url, everyMs]);
  return { data, failed };
}

const still = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Glides a displayed number from its old reading to the new one.
export function useGlide(target, ms = 1600) {
  const [shown, setShown] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    if (target == null) return undefined;
    const a = from.current;
    if (a == null || a === target || still()) {
      from.current = target;
      setShown(target);
      return undefined;
    }
    let raf;
    const t0 = performance.now();
    const step = (t) => {
      const p = Math.min(1, (t - t0) / ms);
      const v = a + (target - a) * (1 - (1 - p) ** 3);
      from.current = v;
      setShown(v);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return shown;
}
