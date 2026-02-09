/**
 * ═══════════════════════════════════════════════════════════════
 * 单元测试 — useAgentState Hook (状态管理层)
 * 覆盖目标: 100% (核心业务逻辑)
 * ═══════════════════════════════════════════════════════════════
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useAgentState, lerp, lerpColor } from '@/hooks/useAgentState';
import { STATE_ANIMATION_PRESETS } from '@/lib/types/models';
import type { AgentState } from '@/lib/types/models';

describe('useAgentState Hook', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  // ─── Initialization ─────────────────────────────────────────

  describe('initialization', () => {
    it('should initialize with the provided state', () => {
      const { result } = renderHook(() => useAgentState('idle'));
      expect(result.current.agentState).toBe('idle');
    });

    it('should initialize with idle state by default', () => {
      const { result } = renderHook(() => useAgentState());
      expect(result.current.agentState).toBe('idle');
    });

    it('should initialize animationParams matching the initial state preset', () => {
      const { result } = renderHook(() => useAgentState('listening'));
      const preset = STATE_ANIMATION_PRESETS.listening;
      expect(result.current.animationParams.speed).toBe(preset.speed);
      expect(result.current.animationParams.intensity).toBe(preset.intensity);
    });

    it('should accept all four valid AgentState values', () => {
      const states: AgentState[] = ['idle', 'listening', 'thinking', 'talking'];
      states.forEach((state) => {
        const { result } = renderHook(() => useAgentState(state));
        expect(result.current.agentState).toBe(state);
      });
    });
  });

  // ─── State transitions ─────────────────────────────────────

  describe('state transitions', () => {
    it('should update agentState when setAgentState is called', () => {
      const { result } = renderHook(() => useAgentState('idle'));
      act(() => {
        result.current.setAgentState('listening');
      });
      expect(result.current.agentState).toBe('listening');
    });

    it('should transition through all states', () => {
      const { result } = renderHook(() => useAgentState('idle'));
      const transitions: AgentState[] = ['listening', 'thinking', 'talking', 'idle'];
      transitions.forEach((state) => {
        act(() => {
          result.current.setAgentState(state);
        });
        expect(result.current.agentState).toBe(state);
      });
    });

    it('should handle rapid state changes', () => {
      const { result } = renderHook(() => useAgentState('idle'));
      act(() => {
        result.current.setAgentState('listening');
        result.current.setAgentState('thinking');
        result.current.setAgentState('talking');
      });
      expect(result.current.agentState).toBe('talking');
    });

    it('should handle setting the same state repeatedly', () => {
      const { result } = renderHook(() => useAgentState('idle'));
      act(() => {
        result.current.setAgentState('idle');
        result.current.setAgentState('idle');
      });
      expect(result.current.agentState).toBe('idle');
    });
  });

  // ─── AnimationParams structure ──────────────────────────────

  describe('animationParams structure', () => {
    it('should always have speed, intensity, colors, and noise', () => {
      const { result } = renderHook(() => useAgentState('idle'));
      const params = result.current.animationParams;
      expect(typeof params.speed).toBe('number');
      expect(typeof params.intensity).toBe('number');
      expect(Array.isArray(params.colors)).toBe(true);
      expect(typeof params.noise).toBe('number');
    });

    it('should have at least 2 colors in animationParams', () => {
      const { result } = renderHook(() => useAgentState('idle'));
      expect(result.current.animationParams.colors.length).toBeGreaterThanOrEqual(2);
    });
  });

  // ─── Return type contract ───────────────────────────────────

  describe('return type contract (UseAgentStateResult)', () => {
    it('should return agentState as a string', () => {
      const { result } = renderHook(() => useAgentState('idle'));
      expect(typeof result.current.agentState).toBe('string');
    });

    it('should return setAgentState as a function', () => {
      const { result } = renderHook(() => useAgentState('idle'));
      expect(typeof result.current.setAgentState).toBe('function');
    });

    it('should return animationParams as an object', () => {
      const { result } = renderHook(() => useAgentState('idle'));
      expect(typeof result.current.animationParams).toBe('object');
    });
  });
});

// ─── Utility function tests ───────────────────────────────────

describe('lerp utility', () => {
  it('should return a when t=0', () => {
    expect(lerp(0, 10, 0)).toBe(0);
  });

  it('should return b when t=1', () => {
    expect(lerp(0, 10, 1)).toBe(10);
  });

  it('should return midpoint when t=0.5', () => {
    expect(lerp(0, 10, 0.5)).toBe(5);
  });

  it('should handle negative values', () => {
    expect(lerp(-10, 10, 0.5)).toBe(0);
  });

  it('should handle same values', () => {
    expect(lerp(5, 5, 0.5)).toBe(5);
  });
});

describe('lerpColor utility', () => {
  it('should return first color when t=0', () => {
    expect(lerpColor('#000000', '#ffffff', 0)).toBe('#000000');
  });

  it('should return second color when t=1', () => {
    expect(lerpColor('#000000', '#ffffff', 1)).toBe('#ffffff');
  });

  it('should return midpoint color when t=0.5', () => {
    const result = lerpColor('#000000', '#ffffff', 0.5);
    // Each channel should be ~128 (0x80)
    expect(result).toMatch(/^#[0-9a-f]{6}$/);
    // Parse and check approximate midpoint
    const r = parseInt(result.slice(1, 3), 16);
    expect(r).toBeGreaterThanOrEqual(126);
    expect(r).toBeLessThanOrEqual(130);
  });

  it('should handle same colors', () => {
    expect(lerpColor('#ff0000', '#ff0000', 0.5)).toBe('#ff0000');
  });

  it('should produce valid hex output for any t', () => {
    const hexRegex = /^#[0-9a-f]{6}$/;
    for (let t = 0; t <= 1; t += 0.1) {
      expect(lerpColor('#123456', '#abcdef', t)).toMatch(hexRegex);
    }
  });
});
