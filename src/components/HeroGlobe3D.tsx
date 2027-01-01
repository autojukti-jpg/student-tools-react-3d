import React, { Component, ReactNode, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Line, OrbitControls, Sphere } from '@react-three/drei';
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

const HUBS: { name: string; lat: number; lon: number; color: string }[] = [
  { name: 'Dhaka', lat: 23.81, lon: 90.41, color: '#10B981' },
  { name: 'London', lat: 51.5, lon: -0.12, color: '#3B82F6' },
  { name: 'Berlin', lat: 52.52, lon: 13.4, color: '#3B82F6' },
  { name: 'New York', lat: 40.71, lon: -74.0, color: '#F59E0B' },
  { name: 'Tokyo', lat: 35.67, lon: 139.65, color: '#10B981' },
  { name: 'Toronto', lat: 43.65, lon: -79.38, color: '#3B82F6' },
  { name: 'Sydney', lat: -33.86, lon: 151.2, color: '#F59E0B' },
];

const AcademicGlobeScene: React.FC<{ isDark: boolean }> = ({ isDark }) => {
  const groupRef = useRef<THREE.Group>(null);
  const radius = 1.55;

  const arcs = useMemo(() => {
    const dhaka = latLonToVec3(HUBS[0].lat, HUBS[0].lon, radius);
    return HUBS.slice(1).map((hub) => {
      const target = latLonToVec3(hub.lat, hub.lon, radius);
      const mid = dhaka.clone().add(target).multiplyScalar(0.5).normalize().multiplyScalar(radius * 1.32);
      const curve = new THREE.QuadraticBezierCurve3(dhaka, mid, target);
      return curve.getPoints(32).map((p) => [p.x, p.y, p.z] as [number, number, number]);
    });
  }, []);

  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.14;
    }
  });

  const globeSurface = isDark ? '#162238' : '#E0ECFF';
  const wireframeColor = isDark ? '#3B82F6' : '#2563EB';

  return (
    <>
      <ambientLight intensity={0.85} />
      <directionalLight position={[6, 6, 6]} intensity={1.15} />
      <directionalLight position={[-5, -3, -4]} intensity={0.4} color="#10B981" />

      <Float speed={1.2} rotationIntensity={0.15} floatIntensity={0.3}>
        <group ref={groupRef} rotation={[0.2, -1.3, 0.08]}>
          {/* Core Earth Sphere */}
          <Sphere args={[radius * 0.985, 40, 40]}>
            <meshStandardMaterial color={globeSurface} roughness={0.65} metalness={0.12} />
          </Sphere>

          {/* Subtle Latitude/Longitude Wireframe */}
          <Sphere args={[radius, 28, 28]}>
            <meshStandardMaterial
              color={wireframeColor}
              wireframe
              transparent
              opacity={isDark ? 0.28 : 0.22}
            />
          </Sphere>

          {/* Geographic Connection Arcs from Dhaka to Global Study Hubs */}
          {arcs.map((pts, idx) => (
            <Line
              key={idx}
              points={pts}
              color={idx % 2 === 0 ? '#10B981' : wireframeColor}
              lineWidth={1.3}
              transparent
              opacity={0.75}
            />
          ))}

          {/* Study Hub Markers */}
          {HUBS.map((hub) => {
            const pos = latLonToVec3(hub.lat, hub.lon, radius * 1.015);
            return (
              <mesh key={hub.name} position={[pos.x, pos.y, pos.z]}>
                <sphereGeometry args={[0.055, 16, 16]} />
                <meshStandardMaterial color={hub.color} roughness={0.3} />
              </mesh>
            );
          })}

          {/* Floating Educational Satellite Elements */}
          {[
            [2.15, 0.55, 0.3],
            [-2.05, -0.45, 0.65],
            [0.35, 2.05, -0.55],
          ].map((pos, idx) => (
            <Float key={idx} speed={1.8 + idx * 0.3} floatIntensity={0.35}>
              <mesh position={pos as [number, number, number]} rotation={[0.4, 0.6, 0.2]}>
                <boxGeometry args={[0.16, 0.11, 0.04]} />
                <meshStandardMaterial
                  color={idx === 0 ? '#10B981' : idx === 1 ? '#2563EB' : '#F59E0B'}
                  roughness={0.35}
                  metalness={0.2}
                />
              </mesh>
            </Float>
          ))}
        </group>
      </Float>
      <OrbitControls enableZoom={false} enablePan={false} />
    </>
  );
};

export const HeroGlobe3D: React.FC<{ isDark: boolean }> = ({ isDark }) => {
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const fallback = (
    <div className="flex h-full w-full items-center justify-center rounded-2xl border border-horizon-border bg-horizon-muted/60 p-6 text-center">
      <div>
        <div className="mx-auto mb-3 h-24 w-24 rounded-full border-4 border-horizon-primary/40 bg-horizon-primary/10" />
        <p className="text-sm font-semibold text-horizon-text">
          Global & Bangladesh Academic Network
        </p>
        <p className="mt-1 text-xs text-horizon-subtext">
          Connecting Dhaka, London, Berlin, New York, Tokyo, Toronto & Sydney
        </p>
      </div>
    </div>
  );

  if (prefersReduced) return <div className="h-[320px] w-full sm:h-[380px]">{fallback}</div>;

  return (
    <div className="h-[320px] w-full sm:h-[380px]" aria-label="Interactive 3D Global Study Network">
      <WebGLErrorBoundary fallback={fallback}>
        <Canvas camera={{ position: [0, 0, 5.1], fov: 44 }} dpr={[1, 1.75]}>
          <AcademicGlobeScene isDark={isDark} />
        </Canvas>
      </WebGLErrorBoundary>
    </div>
  );
};

export default HeroGlobe3D;
