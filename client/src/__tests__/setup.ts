/**
 * Vitest 全局测试设置
 * 模拟浏览器环境中不存在的 API
 */
import '@testing-library/jest-dom';

// Mock Web Audio API
class MockAnalyserNode {
  fftSize = 256;
  frequencyBinCount = 128;
  smoothingTimeConstant = 0.8;
  getByteFrequencyData(array: Uint8Array) {
    for (let i = 0; i < array.length; i++) {
      array[i] = Math.floor(Math.random() * 256);
    }
  }
  getByteTimeDomainData(array: Uint8Array) {
    for (let i = 0; i < array.length; i++) {
      array[i] = 128;
    }
  }
}

class MockMediaStreamSource {
  connect(_dest: unknown) {}
  disconnect() {}
}

class MockAudioContext {
  sampleRate = 44100;
  state: AudioContextState = 'running';
  createAnalyser() {
    return new MockAnalyserNode();
  }
  createMediaStreamSource(_stream: unknown) {
    return new MockMediaStreamSource();
  }
  close() {
    this.state = 'closed';
    return Promise.resolve();
  }
}

// @ts-expect-error mock
globalThis.AudioContext = MockAudioContext;
// @ts-expect-error mock
globalThis.webkitAudioContext = MockAudioContext;

// Mock requestAnimationFrame / cancelAnimationFrame
let rafId = 0;
const rafCallbacks = new Map<number, FrameRequestCallback>();

globalThis.requestAnimationFrame = (cb: FrameRequestCallback) => {
  const id = ++rafId;
  rafCallbacks.set(id, cb);
  // Execute immediately in test environment
  setTimeout(() => {
    if (rafCallbacks.has(id)) {
      rafCallbacks.delete(id);
      cb(performance.now());
    }
  }, 0);
  return id;
};

globalThis.cancelAnimationFrame = (id: number) => {
  rafCallbacks.delete(id);
};

// Mock navigator.mediaDevices
Object.defineProperty(globalThis.navigator, 'mediaDevices', {
  value: {
    getUserMedia: async () => ({
      getTracks: () => [{ stop: () => {} }],
    }),
  },
  writable: true,
});

// Mock ResizeObserver
globalThis.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
} as unknown as typeof ResizeObserver;

// Mock canvas context for StarDust
HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement) {
  return {
    clearRect: () => {},
    beginPath: () => {},
    arc: () => {},
    fill: () => {},
    fillStyle: '',
    canvas: this,
  } as unknown as CanvasRenderingContext2D;
} as unknown as typeof HTMLCanvasElement.prototype.getContext;
