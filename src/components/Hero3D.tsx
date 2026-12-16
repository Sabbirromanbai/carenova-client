"use client";
import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, RoundedBox, Sparkles, Torus } from "@react-three/drei";
import * as THREE from "three";

function Cross() {
  const g = useRef<THREE.Group>(null);
  useFrame((state, delta) => {
    if (!g.current) return;
    g.current.rotation.y += delta * 0.45;
    const { x, y } = state.pointer;
    g.current.rotation.x = THREE.MathUtils.lerp(g.current.rotation.x, y * 0.35, 0.06);
    g.current.position.x = THREE.MathUtils.lerp(g.current.position.x, x * 0.35, 0.06);
  });
  const mat = (
    <meshPhysicalMaterial color="#7c3aed" roughness={0.12} metalness={0.05} clearcoat={1} clearcoatRoughness={0.12} emissive="#4c1d95" emissiveIntensity={0.25} />
  );
  return (
    <group ref={g}>
      <RoundedBox args={[0.95, 2.7, 0.95]} radius={0.32} smoothness={6}>{mat}</RoundedBox>
      <RoundedBox args={[2.7, 0.95, 0.95]} radius={0.32} smoothness={6}>
        <meshPhysicalMaterial color="#ec4899" roughness={0.12} metalness={0.05} clearcoat={1} clearcoatRoughness={0.12} emissive="#831843" emissiveIntensity={0.22} />
      </RoundedBox>
      <mesh position={[0, 0, 0.55]}>
        <sphereGeometry args={[0.34, 48, 48]} />
        <meshPhysicalMaterial color="#22d3ee" roughness={0.05} clearcoat={1} emissive="#0e7490" emissiveIntensity={0.5} />
      </mesh>
    </group>
  );
}

function Orbit() {
  const g = useRef<THREE.Group>(null);
  useFrame((_, delta) => { if (g.current) { g.current.rotation.z += delta * 0.5; g.current.rotation.x = 1.15; } });
  const colors = ["#2563eb", "#ec4899", "#06b6d4", "#a855f7", "#f59e0b", "#22c55e"];
  return (
    <group ref={g}>
      <Torus args={[2.35, 0.035, 16, 140]}>
        <meshStandardMaterial color="#8b5cf6" emissive="#6d28d9" emissiveIntensity={0.7} roughness={0.25} />
      </Torus>
      {colors.map((c, i) => {
        const a = (i / colors.length) * Math.PI * 2;
        return (
          <mesh key={c} position={[Math.cos(a) * 2.35, Math.sin(a) * 2.35, 0]}>
            <sphereGeometry args={[0.17, 32, 32]} />
            <meshPhysicalMaterial color={c} roughness={0.08} clearcoat={1} emissive={c} emissiveIntensity={0.35} />
          </mesh>
        );
      })}
    </group>
  );
}

export default function Hero3D() {
  return (
    <Canvas camera={{ position: [0, 0.4, 7.2], fov: 42 }} dpr={[1, 1.8]} gl={{ antialias: true, alpha: true }} style={{ background: "transparent" }}>
      <ambientLight intensity={0.75} />
      <directionalLight position={[5, 6, 6]} intensity={2.2} color="#ffffff" />
      <pointLight position={[-5, -2, 4]} intensity={26} color="#ec4899" />
      <pointLight position={[5, -3, 3]} intensity={20} color="#2563eb" />
      <Float speed={2.1} rotationIntensity={0.35} floatIntensity={0.9}>
        <Cross />
      </Float>
      <Orbit />
      <Sparkles count={90} scale={[8, 6, 4]} size={3.2} speed={0.45} color="#c084fc" opacity={0.75} />
    </Canvas>
  );
}
