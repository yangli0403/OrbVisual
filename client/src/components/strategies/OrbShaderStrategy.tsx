/**
 * ═══════════════════════════════════════════════════════════════
 * OrbShaderStrategy — GLSL着色器驱动的Orb
 * 灵感来源: ElevenLabs UI
 * Design: "Dark Matter Observatory"
 * 
 * 特征：柔和的有机形变 + 丰富的色彩渐变 + 菲涅尔边缘光
 * ═══════════════════════════════════════════════════════════════
 */
import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { AudioFeatures, AnimationParams } from '@/lib/types/models';

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uIntensity;
  uniform float uVolume;
  uniform float uSpeed;
  
  varying vec2 vUv;
  varying float vDisplacement;
  varying vec3 vNormal;
  varying vec3 vViewPosition;
  varying vec3 vWorldPosition;
  
  // Simplex 3D noise
  vec4 permute(vec4 x) { return mod(((x*34.0)+1.0)*x, 289.0); }
  vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
  
  float snoise(vec3 v) {
    const vec2 C = vec2(1.0/6.0, 1.0/3.0);
    const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
    vec3 i  = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);
    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);
    vec3 x1 = x0 - i1 + C.xxx;
    vec3 x2 = x0 - i2 + C.yyy;
    vec3 x3 = x0 - D.yyy;
    i = mod(i, 289.0);
    vec4 p = permute(permute(permute(
              i.z + vec4(0.0, i1.z, i2.z, 1.0))
            + i.y + vec4(0.0, i1.y, i2.y, 1.0))
            + i.x + vec4(0.0, i1.x, i2.x, 1.0));
    float n_ = 1.0/7.0;
    vec3 ns = n_ * D.wyz - D.xzx;
    vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_);
    vec4 x = x_ * ns.x + ns.yyyy;
    vec4 y = y_ * ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);
    vec4 b0 = vec4(x.xy, y.xy);
    vec4 b1 = vec4(x.zw, y.zw);
    vec4 s0 = floor(b0)*2.0 + 1.0;
    vec4 s1 = floor(b1)*2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));
    vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy;
    vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww;
    vec3 p0 = vec3(a0.xy, h.x);
    vec3 p1 = vec3(a0.zw, h.y);
    vec3 p2 = vec3(a1.xy, h.z);
    vec3 p3 = vec3(a1.zw, h.w);
    vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
    p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
    vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
    m = m * m;
    return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
  }
  
  void main() {
    vUv = uv;
    
    float time = uTime * uSpeed;
    
    // Multi-octave noise for organic deformation
    float n1 = snoise(position * 0.9 + time * 0.35) * 0.55;
    float n2 = snoise(position * 2.0 + time * 0.6) * 0.25;
    float n3 = snoise(position * 4.5 + time * 0.9) * 0.08;
    
    float noiseVal = (n1 + n2 + n3) * uIntensity * 0.12;
    float audioDisp = uVolume * uIntensity * 0.18 * (1.0 + snoise(position * 3.0 + time) * 0.4);
    
    float displacement = noiseVal + audioDisp;
    vDisplacement = displacement;
    
    vec3 newPosition = position + normal * displacement;
    
    vNormal = normalize(normalMatrix * normal);
    vec4 mvPosition = modelViewMatrix * vec4(newPosition, 1.0);
    vViewPosition = mvPosition.xyz;
    vWorldPosition = (modelMatrix * vec4(newPosition, 1.0)).xyz;
    
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const fragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uVolume;
  uniform vec3 uColor1;
  uniform vec3 uColor2;
  uniform vec3 uColor3;
  
  varying vec2 vUv;
  varying float vDisplacement;
  varying vec3 vNormal;
  varying vec3 vViewPosition;
  varying vec3 vWorldPosition;
  
  void main() {
    vec3 viewDir = normalize(-vViewPosition);
    
    // Fresnel — strong edge glow
    float fresnel = pow(1.0 - max(dot(viewDir, vNormal), 0.0), 3.5);
    
    // Multi-axis gradient for rich color mixing
    float yGrad = smoothstep(0.0, 1.0, vUv.y);
    float dispGrad = smoothstep(-0.08, 0.12, vDisplacement);
    float timeWave = sin(uTime * 0.12 + vUv.y * 3.14159) * 0.5 + 0.5;
    
    // Three-color blend
    vec3 baseColor = mix(uColor1, uColor2, yGrad);
    baseColor = mix(baseColor, uColor3, dispGrad * 0.5 + timeWave * 0.2);
    
    // Specular highlights (two lights)
    vec3 lightDir1 = normalize(vec3(1.0, 1.0, 2.0));
    vec3 lightDir2 = normalize(vec3(-1.5, 0.5, 1.0));
    vec3 halfDir1 = normalize(lightDir1 + viewDir);
    vec3 halfDir2 = normalize(lightDir2 + viewDir);
    float spec1 = pow(max(dot(vNormal, halfDir1), 0.0), 40.0) * 0.45;
    float spec2 = pow(max(dot(vNormal, halfDir2), 0.0), 24.0) * 0.2;
    
    vec3 specColor = mix(vec3(1.0), uColor3, 0.3);
    baseColor += (spec1 + spec2) * specColor;
    
    // Fresnel rim glow — uses lighter color
    vec3 rimColor = mix(uColor2, uColor3, 0.6);
    baseColor += fresnel * rimColor * (0.65 + uVolume * 0.5);
    
    // Subsurface scattering
    float sss = pow(max(dot(viewDir, -vNormal), 0.0), 1.8) * 0.1;
    baseColor += sss * uColor1 * 1.3;
    
    // Inner luminance
    float innerGlow = smoothstep(-0.03, 0.08, vDisplacement) * 0.15;
    baseColor += innerGlow * mix(uColor1, uColor2, 0.5);
    
    float alpha = 0.9 + fresnel * 0.1;
    
    gl_FragColor = vec4(baseColor, alpha);
  }
`;

interface Props {
  audioFeatures: AudioFeatures;
  animationParams: AnimationParams;
}

export default function OrbShaderStrategy({ audioFeatures, animationParams }: Props) {
  const meshRef = useRef<THREE.Mesh>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uIntensity: { value: 0.5 },
      uVolume: { value: 0 },
      uSpeed: { value: 0.3 },
      uColor1: { value: new THREE.Color('#7c3aed') },
      uColor2: { value: new THREE.Color('#a78bfa') },
      uColor3: { value: new THREE.Color('#c4b5fd') },
    }),
    []
  );

  useFrame((state) => {
    const { clock } = state;
    uniforms.uTime.value = clock.getElapsedTime();
    uniforms.uIntensity.value = animationParams.intensity;
    uniforms.uVolume.value = audioFeatures.volume;
    uniforms.uSpeed.value = animationParams.speed;

    if (animationParams.colors[0]) uniforms.uColor1.value.set(animationParams.colors[0]);
    if (animationParams.colors[1]) uniforms.uColor2.value.set(animationParams.colors[1]);
    if (animationParams.colors[2]) uniforms.uColor3.value.set(animationParams.colors[2]);

    if (meshRef.current) {
      meshRef.current.rotation.y += 0.0015 * animationParams.speed;
      meshRef.current.rotation.x += 0.0008 * animationParams.speed;
    }
  });

  return (
    <mesh ref={meshRef}>
      <icosahedronGeometry args={[1.5, 64]} />
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
      />
    </mesh>
  );
}
