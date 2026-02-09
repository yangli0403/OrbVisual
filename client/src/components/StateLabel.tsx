/**
 * ═══════════════════════════════════════════════════════════════
 * StateLabel — Orb下方的状态标签
 * Design: "Dark Matter Observatory"
 * 极淡的文字，如同天文台的数据读数
 * ═══════════════════════════════════════════════════════════════
 */
import type { AgentState, VisualStrategyType } from '@/lib/types/models';

interface Props {
  agentState: AgentState;
  strategy: VisualStrategyType;
  volume: number;
}

const STATE_LABELS: Record<AgentState, string> = {
  idle: 'Standby',
  listening: 'Receiving Signal',
  thinking: 'Processing',
  talking: 'Transmitting',
};

export default function StateLabel({ agentState, strategy, volume }: Props) {
  return (
    <div className="fixed bottom-20 left-0 right-0 flex flex-col items-center gap-2 z-10 pointer-events-none select-none">
      {/* Main state */}
      <p
        className="text-white/25 text-[11px] tracking-[0.3em] uppercase font-light transition-all duration-1000"
        style={{ fontFamily: "'Geist Mono', monospace" }}
      >
        {STATE_LABELS[agentState]}
      </p>

      {/* Data readout */}
      <div
        className="flex items-center gap-6 text-white/15 text-[9px] tracking-[0.15em] uppercase"
        style={{ fontFamily: "'Geist Mono', monospace" }}
      >
        <span>Strategy: {strategy}</span>
        <span>·</span>
        <span>Level: {(volume * 100).toFixed(0)}%</span>
      </div>
    </div>
  );
}
