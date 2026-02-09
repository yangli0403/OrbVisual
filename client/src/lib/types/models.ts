/**
 * ═══════════════════════════════════════════════════════════════
 * Orb Visual System — Core Data Models
 * Design: "Dark Matter Observatory" — 暗物质天文台
 * ═══════════════════════════════════════════════════════════════
 */

// ─── Audio Engine Layer ───────────────────────────────────────

/**
 * 标准化的音频特征数据结构
 * 由 AudioFeatureExtractor 在每帧计算并输出
 */
export interface AudioFeatures {
  /** 当前帧的整体音量 (0.0 - 1.0) */
  volume: number;
  /** 频谱数据数组 (频率分箱), 每个值 0-255 */
  spectrum: Uint8Array;
  /** 当前帧的主频率 (Hz) */
  dominantFreq?: number;
  /** 是否检测到节拍/瞬时冲击 */
  beat?: boolean;
}

/**
 * 创建一个空的 AudioFeatures 对象（静默状态）
 */
export function createSilentAudioFeatures(): AudioFeatures {
  return {
    volume: 0,
    spectrum: new Uint8Array(128),
    dominantFreq: 0,
    beat: false,
  };
}

// ─── State Management Layer ───────────────────────────────────

/**
 * AI代理的宏观状态
 */
export type AgentState = 'idle' | 'listening' | 'thinking' | 'talking';

/**
 * 平滑插值后的动画参数，直接驱动视觉策略
 */
export interface AnimationParams {
  /** 动画基础速度 (0.1 - 2.0) */
  speed: number;
  /** 形变/脉动强度 (0.0 - 5.0) */
  intensity: number;
  /** 主题颜色数组 */
  colors: string[];
  /** 0-1之间的噪声值，驱动平滑随机变化 */
  noise: number;
}

/**
 * 每种 AgentState 对应的默认动画参数
 * 色彩经过精心设计，确保四种状态视觉差异明显
 */
export const STATE_ANIMATION_PRESETS: Record<AgentState, AnimationParams> = {
  idle: {
    speed: 0.3,
    intensity: 0.6,
    colors: ['#7c3aed', '#a78bfa', '#c4b5fd'],
    noise: 0.2,
  },
  listening: {
    speed: 0.7,
    intensity: 1.8,
    colors: ['#06b6d4', '#22d3ee', '#a5f3fc'],
    noise: 0.5,
  },
  thinking: {
    speed: 1.4,
    intensity: 2.2,
    colors: ['#f59e0b', '#fbbf24', '#fde68a'],
    noise: 0.8,
  },
  talking: {
    speed: 1.0,
    intensity: 2.8,
    colors: ['#10b981', '#34d399', '#a7f3d0'],
    noise: 0.6,
  },
};

// ─── Visual Engine Layer ──────────────────────────────────────

/**
 * 可用的视觉策略（风格）类型
 */
export type VisualStrategyType = 'orb-shader' | 'orb-noise' | 'glob';

/**
 * 视觉策略的元信息
 */
export interface VisualStrategyMeta {
  type: VisualStrategyType;
  name: string;
  description: string;
  origin: string;
}

export const VISUAL_STRATEGIES: VisualStrategyMeta[] = [
  {
    type: 'orb-shader',
    name: 'Shader Orb',
    description: 'GLSL着色器驱动的高品质球体',
    origin: 'ElevenLabs UI',
  },
  {
    type: 'orb-noise',
    name: 'Noise Orb',
    description: 'Simplex噪声驱动的有机球体',
    origin: 'OpenAI Realtime Blocks',
  },
  {
    type: 'glob',
    name: 'Glob',
    description: '渐变材质驱动的流体球体',
    origin: 'OpenAI Realtime Blocks',
  },
];

// ─── Component Interface Layer ────────────────────────────────

/**
 * 核心渲染组件 <OrbVisualizer> 的Props
 */
export interface OrbVisualizerProps {
  strategy: VisualStrategyType;
  audioFeatures: AudioFeatures;
  animationParams: AnimationParams;
  className?: string;
}

/**
 * 高级封装组件 <AgentOrb> 的Props
 */
export interface AgentOrbProps {
  agentState: AgentState;
  strategy?: VisualStrategyType;
  colors?: string[];
  className?: string;
}
