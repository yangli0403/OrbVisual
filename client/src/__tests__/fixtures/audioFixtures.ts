/**
 * 测试数据 Fixtures — 音频特征
 * 提供各种场景下的 AudioFeatures 测试数据
 */
import type { AudioFeatures } from '@/lib/types/models';

/** 完全静默 */
export const silentAudio: AudioFeatures = {
  volume: 0,
  spectrum: new Uint8Array(128),
  dominantFreq: 0,
  beat: false,
};

/** 低音量说话 */
export const lowVolumeAudio: AudioFeatures = {
  volume: 0.15,
  spectrum: (() => {
    const s = new Uint8Array(128);
    for (let i = 0; i < 128; i++) s[i] = Math.floor(Math.random() * 40);
    return s;
  })(),
  dominantFreq: 220,
  beat: false,
};

/** 中等音量 */
export const mediumVolumeAudio: AudioFeatures = {
  volume: 0.5,
  spectrum: (() => {
    const s = new Uint8Array(128);
    for (let i = 0; i < 128; i++) s[i] = Math.floor(Math.random() * 128);
    return s;
  })(),
  dominantFreq: 440,
  beat: false,
};

/** 高音量 + 节拍 */
export const loudBeatAudio: AudioFeatures = {
  volume: 0.95,
  spectrum: (() => {
    const s = new Uint8Array(128);
    for (let i = 0; i < 128; i++) s[i] = Math.floor(128 + Math.random() * 127);
    return s;
  })(),
  dominantFreq: 880,
  beat: true,
};

/** 边界值：最大音量 */
export const maxVolumeAudio: AudioFeatures = {
  volume: 1.0,
  spectrum: new Uint8Array(128).fill(255),
  dominantFreq: 4000,
  beat: true,
};

/** 边界值：空频谱 */
export const emptySpectrumAudio: AudioFeatures = {
  volume: 0.3,
  spectrum: new Uint8Array(0),
  dominantFreq: undefined,
  beat: undefined,
};
