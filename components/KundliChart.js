// A North-Indian kundli chart: a square, its two diagonals and an inner diamond make 12 houses.
// Like a real chart the first house (top centre) holds the birth sign, here the birth month.
// Inline styles and flex only, so the same component renders in the page and in the share image.
const HOUSES = [
  [0.5, 0.27], [0.25, 0.1], [0.1, 0.25], [0.27, 0.5], [0.1, 0.75], [0.25, 0.9],
  [0.5, 0.73], [0.75, 0.9], [0.9, 0.75], [0.73, 0.5], [0.9, 0.25], [0.75, 0.1],
];

export default function KundliChart({ size = 300, month = 1, line = '#c8361b', ink = '#1f1b3d', accent = '#e3a21a', label }) {
  const s = size;
  const w = Math.max(2, Math.round(s / 110));
  return (
    <div style={{ position: 'relative', width: s, height: s, display: 'flex' }}>
      <svg width={s} height={s} viewBox={`0 0 ${s} ${s}`} style={{ position: 'absolute', top: 0, left: 0 }}>
        <rect x={w / 2} y={w / 2} width={s - w} height={s - w} fill="none" stroke={line} strokeWidth={w} />
        <line x1={0} y1={0} x2={s} y2={s} stroke={line} strokeWidth={w} />
        <line x1={s} y1={0} x2={0} y2={s} stroke={line} strokeWidth={w} />
        <polygon points={`${s / 2},${w} ${s - w},${s / 2} ${s / 2},${s - w} ${w},${s / 2}`} fill="none" stroke={line} strokeWidth={w} />
        <polygon points={`${s / 2},${w} ${s * 0.75},${s / 4} ${s / 2},${s / 2} ${s / 4},${s / 4}`} fill={accent} fillOpacity={0.18} />
      </svg>
      {HOUSES.map(([x, y], i) => {
        const n = ((month - 1 + i) % 12) + 1;
        const big = i === 0;
        const fs = Math.round(s * (big ? 0.1 : 0.055));
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x * s - fs,
              top: y * s - fs * 0.6,
              width: fs * 2,
              height: fs * 1.2,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: fs,
              fontWeight: big ? 800 : 500,
              color: big ? accent : ink,
              opacity: big ? 1 : 0.7,
            }}
          >
            {n}
          </div>
        );
      })}
      {label ? (
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: s * 0.46,
            width: s,
            display: 'flex',
            justifyContent: 'center',
            fontSize: Math.round(s * 0.05),
            letterSpacing: 2,
            color: line,
            fontWeight: 700,
          }}
        >
          {label}
        </div>
      ) : null}
    </div>
  );
}
