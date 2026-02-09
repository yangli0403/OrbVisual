/**
 * ═══════════════════════════════════════════════════════════════
 * useAudioEngine — 音频引擎 Hook
 * 封装 Web Audio API，从麦克风提取实时音频特征
 * ═══════════════════════════════════════════════════════════════
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { type AudioFeatures, createSilentAudioFeatures } from '@/lib/types/models';

export type AudioEngineStatus = 'stopped' | 'running' | 'error';

export interface UseAudioEngineResult {
  audioFeatures: AudioFeatures;
  startEngine: () => Promise<void>;
  stopEngine: () => void;
  status: AudioEngineStatus;
}

export function useAudioEngine(): UseAudioEngineResult {
  const [status, setStatus] = useState<AudioEngineStatus>('stopped');
  const [audioFeatures, setAudioFeatures] = useState<AudioFeatures>(createSilentAudioFeatures);

  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number>(0);

  // Beat detection state
  const prevVolumeRef = useRef(0);
  const beatThreshold = 0.15;

  const processAudio = useCallback(() => {
    const analyser = analyserRef.current;
    if (!analyser) return;

    const spectrum = new Uint8Array(analyser.frequencyBinCount);
    analyser.getByteFrequencyData(spectrum);

    // Calculate volume (RMS)
    let sum = 0;
    for (let i = 0; i < spectrum.length; i++) {
      const normalized = spectrum[i] / 255;
      sum += normalized * normalized;
    }
    const volume = Math.min(Math.sqrt(sum / spectrum.length) * 2, 1);

    // Find dominant frequency
    let maxVal = 0;
    let maxIdx = 0;
    for (let i = 0; i < spectrum.length; i++) {
      if (spectrum[i] > maxVal) {
        maxVal = spectrum[i];
        maxIdx = i;
      }
    }
    const sampleRate = audioContextRef.current?.sampleRate ?? 44100;
    const dominantFreq = (maxIdx * sampleRate) / (analyser.fftSize);

    // Simple beat detection
    const beat = volume - prevVolumeRef.current > beatThreshold;
    prevVolumeRef.current = volume;

    setAudioFeatures({
      volume,
      spectrum,
      dominantFreq,
      beat,
    });

    rafRef.current = requestAnimationFrame(processAudio);
  }, []);

  const startEngine = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const audioContext = new AudioContext();
      const source = audioContext.createMediaStreamSource(stream);
      const analyser = audioContext.createAnalyser();

      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.8;
      source.connect(analyser);

      audioContextRef.current = audioContext;
      analyserRef.current = analyser;
      streamRef.current = stream;

      setStatus('running');
      rafRef.current = requestAnimationFrame(processAudio);
    } catch {
      setStatus('error');
    }
  }, [processAudio]);

  const stopEngine = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    audioContextRef.current?.close();
    audioContextRef.current = null;
    analyserRef.current = null;
    streamRef.current = null;
    setStatus('stopped');
    setAudioFeatures(createSilentAudioFeatures());
  }, []);

  useEffect(() => {
    return () => {
      cancelAnimationFrame(rafRef.current);
      streamRef.current?.getTracks().forEach((t) => t.stop());
      audioContextRef.current?.close();
    };
  }, []);

  return { audioFeatures, startEngine, stopEngine, status };
}
