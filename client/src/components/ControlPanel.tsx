/**
 * ═══════════════════════════════════════════════════════════════
 * ControlPanel — 底部控制面板
 * Design: "Dark Matter Observatory"
 * 极简控制，底部抽屉式，不遮挡Orb
 * 响应式：移动端自适应布局
 * ═══════════════════════════════════════════════════════════════
 */
import { useState } from 'react';
import { Mic, MicOff, ChevronUp, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { AgentState, VisualStrategyType } from '@/lib/types/models';
import { VISUAL_STRATEGIES } from '@/lib/types/models';
import type { AudioEngineStatus } from '@/hooks/useAudioEngine';

interface Props {
  agentState: AgentState;
  onAgentStateChange: (state: AgentState) => void;
  strategy: VisualStrategyType;
  onStrategyChange: (strategy: VisualStrategyType) => void;
  audioStatus: AudioEngineStatus;
  onToggleAudio: () => void;
  volume: number;
}

const AGENT_STATES: { value: AgentState; label: string; color: string; activeColor: string }[] = [
  { value: 'idle', label: 'Idle', color: 'bg-violet-500', activeColor: '#8b5cf6' },
  { value: 'listening', label: 'Listening', color: 'bg-cyan-500', activeColor: '#06b6d4' },
  { value: 'thinking', label: 'Thinking', color: 'bg-amber-500', activeColor: '#f59e0b' },
  { value: 'talking', label: 'Talking', color: 'bg-emerald-500', activeColor: '#10b981' },
];

export default function ControlPanel({
  agentState,
  onAgentStateChange,
  strategy,
  onStrategyChange,
  audioStatus,
  onToggleAudio,
  volume,
}: Props) {
  const [expanded, setExpanded] = useState(false);
  const monoFont = "'Geist Mono', 'SF Mono', 'Fira Code', monospace";

  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-20 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
      style={{
        transform: expanded ? 'translateY(0)' : 'translateY(calc(100% - 3.5rem))',
      }}
    >
      {/* Collapsed bar — always visible, ONLY this div toggles expanded */}
      <div
        className="flex items-center justify-between px-4 sm:px-6 h-14 cursor-pointer select-none"
        style={{
          background: 'rgba(0, 0, 0, 0.55)',
          backdropFilter: 'blur(24px)',
          WebkitBackdropFilter: 'blur(24px)',
          borderTop: '1px solid rgba(255, 255, 255, 0.05)',
        }}
        onClick={() => setExpanded(!expanded)}
      >
        {/* Left: Status dots + label */}
        <div className="flex items-center gap-3">
          {AGENT_STATES.map((s) => (
            <div
              key={s.value}
              className={`w-1.5 h-1.5 rounded-full transition-all duration-700 ${
                agentState === s.value ? `${s.color} scale-150` : 'bg-white/15'
              }`}
              style={
                agentState === s.value
                  ? { boxShadow: `0 0 6px 2px ${s.activeColor}60` }
                  : {}
              }
            />
          ))}
          <span
            className="text-white/30 text-[10px] tracking-[0.2em] uppercase ml-1 hidden sm:inline"
            style={{ fontFamily: monoFont }}
          >
            {agentState}
          </span>
        </div>

        {/* Center: Volume meter */}
        <div className="flex items-center gap-2">
          <div className="w-16 sm:w-24 h-[3px] bg-white/8 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-75"
              style={{
                width: `${Math.max(volume * 100, 2)}%`,
                background: `linear-gradient(90deg, ${
                  AGENT_STATES.find((s) => s.value === agentState)?.activeColor || '#8b5cf6'
                }40, ${
                  AGENT_STATES.find((s) => s.value === agentState)?.activeColor || '#8b5cf6'
                })`,
              }}
            />
          </div>
        </div>

        {/* Right: Expand toggle */}
        <div className="text-white/20 transition-transform duration-500">
          {expanded ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
        </div>
      </div>

      {/* Expanded panel — NO onClick on this container, buttons handle their own clicks */}
      <div
        className="px-4 sm:px-6 py-5 sm:py-6 max-h-[60vh] overflow-y-auto"
        style={{
          background: 'rgba(0, 0, 0, 0.7)',
          backdropFilter: 'blur(30px)',
          WebkitBackdropFilter: 'blur(30px)',
        }}
      >
        {/* Strategy selector */}
        <div className="mb-5">
          <p
            className="text-white/25 text-[9px] tracking-[0.25em] uppercase mb-3 font-light"
            style={{ fontFamily: monoFont }}
          >
            Visual Strategy
          </p>
          <div className="flex flex-wrap gap-2">
            {VISUAL_STRATEGIES.map((s) => (
              <button
                key={s.type}
                onClick={() => onStrategyChange(s.type)}
                className={`px-3 sm:px-4 py-2 rounded-lg text-xs transition-all duration-500 ${
                  strategy === s.type
                    ? 'bg-white/8 text-white/90 border border-white/15'
                    : 'bg-white/[0.02] text-white/30 border border-white/[0.04] hover:bg-white/[0.05] hover:text-white/50'
                }`}
                style={{ fontFamily: monoFont }}
              >
                <span className="block font-medium text-[11px]">{s.name}</span>
                <span className="block text-[9px] mt-0.5 opacity-50">{s.origin}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Agent state selector */}
        <div className="mb-5">
          <p
            className="text-white/25 text-[9px] tracking-[0.25em] uppercase mb-3 font-light"
            style={{ fontFamily: monoFont }}
          >
            Agent State
          </p>
          <div className="flex flex-wrap gap-2">
            {AGENT_STATES.map((s) => (
              <button
                key={s.value}
                onClick={() => onAgentStateChange(s.value)}
                className={`px-3 sm:px-4 py-2 rounded-lg text-xs transition-all duration-500 flex items-center gap-2 ${
                  agentState === s.value
                    ? 'bg-white/8 text-white/90 border border-white/15'
                    : 'bg-white/[0.02] text-white/30 border border-white/[0.04] hover:bg-white/[0.05] hover:text-white/50'
                }`}
                style={{ fontFamily: monoFont }}
              >
                <div
                  className={`w-1.5 h-1.5 rounded-full transition-all duration-500 ${s.color}`}
                  style={
                    agentState === s.value
                      ? { boxShadow: `0 0 4px 1px ${s.activeColor}60` }
                      : {}
                  }
                />
                <span className="text-[11px]">{s.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Microphone toggle */}
        <div>
          <p
            className="text-white/25 text-[9px] tracking-[0.25em] uppercase mb-3 font-light"
            style={{ fontFamily: monoFont }}
          >
            Audio Input
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onToggleAudio()}
            className={`transition-all duration-500 border text-[11px] ${
              audioStatus === 'running'
                ? 'border-cyan-500/20 text-cyan-400/80 bg-cyan-500/8 hover:bg-cyan-500/15'
                : 'border-white/8 text-white/30 bg-white/[0.02] hover:bg-white/[0.05] hover:text-white/50'
            }`}
            style={{ fontFamily: monoFont }}
          >
            {audioStatus === 'running' ? (
              <>
                <Mic size={13} className="mr-2" />
                Microphone Active
              </>
            ) : (
              <>
                <MicOff size={13} className="mr-2" />
                Enable Microphone
              </>
            )}
          </Button>
          {audioStatus === 'error' && (
            <p
              className="text-red-400/50 text-[9px] mt-2"
              style={{ fontFamily: monoFont }}
            >
              Microphone access denied. Please allow permissions.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
