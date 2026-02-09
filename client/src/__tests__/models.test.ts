/**
 * ═══════════════════════════════════════════════════════════════
 * 单元测试 — models.ts (核心数据模型)
 * 覆盖目标: 100% (核心业务逻辑)
 * ═══════════════════════════════════════════════════════════════
 */
import { describe, it, expect } from 'vitest';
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
  OrbVisualizerProps,
  AgentOrbProps,
} from '@/lib/types/models';

describe('models.ts — Core Data Models', () => {
  // ─── AudioFeatures ──────────────────────────────────────────

  describe('createSilentAudioFeatures()', () => {
    it('should return an AudioFeatures object with volume 0', () => {
      const features = createSilentAudioFeatures();
      expect(features.volume).toBe(0);
    });

    it('should return a Uint8Array spectrum of length 128', () => {
      const features = createSilentAudioFeatures();
      expect(features.spectrum).toBeInstanceOf(Uint8Array);
      expect(features.spectrum.length).toBe(128);
    });

    it('should have all spectrum values at 0', () => {
      const features = createSilentAudioFeatures();
      const allZero = features.spectrum.every((v) => v === 0);
      expect(allZero).toBe(true);
    });

    it('should return dominantFreq as 0', () => {
      const features = createSilentAudioFeatures();
      expect(features.dominantFreq).toBe(0);
    });

    it('should return beat as false', () => {
      const features = createSilentAudioFeatures();
      expect(features.beat).toBe(false);
    });

    it('should return a new object each time (no shared references)', () => {
      const a = createSilentAudioFeatures();
      const b = createSilentAudioFeatures();
      expect(a).not.toBe(b);
      expect(a.spectrum).not.toBe(b.spectrum);
    });
  });

  // ─── AudioFeatures interface compliance ─────────────────────

  describe('AudioFeatures interface', () => {
    it('should accept valid AudioFeatures with all required fields', () => {
      const features: AudioFeatures = {
        volume: 0.5,
        spectrum: new Uint8Array(128),
      };
      expect(features.volume).toBe(0.5);
      expect(features.spectrum.length).toBe(128);
    });

    it('should accept AudioFeatures with optional fields', () => {
      const features: AudioFeatures = {
        volume: 0.8,
        spectrum: new Uint8Array(64),
        dominantFreq: 440,
        beat: true,
      };
      expect(features.dominantFreq).toBe(440);
      expect(features.beat).toBe(true);
    });

    it('should accept volume at boundary values', () => {
      const min: AudioFeatures = { volume: 0, spectrum: new Uint8Array(0) };
      const max: AudioFeatures = { volume: 1, spectrum: new Uint8Array(0) };
      expect(min.volume).toBe(0);
      expect(max.volume).toBe(1);
    });
  });

  // ─── AgentState ─────────────────────────────────────────────

  describe('AgentState type', () => {
    it('should accept all four valid states', () => {
      const states: AgentState[] = ['idle', 'listening', 'thinking', 'talking'];
      expect(states).toHaveLength(4);
      states.forEach((s) => {
        expect(['idle', 'listening', 'thinking', 'talking']).toContain(s);
      });
    });
  });

  // ─── STATE_ANIMATION_PRESETS ────────────────────────────────

  describe('STATE_ANIMATION_PRESETS', () => {
    const states: AgentState[] = ['idle', 'listening', 'thinking', 'talking'];

    it('should have presets for all four AgentStates', () => {
      states.forEach((state) => {
        expect(STATE_ANIMATION_PRESETS[state]).toBeDefined();
      });
    });

    it('each preset should have valid speed (positive number)', () => {
      states.forEach((state) => {
        const preset = STATE_ANIMATION_PRESETS[state];
        expect(typeof preset.speed).toBe('number');
        expect(preset.speed).toBeGreaterThan(0);
      });
    });

    it('each preset should have valid intensity (positive number)', () => {
      states.forEach((state) => {
        const preset = STATE_ANIMATION_PRESETS[state];
        expect(typeof preset.intensity).toBe('number');
        expect(preset.intensity).toBeGreaterThan(0);
      });
    });

    it('each preset should have at least 2 colors', () => {
      states.forEach((state) => {
        const preset = STATE_ANIMATION_PRESETS[state];
        expect(preset.colors.length).toBeGreaterThanOrEqual(2);
      });
    });

    it('each preset color should be a valid hex color string', () => {
      const hexRegex = /^#[0-9a-fA-F]{6}$/;
      states.forEach((state) => {
        STATE_ANIMATION_PRESETS[state].colors.forEach((color) => {
          expect(color).toMatch(hexRegex);
        });
      });
    });

    it('each preset should have noise between 0 and 1', () => {
      states.forEach((state) => {
        const preset = STATE_ANIMATION_PRESETS[state];
        expect(preset.noise).toBeGreaterThanOrEqual(0);
        expect(preset.noise).toBeLessThanOrEqual(1);
      });
    });

    it('different states should have different speed values', () => {
      const speeds = states.map((s) => STATE_ANIMATION_PRESETS[s].speed);
      const uniqueSpeeds = new Set(speeds);
      expect(uniqueSpeeds.size).toBe(4);
    });

    it('different states should have different primary colors', () => {
      const primaryColors = states.map((s) => STATE_ANIMATION_PRESETS[s].colors[0]);
      const uniqueColors = new Set(primaryColors);
      expect(uniqueColors.size).toBe(4);
    });
  });

  // ─── AnimationParams interface ──────────────────────────────

  describe('AnimationParams interface', () => {
    it('should accept valid AnimationParams', () => {
      const params: AnimationParams = {
        speed: 1.0,
        intensity: 2.0,
        colors: ['#ff0000', '#00ff00', '#0000ff'],
        noise: 0.5,
      };
      expect(params.speed).toBe(1.0);
      expect(params.colors).toHaveLength(3);
    });
  });

  // ─── VISUAL_STRATEGIES ──────────────────────────────────────

  describe('VISUAL_STRATEGIES', () => {
    it('should contain exactly 3 strategies', () => {
      expect(VISUAL_STRATEGIES).toHaveLength(3);
    });

    it('should include orb-shader, orb-noise, and glob types', () => {
      const types = VISUAL_STRATEGIES.map((s) => s.type);
      expect(types).toContain('orb-shader');
      expect(types).toContain('orb-noise');
      expect(types).toContain('glob');
    });

    it('each strategy should have name, description, and origin', () => {
      VISUAL_STRATEGIES.forEach((s) => {
        expect(s.name).toBeTruthy();
        expect(s.description).toBeTruthy();
        expect(s.origin).toBeTruthy();
      });
    });

    it('strategy types should be unique', () => {
      const types = VISUAL_STRATEGIES.map((s) => s.type);
      expect(new Set(types).size).toBe(types.length);
    });
  });

  // ─── VisualStrategyType ─────────────────────────────────────

  describe('VisualStrategyType', () => {
    it('should accept all three valid strategy types', () => {
      const types: VisualStrategyType[] = ['orb-shader', 'orb-noise', 'glob'];
      expect(types).toHaveLength(3);
    });
  });

  // ─── Component Props interfaces ─────────────────────────────

  describe('OrbVisualizerProps interface', () => {
    it('should accept valid props', () => {
      const props: OrbVisualizerProps = {
        strategy: 'orb-shader',
        audioFeatures: createSilentAudioFeatures(),
        animationParams: STATE_ANIMATION_PRESETS.idle,
      };
      expect(props.strategy).toBe('orb-shader');
      expect(props.className).toBeUndefined();
    });

    it('should accept optional className', () => {
      const props: OrbVisualizerProps = {
        strategy: 'glob',
        audioFeatures: createSilentAudioFeatures(),
        animationParams: STATE_ANIMATION_PRESETS.talking,
        className: 'w-full h-full',
      };
      expect(props.className).toBe('w-full h-full');
    });
  });

  describe('AgentOrbProps interface', () => {
    it('should accept minimal props', () => {
      const props: AgentOrbProps = {
        agentState: 'idle',
      };
      expect(props.agentState).toBe('idle');
      expect(props.strategy).toBeUndefined();
    });

    it('should accept all optional props', () => {
      const props: AgentOrbProps = {
        agentState: 'talking',
        strategy: 'orb-noise',
        colors: ['#ff0000', '#00ff00'],
        className: 'custom-class',
      };
      expect(props.strategy).toBe('orb-noise');
      expect(props.colors).toHaveLength(2);
    });
  });
});
