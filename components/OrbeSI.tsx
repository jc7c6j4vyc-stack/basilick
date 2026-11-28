"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Float, MeshDistortMaterial } from "@react-three/drei";
import { useRef } from "react";
import type { Group } from "three";

// Orbe 3D de la SI: núcleo con distorsión + malla de alambre. Ligero (2 mallas, sin texturas).
function Nucleo({ color }: { color: string }) {
  const g = useRef<Group>(null);
  useFrame((_, dt) => {
    if (g.current) {
      g.current.rotation.y += dt * 0.25;
      g.current.rotation.x += dt * 0.08;
    }
  });
  return (
    <Float speed={1.6} rotationIntensity={0.3} floatIntensity={0.8}>
      <group ref={g}>
        <mesh>
          <icosahedronGeometry args={[1, 24]} />
          <MeshDistortMaterial color={color} emissive={color} emissiveIntensity={0.35} roughness={0.25} metalness={0.6} distort={0.38} speed={1.8} />
        </mesh>
        <mesh scale={1.32}>
          <icosahedronGeometry args={[1, 2]} />
          <meshBasicMaterial color={color} wireframe transparent opacity={0.28} />
        </mesh>
      </group>
    </Float>
  );
}

export default function OrbeSI({ color = "#10B981" }: { color?: string }) {
  return (
    <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0, 4.2], fov: 45 }} gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}>
      <ambientLight intensity={0.6} />
      <directionalLight position={[3, 3, 4]} intensity={2.2} />
      <pointLight position={[-3, -2, 2]} intensity={6} color="#38BDF8" />
      <Nucleo color={color} />
    </Canvas>
  );
}
