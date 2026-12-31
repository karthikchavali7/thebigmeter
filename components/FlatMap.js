import map from '@/lib/data/map.json';

// Shown when a device cannot draw the 3D model.
export default function FlatMap({ colorOf, picked, onPick }) {
  return (
    <svg viewBox={`0 0 ${map.w} ${map.h}`} style={{ width: '100%', height: '100%', padding: 16 }} aria-hidden="true">
      {map.shapes.map((s) => (
        <path key={s.code} d={s.d} fill={colorOf(s.code)} stroke="#18221e" opacity={picked && picked !== s.code ? 0.35 : 1} onClick={() => onPick(s.code)} style={{ cursor: 'pointer' }} />
      ))}
    </svg>
  );
}
