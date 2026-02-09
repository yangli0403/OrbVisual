/**
 * ═══════════════════════════════════════════════════════════════
 * OrbVisualizer — 核心渲染组件
 * Design: "Dark Matter Observatory"
 * 
 * 功能：OrbitControls + Beat冲击波 + Bloom后处理
 * ═══════════════════════════════════════════════════════════════
 */
import { Suspense, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, OrbitControls } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import * as THREE from 'three';
import type { AudioFeatures, AnimationParams, VisualStrategyType } from '@/lib/types/models';
import OrbShaderStrategy from './strategies/OrbShaderStrategy';
import OrbNoiseStrategy from './strategies/OrbNoiseStrategy';
import GlobStrategy from './strategies/GlobStrategy';

interface Props {
  strategy: VisualStrategyType;
  audioFeatures: AudioFeatures;
  animationParams: AnimationParams;
  className?: string;
}

function StrategyRenderer({
  strategy,
  audioFeatures,
  animationParams,
}: Omit<Props, 'className'>) {
  switch (strategy) {
    case 'orb-shader':
      return <OrbShaderStrategy audioFeatures={audioFeatures} animationParams={animationParams} />;
    case 'orb-noise':
      return <OrbNoiseStrategy audioFeatures={audioFeatures} animationParams={animationParams} />;
    case 'glob':
      return <GlobStrategy audioFeatures={audioFeatures} animationParams={animationParams} />;
    default:
      return <OrbShaderStrategy audioFeatures={audioFeatures} animationParams={animationParams} />;
  }
}

/**
 * BeatRing — 节拍冲击波环
 */
function BeatRing({ beat, color }: { beat: boolean; color: string }) {
  const ringRef = useRef<THREE.Mesh>(null);
  const scaleRef = useRef(0);
  const opacityRef = useRef(0);
  const materialRef = useRef<THREE.MeshBasicMaterial>(null);

  useFrame(() => {
    if (beat && scaleRef.current < 0.1) {
      scaleRef.current = 1.2;
      opacityRef.current = 0.5;
    }

    if (scaleRef.current > 0.1) {
      scaleRef.current += 0.06;
      opacityRef.current *= 0.93;
    }

    if (scaleRef.current > 5) {
      scaleRef.current = 0;
      opacityRef.current = 0;
    }

    if (ringRef.current) {
      ringRef.current.scale.setScalar(scaleRef.current);
    }
    if (materialRef.current) {
      materialRef.current.opacity = opacityRef.current;
    }
  });

  return (
    <mesh ref={ringRef} rotation={[Math.PI / 2, 0, 0]}>
      <ringGeometry args={[0.95, 1.0, 64]} />
      <meshBasicMaterial
        ref={materialRef}
        color={color}
        transparent
        opacity={0}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

export default function OrbVisualizer({
  strategy,
  audioFeatures,
  animationParams,
  className,
}: Props) {
  return (
    <div className={className}>
      <Canvas
        camera={{ position: [0, 0, 8], fov: 32 }}
        gl={{ antialias: true, alpha: true, toneMapping: 3 }}
        style={{ background: 'transparent' }}
        dpr={[1, 2]}
      >
        <Suspense fallback={null}>
          {/* Lighting — no Environment to avoid bright white spots */}
          <ambientLight intensity={0.15} />
          <directionalLight position={[5, 5, 5]} intensity={0.5} color="#ffffff" />
          <directionalLight
            position={[-3, -2, 4]}
            intensity={0.2}
            color={animationParams.colors[0] || '#7c3aed'}
          />

          {/* Dynamic point light — color follows state */}
          <pointLight
            color={animationParams.colors[0] || '#7c3aed'}
            intensity={0.6 + audioFeatures.volume * 1.5}
            distance={12}
            decay={2}
            position={[0, 0, 4]}
          />

          {/* Back light for rim separation */}
          <pointLight
            color={animationParams.colors[2] || '#c4b5fd'}
            intensity={0.3}
            distance={10}
            decay={2}
            position={[0, 2, -4]}
          />

          {/* Beat shockwave ring */}
          <BeatRing
            beat={audioFeatures.beat ?? false}
            color={animationParams.colors[1] || '#a78bfa'}
          />

          {/* Floating wrapper */}
          <Float
            speed={1.5}
            rotationIntensity={0.05}
            floatIntensity={0.15}
            floatingRange={[-0.03, 0.03]}
          >
            <StrategyRenderer
              strategy={strategy}
              audioFeatures={audioFeatures}
              animationParams={animationParams}
            />
          </Float>

          {/* Mouse interaction */}
          <OrbitControls
            enableZoom={false}
            enablePan={false}
            rotateSpeed={0.35}
            dampingFactor={0.06}
            enableDamping
            minPolarAngle={Math.PI * 0.25}
            maxPolarAngle={Math.PI * 0.75}
          />

          {/* Bloom glow */}
          <EffectComposer>
            <Bloom
              luminanceThreshold={0.3}
              luminanceSmoothing={0.9}
              intensity={0.7}
              mipmapBlur
            />
          </EffectComposer>
        </Suspense>
      </Canvas>
    </div>
  );
}
