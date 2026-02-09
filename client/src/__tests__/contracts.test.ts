/**
 * ═══════════════════════════════════════════════════════════════
 * 接口契约验证测试 — Phase 3 接口定义 vs Phase 4 实现
 * 验证所有具体实现严格遵守 Phase 3 定义的接口
 * 覆盖目标: 100% (接口)
 * ═══════════════════════════════════════════════════════════════
 */
import { describe, it, expect } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useAudioEngine } from '@/hooks/useAudioEngine';
import { useAgentState } from '@/hooks/useAgentState';
import {
  createSilentAudioFeatures,
  STATE_ANIMATION_PRESETS,
  VISUAL_STRATEGIES,
} from '@/lib/types/models';
import type {
  AudioFeatures,
  AgentState,
  AnimationParams,
  VisualStrategyType,
  VisualStrategyMeta,
  OrbVisualizerProps,
  AgentOrbProps,
} from '@/lib/types/models';

describe('Interface Contract Validation', () => {
  // ─── AudioFeatures Contract ─────────────────────────────────

  describe('AudioFeatures contract', () => {
    it('volume must be a number', () => {
      const af = createSilentAudioFeatures();
      expect(typeof af.volume).toBe('number');
    });

    it('spectrum must be a Uint8Array', () => {
      const af = createSilentAudioFeatures();
      expect(af.spectrum).toBeInstanceOf(Uint8Array);
    });

    it('dominantFreq must be number or undefined', () => {
      const af = createSilentAudioFeatures();
      expect(typeof af.dominantFreq === 'number' || af.dominantFreq === undefined).toBe(true);
    });

    it('beat must be boolean or undefined', () => {
      const af = createSilentAudioFeatures();
      expect(typeof af.beat === 'boolean' || af.beat === undefined).toBe(true);
    });
  });

  // ─── AgentState Contract ────────────────────────────────────

  describe('AgentState contract', () => {
    it('must be one of idle/listening/thinking/talking', () => {
      const validStates: AgentState[] = ['idle', 'listening', 'thinking', 'talking'];
      validStates.forEach((state) => {
        expect(['idle', 'listening', 'thinking', 'talking']).toContain(state);
      });
    });

    it('STATE_ANIMATION_PRESETS must have entries for all AgentStates', () => {
      const states: AgentState[] = ['idle', 'listening', 'thinking', 'talking'];
      states.forEach((state) => {
        expect(STATE_ANIMATION_PRESETS).toHaveProperty(state);
      });
    });
  });

  // ─── AnimationParams Contract ───────────────────────────────

  describe('AnimationParams contract', () => {
    const states: AgentState[] = ['idle', 'listening', 'thinking', 'talking'];

    states.forEach((state) => {
      describe(`preset for "${state}"`, () => {
        const preset = STATE_ANIMATION_PRESETS[state];

        it('speed must be a number', () => {
          expect(typeof preset.speed).toBe('number');
        });

        it('intensity must be a number', () => {
          expect(typeof preset.intensity).toBe('number');
        });

        it('colors must be an array of strings', () => {
          expect(Array.isArray(preset.colors)).toBe(true);
          preset.colors.forEach((c) => expect(typeof c).toBe('string'));
        });

        it('colors must have at least 2 entries (per Phase 3 contract)', () => {
          expect(preset.colors.length).toBeGreaterThanOrEqual(2);
        });

        it('noise must be a number between 0 and 1', () => {
          expect(typeof preset.noise).toBe('number');
          expect(preset.noise).toBeGreaterThanOrEqual(0);
          expect(preset.noise).toBeLessThanOrEqual(1);
        });
      });
    });
  });

  // ─── VisualStrategyType Contract ────────────────────────────

  describe('VisualStrategyType contract', () => {
    it('must include orb-shader, orb-noise, and glob', () => {
      const types: VisualStrategyType[] = ['orb-shader', 'orb-noise', 'glob'];
      expect(types).toHaveLength(3);
    });

    it('VISUAL_STRATEGIES must match VisualStrategyType values', () => {
      const metaTypes = VISUAL_STRATEGIES.map((s) => s.type);
      expect(metaTypes).toContain('orb-shader');
      expect(metaTypes).toContain('orb-noise');
      expect(metaTypes).toContain('glob');
    });

    it('each VisualStrategyMeta must have type, name, description, origin', () => {
      VISUAL_STRATEGIES.forEach((s: VisualStrategyMeta) => {
        expect(typeof s.type).toBe('string');
        expect(typeof s.name).toBe('string');
        expect(typeof s.description).toBe('string');
        expect(typeof s.origin).toBe('string');
      });
    });
  });

  // ─── UseAudioEngineResult Contract ──────────────────────────

  describe('UseAudioEngineResult contract', () => {
    it('must return audioFeatures conforming to AudioFeatures interface', () => {
      const { result } = renderHook(() => useAudioEngine());
      const af = result.current.audioFeatures;
      expect(typeof af.volume).toBe('number');
      expect(af.spectrum).toBeInstanceOf(Uint8Array);
    });

    it('must return startEngine as a function', () => {
      const { result } = renderHook(() => useAudioEngine());
      expect(typeof result.current.startEngine).toBe('function');
    });

    it('must return stopEngine as a function', () => {
      const { result } = renderHook(() => useAudioEngine());
      expect(typeof result.current.stopEngine).toBe('function');
    });

    it('must return status as stopped/running/error', () => {
      const { result } = renderHook(() => useAudioEngine());
      expect(['stopped', 'running', 'error']).toContain(result.current.status);
    });
  });

  // ─── UseAgentStateResult Contract ───────────────────────────

  describe('UseAgentStateResult contract', () => {
    it('must return agentState as a valid AgentState', () => {
      const { result } = renderHook(() => useAgentState('idle'));
      expect(['idle', 'listening', 'thinking', 'talking']).toContain(result.current.agentState);
    });

    it('must return setAgentState as a function', () => {
      const { result } = renderHook(() => useAgentState('idle'));
      expect(typeof result.current.setAgentState).toBe('function');
    });

    it('must return animationParams conforming to AnimationParams interface', () => {
      const { result } = renderHook(() => useAgentState('idle'));
      const ap = result.current.animationParams;
      expect(typeof ap.speed).toBe('number');
      expect(typeof ap.intensity).toBe('number');
      expect(Array.isArray(ap.colors)).toBe(true);
      expect(typeof ap.noise).toBe('number');
    });
  });

  // ─── OrbVisualizerProps Contract ────────────────────────────

  describe('OrbVisualizerProps contract', () => {
    it('should accept valid props structure', () => {
      const props: OrbVisualizerProps = {
        strategy: 'orb-shader',
        audioFeatures: createSilentAudioFeatures(),
        animationParams: STATE_ANIMATION_PRESETS.idle,
      };
      expect(props.strategy).toBeDefined();
      expect(props.audioFeatures).toBeDefined();
      expect(props.animationParams).toBeDefined();
    });

    it('className should be optional', () => {
      const props: OrbVisualizerProps = {
        strategy: 'glob',
        audioFeatures: createSilentAudioFeatures(),
        animationParams: STATE_ANIMATION_PRESETS.talking,
      };
      expect(props.className).toBeUndefined();
    });
  });

  // ─── AgentOrbProps Contract ─────────────────────────────────

  describe('AgentOrbProps contract', () => {
    it('agentState is required', () => {
      const props: AgentOrbProps = { agentState: 'idle' };
      expect(props.agentState).toBeDefined();
    });

    it('strategy, colors, className are optional', () => {
      const props: AgentOrbProps = { agentState: 'listening' };
      expect(props.strategy).toBeUndefined();
      expect(props.colors).toBeUndefined();
      expect(props.className).toBeUndefined();
    });
  });
});
