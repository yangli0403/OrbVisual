/**
 * ═══════════════════════════════════════════════════════════════
 * OrbNoiseStrategy — Simplex噪声驱动的Orb
 * 灵感来源: OpenAI Realtime Blocks
 * Design: "Dark Matter Observatory"
 * 
 * 特征：逐顶点CPU噪声变形 + 金属质感 + 自发光
 * 与Shader Orb的区别：更尖锐的棱角、更强的金属反射
 * ═══════════════════════════════════════════════════════════════
 */
import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createNoise3D } from 'simplex-noise';
import type { AudioFeatures, AnimationParams } from '@/lib/types/models';

interface Props {
  audioFeatures: AudioFeatures;
  animationParams: AnimationParams;
}

export default function OrbNoiseStrategy({ audioFeatures, animationParams }: Props) {
  const meshRef = useRef<THREE.Mesh>(null);
  const noise3D = useMemo(() => createNoise3D(), []);
  const originalPositions = useRef<Float32Array | null>(null);
  const colorRef = useRef(new THREE.Color('#8b5cf6'));
  const emissiveRef = useRef(new THREE.Color('#8b5cf6'));

  useFrame((state) => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const geometry = mesh.geometry as THREE.IcosahedronGeometry;
    const positions = geometry.attributes.position;

    if (!originalPositions.current) {
      originalPositions.current = new Float32Array(positions.array);
    }

    const time = state.clock.getElapsedTime() * animationParams.speed;
    const { volume } = audioFeatures;
    const { intensity } = animationParams;

    for (let i = 0; i < positions.count; i++) {
      const ox = originalPositions.current[i * 3];
      const oy = originalPositions.current[i * 3 + 1];
      const oz = originalPositions.current[i * 3 + 2];

      const n1 = noise3D(ox * 1.0 + time * 0.3, oy * 1.0 + time * 0.2, oz * 1.0 + time * 0.1);
      const n2 = noise3D(ox * 2.0 + time * 0.5, oy * 2.0 + time * 0.4, oz * 2.0 + time * 0.3) * 0.5;
      const n3 = noise3D(ox * 4.0 + time * 0.8, oy * 4.0 + time * 0.7, oz * 4.0 + time * 0.6) * 0.25;

      const noiseVal = (n1 + n2 + n3) * intensity * 0.12;
      const audioDisp = volume * intensity * 0.2 * (1 + n1 * 0.5);

      const displacement = 1 + noiseVal + audioDisp;

      const len = Math.sqrt(ox * ox + oy * oy + oz * oz);
      const nx = ox / len;
      const ny = oy / len;
      const nz = oz / len;

      positions.setXYZ(i, nx * 1.5 * displacement, ny * 1.5 * displacement, nz * 1.5 * displacement);
    }

    positions.needsUpdate = true;
    geometry.computeVertexNormals();

    // Smoothly interpolate color
    const targetColor = animationParams.colors[0] || '#8b5cf6';
    colorRef.current.lerp(new THREE.Color(targetColor), 0.08);
    emissiveRef.current.lerp(new THREE.Color(animationParams.colors[1] || targetColor), 0.08);

    const mat = mesh.material as THREE.MeshStandardMaterial;
    mat.color.copy(colorRef.current);
    mat.emissive.copy(emissiveRef.current);
    mat.emissiveIntensity = 0.35 + volume * 0.7;

    mesh.rotation.y += 0.003 * animationParams.speed;
    mesh.rotation.x += 0.001 * animationParams.speed;
  });

  return (
    <mesh ref={meshRef}>
      <icosahedronGeometry args={[1.5, 48]} />
      <meshStandardMaterial
        color="#8b5cf6"
        emissive="#8b5cf6"
        emissiveIntensity={0.35}
        roughness={0.2}
        metalness={0.75}
      />
    </mesh>
  );
}
