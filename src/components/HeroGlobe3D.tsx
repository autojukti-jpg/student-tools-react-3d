import React, { Component, ReactNode, useMemo, useRef, useState } from 'react';
import { Canvas, ThreeEvent, useFrame } from '@react-three/fiber';
import { Line, OrbitControls, Sphere } from '@react-three/drei';
import * as THREE from 'three';
import countriesData from '../data/countries.json';

class WebGLErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

/* Real world map: 179 country polygons (Natural Earth based GeoJSON),
   drawn onto an equirectangular canvas texture so the globe shows the
   actual world map with borders and big-country names. Hovering the
   globe raycasts to lat/lon and looks the country up by
   point-in-polygon, so the tooltip names the real country. */
type Ring = [number, number][];
type Country = [string, Ring[][]];
const COUNTRIES = countriesData as unknown as Country[];

const LAND_COLORS = ['#1d7a5f', '#2563eb', '#0e7490', '#6d28d9', '#15803d', '#1e40af', '#0f766e', '#7c3aed'];

function countryBBox(polys: Ring[][]) {
  let minX = 180, maxX = -180, minY = 90, maxY = -90;
  for (const poly of polys)
    for (const [x, y] of poly[0]) {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  return { minX, maxX, minY, maxY };
}
const BBOXES = COUNTRIES.map(([, polys]) => countryBBox(polys));

function pointInRing(lon: number, lat: number, ring: Ring): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi)
      inside = !inside;
  }
  return inside;
}

function countryAt(lon: number, lat: number): string | null {
  for (let c = 0; c < COUNTRIES.length; c++) {
    const b = BBOXES[c];
    if (lon < b.minX || lon > b.maxX || lat < b.minY || lat > b.maxY) continue;
    for (const poly of COUNTRIES[c][1]) {
      if (!pointInRing(lon, lat, poly[0])) continue;
      if (poly.slice(1).some((hole) => pointInRing(lon, lat, hole))) continue;
      return COUNTRIES[c][0];
    }
  }
  return null;
}

function drawCountry(
  ctx: CanvasRenderingContext2D,
  polys: Ring[][],
  w: number,
  h: number,
  fill: string,
  stroke?: string
) {
  for (const poly of polys) {
    ctx.beginPath();
    for (const ring of poly) {
      ring.forEach(([lon, lat], i) => {
        const x = ((lon + 180) / 360) * w;
        const y = ((90 - lat) / 180) * h;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.closePath();
    }
    ctx.fillStyle = fill;
    ctx.fill('evenodd');
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1.1;
      ctx.stroke();
    }
  }
}

function makeEarthTexture(): THREE.CanvasTexture {
  const w = 2048;
  const h = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const ocean = ctx.createLinearGradient(0, 0, w, h);
  ocean.addColorStop(0, '#0a2a5e');
  ocean.addColorStop(0.5, '#0b3b7a');
  ocean.addColorStop(1, '#06204a');
  ctx.fillStyle = ocean;
  ctx.fillRect(0, 0, w, h);

  COUNTRIES.forEach(([name, polys], i) => {
    const fill = name === 'Bangladesh' ? '#10b981' : LAND_COLORS[i % LAND_COLORS.length];
    drawCountry(ctx, polys, w, h, fill, 'rgba(191,219,254,0.85)');
  });

  // Country names printed on the map for larger countries
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  COUNTRIES.forEach(([name], i) => {
    const b = BBOXES[i];
    const widthDeg = b.maxX - b.minX;
    if (widthDeg < 14 || widthDeg > 70 || name === 'Antarctica') return; // >70: antimeridian countries (Fiji, Russia) would misplace
    const cx = (((b.minX + b.maxX) / 2 + 180) / 360) * w;
    const cy = ((90 - (b.minY + b.maxY) / 2) / 180) * h;
    const size = Math.min(30, Math.max(15, widthDeg * 0.85));
    ctx.font = `700 ${size}px Inter, sans-serif`;
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.shadowColor = 'rgba(0,0,0,0.55)';
    ctx.shadowBlur = 4;
    ctx.fillText(name.toUpperCase(), cx, cy);
    ctx.shadowBlur = 0;
  });

  // Bangladesh name beside its land (too small for the auto label)
  ctx.font = '700 17px Inter, sans-serif';
  ctx.fillStyle = '#a7f3d0';
  ctx.shadowColor = 'rgba(0,0,0,0.65)';
  ctx.shadowBlur = 4;
  ctx.fillText('BANGLADESH', ((93.5 + 180) / 360) * w, ((90 - 19.5) / 180) * h);
  ctx.shadowBlur = 0;

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function makeHighlightTexture(): { tex: THREE.CanvasTexture; draw: (name: string | null) => void } {
  const w = 1024;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const draw = (name: string | null) => {
    ctx.clearRect(0, 0, w, h);
    if (name) {
      const found = COUNTRIES.find(([n]) => n === name);
      if (found) drawCountry(ctx, found[1], w, h, 'rgba(245,158,11,0.95)', '#fde68a');
    }
    tex.needsUpdate = true;
  };
  return { tex, draw };
}

function latLonToVec3(lat: number, lon: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
}

const STUDY_HUBS: { name: string; lat: number; lon: number; color: string; size?: number }[] = [
  { name: 'Dhaka', lat: 23.81, lon: 90.41, color: '#34d399', size: 0.045 },
  { name: 'London', lat: 51.5, lon: -0.12, color: '#93c5fd', size: 0.034 },
  { name: 'Berlin', lat: 52.52, lon: 13.4, color: '#93c5fd', size: 0.034 },
  { name: 'New York', lat: 40.71, lon: -74.0, color: '#93c5fd', size: 0.034 },
  { name: 'Toronto', lat: 43.65, lon: -79.38, color: '#93c5fd', size: 0.032 },
  { name: 'Tokyo', lat: 35.67, lon: 139.65, color: '#6ee7b7', size: 0.034 },
  { name: 'Sydney', lat: -33.86, lon: 151.2, color: '#93c5fd', size: 0.032 },
];

const EarthScene: React.FC<{
  pausedRef: React.MutableRefObject<boolean>;
  onHoverCountry: (name: string | null, x: number, y: number) => void;
}> = ({ pausedRef, onHoverCountry }) => {
  const groupRef = useRef<THREE.Group>(null);
  const radius = 1.62;
  const earthTexture = useMemo(makeEarthTexture, []);
  const highlight = useMemo(makeHighlightTexture, []);
  const hoveredRef = useRef<string | null>(null);

  const arcs = useMemo(() => {
    const dhaka = latLonToVec3(STUDY_HUBS[0].lat, STUDY_HUBS[0].lon, radius);
    return STUDY_HUBS.slice(1).map((hub, i) => {
      const target = latLonToVec3(hub.lat, hub.lon, radius);
      const lift = 1.22 + (i % 3) * 0.06;
      const mid = dhaka.clone().add(target).multiplyScalar(0.5).normalize().multiplyScalar(radius * lift);
      const curve = new THREE.QuadraticBezierCurve3(dhaka, mid, target);
      return curve.getPoints(40).map((p) => [p.x, p.y, p.z] as [number, number, number]);
    });
  }, []);

  useFrame((_, delta) => {
    if (groupRef.current && !pausedRef.current) {
      groupRef.current.rotation.y += delta * 0.09;
    }
  });

  const handleMove = (e: ThreeEvent<PointerEvent>) => {
    if (!groupRef.current) return;
    const local = groupRef.current.worldToLocal(e.point.clone()).normalize();
    const lat = 90 - Math.acos(THREE.MathUtils.clamp(local.y, -1, 1)) * (180 / Math.PI);
    let lon = Math.atan2(local.z, -local.x) * (180 / Math.PI) - 180;
    if (lon < -180) lon += 360;
    const name = countryAt(lon, lat);
    if (name !== hoveredRef.current) {
      hoveredRef.current = name;
      highlight.draw(name);
    }
    onHoverCountry(name, e.clientX, e.clientY);
  };

  const handleLeave = () => {
    hoveredRef.current = null;
    highlight.draw(null);
    onHoverCountry(null, 0, 0);
  };

  return (
    <>
      <ambientLight intensity={0.85} color="#e0f2fe" />
      <directionalLight position={[6, 4, 6]} intensity={1.5} color="#ffffff" />
      <directionalLight position={[-6, -3, -4]} intensity={0.35} color="#34d399" />

      <group ref={groupRef} rotation={[0.22, -3.0, 0.05]}>
        {/* Real Earth with the actual world map */}
        <Sphere
          args={[radius, 64, 64]}
          onPointerMove={handleMove}
          onPointerDown={handleMove}
          onPointerLeave={handleLeave}
        >
          <meshStandardMaterial map={earthTexture} roughness={0.62} metalness={0.08} />
        </Sphere>

        {/* Hovered country highlight */}
        <Sphere args={[radius * 1.004, 64, 64]}>
          <meshBasicMaterial map={highlight.tex} transparent depthWrite={false} />
        </Sphere>

        {/* Atmosphere halo */}
        <Sphere args={[radius * 1.07, 48, 48]}>
          <meshBasicMaterial color="#38bdf8" transparent opacity={0.1} side={THREE.BackSide} />
        </Sphere>

        {arcs.map((pts, idx) => (
          <Line
            key={`arc-${idx}`}
            points={pts}
            color={idx % 2 === 0 ? '#34d399' : '#93c5fd'}
            lineWidth={1.3}
            transparent
            opacity={0.8}
          />
        ))}

        {STUDY_HUBS.map((hub) => {
          const pos = latLonToVec3(hub.lat, hub.lon, radius * 1.012);
          return (
            <group key={hub.name} position={[pos.x, pos.y, pos.z]}>
              <mesh>
                <sphereGeometry args={[hub.size || 0.034, 16, 16]} />
                <meshStandardMaterial
                  color={hub.color}
                  emissive={hub.color}
                  emissiveIntensity={0.7}
                  roughness={0.25}
                />
              </mesh>
              <mesh>
                <sphereGeometry args={[(hub.size || 0.034) * 2, 16, 16]} />
                <meshBasicMaterial color={hub.color} transparent opacity={0.16} />
              </mesh>
            </group>
          );
        })}
      </group>

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        enableDamping
        dampingFactor={0.06}
        rotateSpeed={0.55}
      />
    </>
  );
};

export const HeroGlobe3D: React.FC<{ isDark?: boolean }> = () => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  const [tooltip, setTooltip] = useState<{ name: string; x: number; y: number } | null>(null);

  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const fallback = (
    <div className="flex h-full w-full items-center justify-center rounded-2xl border border-white/10 bg-[#102340]/80 p-6 text-center">
      <div>
        <div className="mx-auto mb-4 h-28 w-28 rounded-full border-2 border-blue-400/40 bg-gradient-to-br from-blue-500/20 to-emerald-500/15" />
        <p className="text-sm font-semibold text-white">Global & Bangladesh Study Network</p>
        <p className="mt-1 text-xs text-slate-300">
          Dhaka • London • Berlin • New York • Toronto • Tokyo • Sydney
        </p>
      </div>
    </div>
  );

  if (prefersReduced) {
    return <div className="h-[310px] w-full sm:h-[360px] lg:h-[390px]">{fallback}</div>;
  }

  const handleHover = (name: string | null, clientX: number, clientY: number) => {
    pausedRef.current = !!name;
    if (!name || !wrapRef.current) {
      setTooltip(null);
      return;
    }
    const rect = wrapRef.current.getBoundingClientRect();
    setTooltip({ name, x: clientX - rect.left, y: clientY - rect.top });
  };

  return (
    <div
      ref={wrapRef}
      className={`relative h-[310px] w-full sm:h-[360px] lg:h-[390px] ${
        tooltip ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing'
      }`}
      aria-label="Interactive rotating Earth globe with the real world map. Hover or tap a country to see its name. Drag to spin."
      onPointerLeave={() => {
        pausedRef.current = false;
        setTooltip(null);
      }}
    >
      <WebGLErrorBoundary fallback={fallback}>
        <Canvas camera={{ position: [0, 0, 4.9], fov: 42 }} dpr={[1, 1.75]}>
          <EarthScene pausedRef={pausedRef} onHoverCountry={handleHover} />
        </Canvas>
      </WebGLErrorBoundary>

      {tooltip && (
        <div
          className="ai-gradient-bg pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-[160%] whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold text-white shadow-lg shadow-violet-500/40"
          style={{ left: tooltip.x, top: tooltip.y }}
        >
          {tooltip.name}
        </div>
      )}

      <p className="pointer-events-none absolute inset-x-0 bottom-1 text-center text-[11px] font-medium text-slate-300/90">
        Drag to spin • Hover or tap a country to see its name
      </p>
    </div>
  );
};

export default HeroGlobe3D;
