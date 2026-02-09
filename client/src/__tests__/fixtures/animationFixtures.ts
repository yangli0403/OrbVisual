/**
 * 测试数据 Fixtures — 动画参数和状态
 */
import type { AgentState, AnimationParams } from '@/lib/types/models';
import { STATE_ANIMATION_PRESETS } from '@/lib/types/models';

/** 所有有效的 AgentState 值 */
export const allAgentStates: AgentState[] = ['idle', 'listening', 'thinking', 'talking'];

/** 无效的状态值（用于边界测试） */
export const invalidStates = ['', 'sleeping', 'running', null, undefined, 42];

/** idle 状态的默认动画参数 */
export const idleParams: AnimationParams = STATE_ANIMATION_PRESETS.idle;

/** listening 状态的默认动画参数 */
export const listeningParams: AnimationParams = STATE_ANIMATION_PRESETS.listening;

/** thinking 状态的默认动画参数 */
export const thinkingParams: AnimationParams = STATE_ANIMATION_PRESETS.thinking;

/** talking 状态的默认动画参数 */
export const talkingParams: AnimationParams = STATE_ANIMATION_PRESETS.talking;

/** 自定义动画参数（边界值测试） */
export const minParams: AnimationParams = {
  speed: 0,
  intensity: 0,
  colors: ['#000000', '#000000', '#000000'],
  noise: 0,
};

export const maxParams: AnimationParams = {
  speed: 10,
  intensity: 10,
  colors: ['#ffffff', '#ffffff', '#ffffff'],
  noise: 1,
};
