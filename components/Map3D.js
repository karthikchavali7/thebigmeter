'use client';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html, OrbitControls, RoundedBox } from '@react-three/drei';
import gsap from 'gsap';
import map from '@/lib/data/map.json';
import { fmt } from '@/lib/format';

const S = 0.01; // map pixels to scene units
const FLAT = 0.07;
const TALL = 1.25; // height of a 30,000 MW state
const FOV = 30;
const LOOK = new THREE.Vector3(0, 1, 0.78).normalize();
const heightOf = (mw) => FLAT + ((mw || 0) / 30000) * TALL;
const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Each state is cut from its outline as a block one unit thick; its live load sets the scale.
let cut;
function blocks() {
  if (cut) return cut;
  const loader = new SVGLoader();
  const flip = (pts) => pts.map((p) => new THREE.Vector2((p.x - map.w / 2) * S, (map.h / 2 - p.y) * S));
  cut = map.shapes.map((sh) => {
    const { paths } = loader.parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${sh.d}"/></svg>`);
    const line = [];
    const trace = (pts) => pts.forEach((p, i) => {
      const q = pts[(i + 1) % pts.length];
      line.push(p.x, p.y, 1, q.x, q.y, 1);
    });
    const shapes = paths.flatMap((p) => SVGLoader.createShapes(p)).map((raw) => {
      const { shape, holes } = raw.extractPoints(1);
      const out = new THREE.Shape(flip(shape));
      trace(out.getPoints());
      out.holes = holes.map((h) => {
        const hole = new THREE.Path(flip(h));
        trace(hole.getPoints());
        return hole;
      });
      return out;
    });
    const geometry = new THREE.ExtrudeGeometry(shapes, { depth: 1, bevelEnabled: false, curveSegments: 1 });
    const edge = new THREE.BufferGeometry();
    edge.setAttribute('position', new THREE.Float32BufferAttribute(line, 3));
    const [x0, y0, x1, y1] = sh.box;
    return { code: sh.code, name: sh.name, geometry, edge, x: ((x0 + x1) / 2 - map.w / 2) * S, z: ((y0 + y1) / 2 - map.h / 2) * S, size: Math.max(x1 - x0, y1 - y0) * S };
  });
  return cut;
}

function State({ block, mw, color, dim, lit, delay, onPick, onHover }) {
  const mesh = useRef();
  const mat = useRef();
  const invalidate = useThree((s) => s.invalidate);
  const to = useMemo(() => new THREE.Color(), []);
  const wait = useRef(delay);
  useEffect(() => { invalidate(); }, [mw, color, dim, lit, invalidate]);
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (!mesh.current) return;
    to.set(color);
    if (dim) to.lerp(new THREE.Color('#161618'), 0.66);
    if (lit) to.lerp(new THREE.Color('#ffffff'), 0.18);
    mat.current.color.lerp(to, 1 - Math.exp(-dt * 7));
    const goal = heightOf(mw);
    let moving = Math.abs(mat.current.color.r - to.r) + Math.abs(mat.current.color.g - to.g) + Math.abs(mat.current.color.b - to.b) > 0.004;
    if (mw != null && wait.current > 0) {
      wait.current -= dt;
      moving = true;
    } else if (Math.abs(goal - mesh.current.scale.z) > 0.0005) {
      mesh.current.scale.z += (goal - mesh.current.scale.z) * (calm() ? 1 : 1 - Math.exp(-dt * 3.4));
      moving = true;
    }
    if (moving) invalidate();
  });
  return (
    <mesh
      ref={mesh}
      geometry={block.geometry}
      scale={[1, 1, FLAT]}
      castShadow
      receiveShadow
      onClick={(e) => { e.stopPropagation(); if (e.delta < 6) onPick(block.code); }}
      onPointerMove={(e) => { e.stopPropagation(); if (e.pointerType === 'mouse') onHover(block.code); }}
      onPointerOut={() => onHover(null)}
    >
      <meshStandardMaterial ref={mat} color="#3d3d42" roughness={0.62} metalness={0.05} />
      <lineSegments geometry={block.edge} raycast={() => null}>
        <lineBasicMaterial color={lit ? '#ffffff' : '#000000'} transparent opacity={lit ? 1 : 0.65} />
      </lineSegments>
    </mesh>
  );
}

// Keeps the whole country between the side panels, and flies to a state when one is picked.
function Rig({ picked, mw, controls }) {
  const { camera, size, invalidate } = useThree();
  const block = blocks().find((b) => b.code === picked);
  const tall = block ? heightOf(mw) : 0;
  const aim = useRef(null);
  aim.current = tall;
  const first = useRef(true);
  useEffect(() => {
    const c = controls.current;
    if (!c) return undefined;
    const wide = size.width > 1100;
    const w = wide ? size.width - 700 : size.width * 0.96;
    const half = Math.tan((FOV * Math.PI) / 360);
    const span = block ? Math.max(block.size * 1.7, 2.2) : 0;
    const needW = block ? span : 9.2;
    const needH = block ? span + aim.current : 9.3;
    const dist = Math.max(needH / (2 * half * 0.94), (needW * size.height) / (2 * half * w));
    const target = block ? new THREE.Vector3(block.x, aim.current * 0.5, block.z) : new THREE.Vector3(0, 0, 0.3);
    const pos = target.clone().addScaledVector(LOOK, dist);
    if (first.current || calm()) {
      first.current = false;
      camera.position.copy(pos);
      c.target.copy(target);
      c.update();
      invalidate();
      return undefined;
    }
    const step = () => { c.update(); invalidate(); };
    const a = gsap.to(camera.position, { x: pos.x, y: pos.y, z: pos.z, duration: 1.25, ease: 'power3.inOut', onUpdate: step });
    const b = gsap.to(c.target, { x: target.x, y: target.y, z: target.z, duration: 1.25, ease: 'power3.inOut' });
    return () => { a.kill(); b.kill(); };
  }, [picked, size.width, size.height, block, camera, controls, invalidate]);
  return null;
}

export default function Map3D({ states, colorOf, picked, hovered, onPick, onHover }) {
  const controls = useRef();
  const all = useMemo(() => blocks(), []);
  const top = useMemo(
    () => Object.entries(states).sort((a, b) => b[1].now - a[1].now).slice(0, 6).map(([c]) => c),
    [states],
  );
  return (
    <Canvas
      frameloop="demand"
      shadows="soft"
      dpr={[1, 2]}
      camera={{ fov: FOV, near: 0.1, far: 120, position: [0, 17, 13] }}
      gl={{ antialias: true, alpha: true }}
      onPointerMissed={(e) => { if (e.type === 'click') onPick(''); }}
    >
      <ambientLight intensity={0.75} />
      <hemisphereLight args={['#ffffff', '#1a1a1e', 0.85]} />
      <directionalLight
        position={[-6.5, 9, -4]}
        intensity={2.5}
        color="#fff1e0"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-7}
        shadow-camera-right={7}
        shadow-camera-top={7}
        shadow-camera-bottom={-7}
        shadow-bias={-0.0006}
        shadow-normalBias={0.02}
      />
      {/* The painted board the country stands on, with brass corner screws. */}
      <RoundedBox args={[9, 0.26, 10.2]} radius={0.12} smoothness={4} position={[0, -0.13, 0]} receiveShadow castShadow>
        <meshStandardMaterial color="#1b1b1e" roughness={0.55} metalness={0.25} />
      </RoundedBox>
      {[[-4.2, -4.8], [4.2, -4.8], [-4.2, 4.8], [4.2, 4.8]].map(([x, z]) => (
        <mesh key={`${x}${z}`} position={[x, 0.015, z]} castShadow>
          <cylinderGeometry args={[0.1, 0.11, 0.05, 24]} />
          <meshStandardMaterial color="#a9a9ae" roughness={0.35} metalness={0.7} />
        </mesh>
      ))}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.27, 0]} receiveShadow>
        <planeGeometry args={[60, 60]} />
        <shadowMaterial opacity={0.45} />
      </mesh>
      <group rotation={[-Math.PI / 2, 0, 0]}>
        {all.map((b, i) => (
          <State
            key={b.code}
            block={b}
            mw={states[b.code]?.now ?? null}
            color={colorOf(b.code)}
            dim={Boolean(picked) && picked !== b.code}
            lit={picked === b.code || hovered === b.code}
            delay={0.15 + (i % 12) * 0.05}
            onPick={onPick}
            onHover={onHover}
          />
        ))}
      </group>
      {!picked ? all.filter((b) => top.includes(b.code)).map((b) => (
        <Html key={b.code} position={[b.x, heightOf(states[b.code].now) + 0.12, b.z]} center zIndexRange={[4, 1]} style={{ pointerEvents: 'none' }}>
          <div className="maplabel"><b>{fmt(states[b.code].now / 1000, 1)} GW</b><span>{b.name}</span></div>
        </Html>
      )) : null}
      <OrbitControls ref={controls} makeDefault enableZoom={false} enablePan={false} minPolarAngle={0.15} maxPolarAngle={1.2} minAzimuthAngle={-0.9} maxAzimuthAngle={0.9} rotateSpeed={0.55} />
      <Rig picked={picked} mw={states[picked]?.now} controls={controls} />
    </Canvas>
  );
}
