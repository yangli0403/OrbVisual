/**
 * ═══════════════════════════════════════════════════════════════
 * useAgentState — AI代理状态管理 Hook
 * 管理 AgentState 并平滑插值 AnimationParams
 * ═══════════════════════════════════════════════════════════════
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  type AgentState,
  type AnimationParams,
  STATE_ANIMATION_PRESETS,
} from '@/lib/types/models';

function lerpColor(a: string, b: string, t: number): string {
  const parseHex = (hex: string) => {
    const h = hex.replace('#', '');
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  };
  const [r1, g1, b1] = parseHex(a);
  const [r2, g2, b2] = parseHex(b);
  const r = Math.round(r1 + (r2 - r1) * t);
  const g = Math.round(g1 + (g2 - g1) * t);
  const bl = Math.round(b1 + (b2 - b1) * t);
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${bl.toString(16).padStart(2, '0')}`;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export interface UseAgentStateResult {
  agentState: AgentState;
  setAgentState: (newState: AgentState) => void;
  animationParams: AnimationParams;
}

export function useAgentState(initialState: AgentState = 'idle'): UseAgentStateResult {
  const [agentState, setAgentState] = useState<AgentState>(initialState);
  const [animationParams, setAnimationParams] = useState<AnimationParams>(
    STATE_ANIMATION_PRESETS[initialState]
  );

  const currentParamsRef = useRef<AnimationParams>(STATE_ANIMATION_PRESETS[initialState]);
  const targetParamsRef = useRef<AnimationParams>(STATE_ANIMATION_PRESETS[initialState]);
  const rafRef = useRef<number>(0);

  const interpolate = useCallback(() => {
    const current = currentParamsRef.current;
    const target = targetParamsRef.current;
    const t = 0.08; // Smooth interpolation factor (~60fps → ~0.5s transition)

    const newParams: AnimationParams = {
      speed: lerp(current.speed, target.speed, t),
      intensity: lerp(current.intensity, target.intensity, t),
      noise: lerp(current.noise, target.noise, t),
      colors: current.colors.map((c, i) =>
        lerpColor(c, target.colors[i] ?? target.colors[0], t)
      ),
    };

    currentParamsRef.current = newParams;
    setAnimationParams({ ...newParams });
    rafRef.current = requestAnimationFrame(interpolate);
  }, []);

  useEffect(() => {
    targetParamsRef.current = STATE_ANIMATION_PRESETS[agentState];
  }, [agentState]);

  useEffect(() => {
    rafRef.current = requestAnimationFrame(interpolate);
    return () => cancelAnimationFrame(rafRef.current);
  }, [interpolate]);

  return { agentState, setAgentState, animationParams };
}

// Export utility functions for testing
export { lerp, lerpColor };
