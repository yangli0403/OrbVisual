/**
 * ═══════════════════════════════════════════════════════════════
 * Home — Orb Visual System 主页面
 * Design: "Dark Matter Observatory"
 * 全屏沉浸式3D Orb + 底部控制面板
 * ═══════════════════════════════════════════════════════════════
 */
import { useState, useCallback } from 'react';
import OrbVisualizer from '@/components/OrbVisualizer';
import ControlPanel from '@/components/ControlPanel';
import StateLabel from '@/components/StateLabel';
import StarDust from '@/components/StarDust';
import { useAudioEngine } from '@/hooks/useAudioEngine';
import { useAgentState } from '@/hooks/useAgentState';
import type { VisualStrategyType } from '@/lib/types/models';

export default function Home() {
  const [strategy, setStrategy] = useState<VisualStrategyType>('orb-shader');
  const { audioFeatures, startEngine, stopEngine, status: audioStatus } = useAudioEngine();
  const { agentState, setAgentState, animationParams } = useAgentState('idle');

  const handleToggleAudio = useCallback(() => {
    if (audioStatus === 'running') {
      stopEngine();
    } else {
      startEngine();
    }
  }, [audioStatus, startEngine, stopEngine]);

  return (
    <div className="min-h-screen w-full bg-black relative overflow-hidden">
      {/* Background star dust */}
      <StarDust />

      {/* Subtle radial gradient behind orb */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          background: `radial-gradient(ellipse 60% 50% at 50% 50%, ${animationParams.colors[0]}08 0%, transparent 70%)`,
          transition: 'background 2s ease',
        }}
      />

      {/* 3D Orb — full screen */}
      <OrbVisualizer
        strategy={strategy}
        audioFeatures={audioFeatures}
        animationParams={animationParams}
        className="fixed inset-0 w-full h-full"
      />

      {/* State label */}
      <StateLabel
        agentState={agentState}
        strategy={strategy}
        volume={audioFeatures.volume}
      />

      {/* Control panel */}
      <ControlPanel
        agentState={agentState}
        onAgentStateChange={setAgentState}
        strategy={strategy}
        onStrategyChange={setStrategy}
        audioStatus={audioStatus}
        onToggleAudio={handleToggleAudio}
        volume={audioFeatures.volume}
      />
    </div>
  );
}
