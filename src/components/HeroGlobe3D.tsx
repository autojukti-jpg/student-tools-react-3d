import React, { Component, ReactNode, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Line, OrbitControls, Sphere } from '@react-three/drei';
import * as THREE from 'three';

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
  { name: 'Dhaka', lat: 23.81, lon: 90.41, color: '#10B981', size: 0.068 },
  { name: 'London', lat: 51.5, lon: -0.12, color: '#60A5FA', size: 0.05 },
  { name: 'Berlin', lat: 52.52, lon: 13.4, color: '#60A5FA', size: 0.05 },
  { name: 'New York', lat: 40.71, lon: -74.0, color: '#93C5FD', size: 0.05 },
  { name: 'Toronto', lat: 43.65, lon: -79.38, color: '#60A5FA', size: 0.048 },
  { name: 'Tokyo', lat: 35.67, lon: 139.65, color: '#34D399', size: 0.05 },
  { name: 'Sydney', lat: -33.86, lon: 151.2, color: '#93C5FD', size: 0.048 },
];

const AcademicGlobeScene: React.FC = () => {
  const groupRef = useRef<THREE.Group>(null);
  const radius = 1.62;

  // Geographic arcs radiating from Dhaka (BD) to global study hubs
  const arcs = useMemo(() => {
    const dhaka = latLonToVec3(STUDY_HUBS[0].lat, STUDY_HUBS[0].lon, radius);
    return STUDY_HUBS.slice(1).map((hub, i) => {
      const target = latLonToVec3(hub.lat, hub.lon, radius);
      const lift = 1.26 + (i % 3) * 0.07;
      const mid = dhaka.clone().add(target).multiplyScalar(0.5).normalize().multiplyScalar(radius * lift);
      const curve = new THREE.QuadraticBezierCurve3(dhaka, mid, target);
      return curve.getPoints(40).map((p) => [p.x, p.y, p.z] as [number, number, number]);
    });
  }, []);

  // Subtle latitude rings for editorial cartographic depth
  const latitudes = useMemo(() => {
    return [-40, -20, 0, 20, 40].map((lat) => {
      const pts: [number, number, number][] = [];
      for (let lon = -180; lon <= 180; lon += 6) {
        const v = latLonToVec3(lat, lon, radius * 1.003);
        pts.push([v.x, v.y, v.z]);
      }
      return pts;
    });
  }, []);

  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.1;
    }
  });

  return (
    <>
      <ambientLight intensity={0.65} color="#CBD5E1" />
      <directionalLight position={[6, 5, 6]} intensity={1.35} color="#EFF6FF" />
      <directionalLight position={[-6, -3, -4]} intensity={0.45} color="#10B981" />
      <pointLight position={[2, 3, 4]} intensity={0.8} color="#3B82F6" />

      <group ref={groupRef} rotation={[0.24, -1.25, 0.06]}>
        {/* Deep Navy Core Globe */}
        <Sphere args={[radius * 0.992, 48, 48]}>
          <meshStandardMaterial
            color="#0F294E"
            roughness={0.58}
            metalness={0.28}
          />
        </Sphere>

        {/* Fine Cartographic Wireframe */}
        <Sphere args={[radius, 32, 24]}>
          <meshStandardMaterial
            color="#2563EB"
            wireframe
            transparent
            opacity={0.18}
          />
        </Sphere>

        {/* Editorial Latitude Lines */}
        {latitudes.map((pts, idx) => (
          <Line
            key={`lat-${idx}`}
            points={pts}
            color="#60A5FA"
            lineWidth={0.7}
            transparent
            opacity={idx === 2 ? 0.35 : 0.16}
          />
        ))}

        {/* Subtle Atmospheric Rim Halo */}
        <Sphere args={[radius * 1.06, 48, 48]}>
          <meshBasicMaterial
            color="#2563EB"
            transparent
            opacity={0.09}
            side={THREE.BackSide}
          />
        </Sphere>

        {/* Connection Arcs from Dhaka to Global Hubs */}
        {arcs.map((pts, idx) => (
          <Line
            key={`arc-${idx}`}
            points={pts}
            color={idx % 2 === 0 ? '#10B981' : '#60A5FA'}
            lineWidth={1.4}
            transparent
            opacity={0.85}
          />
        ))}

        {/* Educational City Hub Nodes */}
        {STUDY_HUBS.map((hub) => {
          const pos = latLonToVec3(hub.lat, hub.lon, radius * 1.012);
          return (
            <group key={hub.name} position={[pos.x, pos.y, pos.z]}>
              <mesh>
                <sphereGeometry args={[hub.size || 0.05, 16, 16]} />
                <meshStandardMaterial
                  color={hub.color}
                  emissive={hub.color}
                  emissiveIntensity={0.45}
                  roughness={0.25}
                />
              </mesh>
              <mesh>
                <sphereGeometry args={[(hub.size || 0.05) * 1.9, 16, 16]} />
                <meshBasicMaterial color={hub.color} transparent opacity={0.18} />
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
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const fallback = (
    <div className="flex h-full w-full items-center justify-center rounded-2xl border border-white/10 bg-[#102340]/80 p-6 text-center">
      <div>
        <div className="mx-auto mb-4 h-28 w-28 rounded-full border-2 border-blue-400/40 bg-gradient-to-br from-blue-500/20 to-emerald-500/15" />
        <p className="text-sm font-semibold text-white">
          Global & Bangladesh Study Network
        </p>
        <p className="mt-1 text-xs text-slate-300">
          Dhaka • London • Berlin • New York • Toronto • Tokyo • Sydney
        </p>
      </div>
    </div>
  );

  if (prefersReduced) {
    return <div className="h-[310px] w-full sm:h-[360px] lg:h-[390px]">{fallback}</div>;
  }

  return (
    <div
      className="h-[310px] w-full cursor-grab active:cursor-grabbing sm:h-[360px] lg:h-[390px]"
      aria-label="Interactive 3D Earth Globe showing global student connections from Dhaka"
    >
      <WebGLErrorBoundary fallback={fallback}>
        <Canvas camera={{ position: [0, 0, 4.9], fov: 42 }} dpr={[1, 1.75]}>
          <AcademicGlobeScene />
        </Canvas>
      </WebGLErrorBoundary>
    </div>
  );
};

export default HeroGlobe3D;
