/**
 * ═══════════════════════════════════════════════════════════════
 * 单元测试 — useAudioEngine Hook (音频引擎层)
 * 覆盖目标: 100% (核心业务逻辑)
 * ═══════════════════════════════════════════════════════════════
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useAudioEngine } from '@/hooks/useAudioEngine';

describe('useAudioEngine Hook', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  // ─── Initialization ─────────────────────────────────────────

  describe('initialization', () => {
    it('should start with status "stopped"', () => {
      const { result } = renderHook(() => useAudioEngine());
      expect(result.current.status).toBe('stopped');
    });

    it('should start with silent audio features', () => {
      const { result } = renderHook(() => useAudioEngine());
      expect(result.current.audioFeatures.volume).toBe(0);
      expect(result.current.audioFeatures.spectrum).toBeInstanceOf(Uint8Array);
      expect(result.current.audioFeatures.beat).toBe(false);
    });

    it('should provide startEngine function', () => {
      const { result } = renderHook(() => useAudioEngine());
      expect(typeof result.current.startEngine).toBe('function');
    });

    it('should provide stopEngine function', () => {
      const { result } = renderHook(() => useAudioEngine());
      expect(typeof result.current.stopEngine).toBe('function');
    });
  });

  // ─── Start engine ──────────────────────────────────────────

  describe('startEngine', () => {
    it('should change status to "running" after start', async () => {
      const { result } = renderHook(() => useAudioEngine());
      await act(async () => {
        await result.current.startEngine();
      });
      expect(result.current.status).toBe('running');
    });

    it('should change status to "error" if getUserMedia fails', async () => {
      // Override mock to reject
      const original = navigator.mediaDevices.getUserMedia;
      Object.defineProperty(navigator.mediaDevices, 'getUserMedia', {
        value: () => Promise.reject(new Error('Permission denied')),
        writable: true,
      });

      const { result } = renderHook(() => useAudioEngine());
      await act(async () => {
        await result.current.startEngine();
      });
      expect(result.current.status).toBe('error');

      // Restore
      Object.defineProperty(navigator.mediaDevices, 'getUserMedia', {
        value: original,
        writable: true,
      });
    });
  });

  // ─── Stop engine ───────────────────────────────────────────

  describe('stopEngine', () => {
    it('should change status to "stopped" after stop', async () => {
      const { result } = renderHook(() => useAudioEngine());
      await act(async () => {
        await result.current.startEngine();
      });
      act(() => {
        result.current.stopEngine();
      });
      expect(result.current.status).toBe('stopped');
    });

    it('should reset audio features to silent after stop', async () => {
      const { result } = renderHook(() => useAudioEngine());
      await act(async () => {
        await result.current.startEngine();
      });
      act(() => {
        result.current.stopEngine();
      });
      expect(result.current.audioFeatures.volume).toBe(0);
      expect(result.current.audioFeatures.beat).toBe(false);
    });

    it('should be safe to call stopEngine when already stopped', () => {
      const { result } = renderHook(() => useAudioEngine());
      expect(() => {
        act(() => {
          result.current.stopEngine();
        });
      }).not.toThrow();
      expect(result.current.status).toBe('stopped');
    });
  });

  // ─── Return type contract ───────────────────────────────────

  describe('return type contract (UseAudioEngineResult)', () => {
    it('should return audioFeatures with volume, spectrum, dominantFreq, beat', () => {
      const { result } = renderHook(() => useAudioEngine());
      const af = result.current.audioFeatures;
      expect('volume' in af).toBe(true);
      expect('spectrum' in af).toBe(true);
      expect('dominantFreq' in af).toBe(true);
      expect('beat' in af).toBe(true);
    });

    it('should return status as one of stopped/running/error', () => {
      const { result } = renderHook(() => useAudioEngine());
      expect(['stopped', 'running', 'error']).toContain(result.current.status);
    });
  });

  // ─── Cleanup ───────────────────────────────────────────────

  describe('cleanup on unmount', () => {
    it('should not throw when unmounting while running', async () => {
      const { result, unmount } = renderHook(() => useAudioEngine());
      await act(async () => {
        await result.current.startEngine();
      });
      expect(() => unmount()).not.toThrow();
    });

    it('should not throw when unmounting while stopped', () => {
      const { unmount } = renderHook(() => useAudioEngine());
      expect(() => unmount()).not.toThrow();
    });
  });
});
