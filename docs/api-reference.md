# Orb球体流视觉系统 — API 参考手册

**版本**: 1.0.0
**生成日期**: 2026-02-09

---

## 目录

1. [核心数据结构](#1-核心数据结构)
2. [自定义Hooks](#2-自定义hooks)
3. [React组件](#3-react组件)
4. [视觉策略](#4-视觉策略)
5. [常量与预设](#5-常量与预设)

---

## 1. 核心数据结构

### `AudioFeatures`

**文件**: `client/src/lib/types/models.ts`

音频引擎层的标准输出，驱动所有视觉变化的基础数据。

```typescript
interface AudioFeatures {
  /** 当前帧的整体音量 (0.0 - 1.0) */
  volume: number;

  /** 频谱数据数组 (频率分箱), 每个值 0-255 */
  spectrum: Uint8Array;

  /** 当前帧的主频率 (Hz)。可选。 */
  dominantFreq?: number;

  /** 是否检测到节拍/瞬时冲击。可选。 */
  beat?: boolean;
}
```

| 字段 | 类型 | 必选 | 范围 | 说明 |
|------|------|------|------|------|
| `volume` | `number` | 是 | 0.0 - 1.0 | RMS音量，经过归一化 |
| `spectrum` | `Uint8Array` | 是 | 每个值 0-255 | FFT频谱分箱数据 |
| `dominantFreq` | `number` | 否 | 0 - sampleRate/2 | 能量最高的频率 |
| `beat` | `boolean` | 否 | - | 基于音量差分的节拍检测 |

**工厂函数**:

```typescript
function createSilentAudioFeatures(): AudioFeatures
```

返回一个静默状态的 `AudioFeatures` 对象（volume=0, 128长度的零频谱）。每次调用返回新对象，无共享引用。

---

### `AgentState`

**文件**: `client/src/lib/types/models.ts`

AI代理的宏观状态，直接影响动画行为模式。

```typescript
type AgentState = 'idle' | 'listening' | 'thinking' | 'talking';
```

| 状态 | 含义 | 视觉表现 |
|------|------|----------|
| `idle` | 待机 | 缓慢脉动，紫色调 |
| `listening` | 倾听 | 中速响应，青色调 |
| `thinking` | 思考 | 快速旋转，琥珀色调 |
| `talking` | 说话 | 强烈形变，翠绿色调 |

---

### `AnimationParams`

**文件**: `client/src/lib/types/models.ts`

平滑插值后的动画参数，直接驱动视觉策略渲染。

```typescript
interface AnimationParams {
  /** 动画基础速度 (0.1 - 2.0) */
  speed: number;

  /** 形变/脉动强度 (0.0 - 5.0) */
  intensity: number;

  /** 主题颜色数组 (至少2个hex颜色) */
  colors: string[];

  /** 0-1之间的噪声值 */
  noise: number;
}
```

---

### `VisualStrategyType`

**文件**: `client/src/lib/types/models.ts`

```typescript
type VisualStrategyType = 'orb-shader' | 'orb-noise' | 'glob';
```

---

### `VisualStrategyMeta`

**文件**: `client/src/lib/types/models.ts`

视觉策略的元信息描述。

```typescript
interface VisualStrategyMeta {
  type: VisualStrategyType;
  name: string;
  description: string;
  origin: string;
}
```

---

### `OrbVisualizerProps`

**文件**: `client/src/lib/types/models.ts`

核心渲染组件的Props定义。

```typescript
interface OrbVisualizerProps {
  strategy: VisualStrategyType;
  audioFeatures: AudioFeatures;
  animationParams: AnimationParams;
  className?: string;
}
```

---

### `AgentOrbProps`

**文件**: `client/src/lib/types/models.ts`

高级封装组件的Props定义。

```typescript
interface AgentOrbProps {
  agentState: AgentState;
  strategy?: VisualStrategyType;
  colors?: string[];
  className?: string;
}
```

---

## 2. 自定义Hooks

### `useAudioEngine()`

**文件**: `client/src/hooks/useAudioEngine.ts`

封装Web Audio API，从麦克风提取实时音频特征。

**签名**:

```typescript
function useAudioEngine(): UseAudioEngineResult
```

**返回值**:

```typescript
interface UseAudioEngineResult {
  audioFeatures: AudioFeatures;
  startEngine: () => Promise<void>;
  stopEngine: () => void;
  status: 'stopped' | 'running' | 'error';
}
```

| 字段 | 类型 | 说明 |
|------|------|------|
| `audioFeatures` | `AudioFeatures` | 每帧更新的实时音频特征 |
| `startEngine` | `() => Promise<void>` | 请求麦克风权限并启动音频分析 |
| `stopEngine` | `() => void` | 停止音频分析并释放资源 |
| `status` | `AudioEngineStatus` | 当前引擎状态 |

**使用示例**:

```tsx
function MyComponent() {
  const { audioFeatures, startEngine, stopEngine, status } = useAudioEngine();

  return (
    <div>
      <button onClick={startEngine}>Start</button>
      <button onClick={stopEngine}>Stop</button>
      <p>Volume: {audioFeatures.volume.toFixed(2)}</p>
      <p>Status: {status}</p>
    </div>
  );
}
```

**注意事项**:
- 调用 `startEngine()` 会触发浏览器的麦克风权限请求
- 组件卸载时会自动清理音频资源
- 频谱分析使用 FFT size 256，smoothingTimeConstant 0.8

---

### `useAgentState(initialState?)`

**文件**: `client/src/hooks/useAgentState.ts`

管理AI代理状态并通过 `requestAnimationFrame` 平滑插值动画参数。

**签名**:

```typescript
function useAgentState(initialState?: AgentState): UseAgentStateResult
```

**参数**:

| 参数 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `initialState` | `AgentState` | `'idle'` | 初始状态 |

**返回值**:

```typescript
interface UseAgentStateResult {
  agentState: AgentState;
  setAgentState: (newState: AgentState) => void;
  animationParams: AnimationParams;
}
```

**使用示例**:

```tsx
function MyComponent() {
  const { agentState, setAgentState, animationParams } = useAgentState('idle');

  return (
    <div>
      <button onClick={() => setAgentState('listening')}>Listen</button>
      <p>Speed: {animationParams.speed.toFixed(2)}</p>
    </div>
  );
}
```

**注意事项**:
- 插值因子为 0.08（约60fps下 ~0.5秒过渡）
- 颜色插值在RGB空间进行
- 组件卸载时自动清理 `requestAnimationFrame`

---

## 3. React组件

### `<OrbVisualizer>`

**文件**: `client/src/components/OrbVisualizer.tsx`

核心3D渲染组件，包含 Canvas、灯光、后处理和交互控制。

**Props**: `OrbVisualizerProps`

**内部组件**:
- `StrategyRenderer` — 根据 `strategy` prop 路由到对应的视觉策略
- `BeatRing` — 节拍冲击波环效果
- `Float` (drei) — 微浮动效果
- `OrbitControls` (drei) — 鼠标交互旋转
- `Bloom` (postprocessing) — 辉光后处理

---

### `<ControlPanel>`

**文件**: `client/src/components/ControlPanel.tsx`

底部抽屉式控制面板，支持策略切换、状态切换和麦克风控制。

**Props**:

| Prop | 类型 | 说明 |
|------|------|------|
| `agentState` | `AgentState` | 当前状态 |
| `onAgentStateChange` | `(state: AgentState) => void` | 状态变更回调 |
| `strategy` | `VisualStrategyType` | 当前策略 |
| `onStrategyChange` | `(strategy: VisualStrategyType) => void` | 策略变更回调 |
| `audioStatus` | `AudioEngineStatus` | 音频引擎状态 |
| `onToggleAudio` | `() => void` | 麦克风切换回调 |
| `volume` | `number` | 当前音量 |

---

### `<StateLabel>`

**文件**: `client/src/components/StateLabel.tsx`

Orb下方的状态标签，显示当前状态、策略和音量。

**Props**:

| Prop | 类型 | 说明 |
|------|------|------|
| `agentState` | `AgentState` | 当前状态 |
| `strategy` | `VisualStrategyType` | 当前策略 |
| `volume` | `number` | 当前音量 |

---

### `<StarDust>`

**文件**: `client/src/components/StarDust.tsx`

背景星尘粒子效果，使用 Canvas 2D 绘制。

**Props**: 无

---

## 4. 视觉策略

### `OrbShaderStrategy`

**文件**: `client/src/components/strategies/OrbShaderStrategy.tsx`

基于GLSL着色器的高品质Orb。

**技术特征**:
- 多八度Simplex噪声顶点变形
- 菲涅尔边缘光
- 双光源高光
- 次表面散射模拟

---

### `OrbNoiseStrategy`

**文件**: `client/src/components/strategies/OrbNoiseStrategy.tsx`

基于CPU端Simplex噪声的有机Orb。

**技术特征**:
- 逐顶点CPU噪声计算
- IcosahedronGeometry (48细分)
- MeshStandardMaterial (金属质感)
- 自发光强度随音量变化

---

### `GlobStrategy`

**文件**: `client/src/components/strategies/GlobStrategy.tsx`

渐变材质驱动的流体球体。

**技术特征**:
- 大幅度低频噪声变形
- 色彩旋涡效果
- 三光源高光系统
- 虹彩效果

---

## 5. 常量与预设

### `STATE_ANIMATION_PRESETS`

**文件**: `client/src/lib/types/models.ts`

每种 `AgentState` 对应的默认动画参数。

| 状态 | speed | intensity | noise | 主色 | 辅色 | 亮色 |
|------|-------|-----------|-------|------|------|------|
| idle | 0.3 | 0.6 | 0.2 | #7c3aed | #a78bfa | #c4b5fd |
| listening | 0.7 | 1.8 | 0.5 | #06b6d4 | #22d3ee | #a5f3fc |
| thinking | 1.4 | 2.2 | 0.8 | #f59e0b | #fbbf24 | #fde68a |
| talking | 1.0 | 2.8 | 0.6 | #10b981 | #34d399 | #a7f3d0 |

### `VISUAL_STRATEGIES`

**文件**: `client/src/lib/types/models.ts`

可用视觉策略的元信息数组。

| type | name | origin |
|------|------|--------|
| orb-shader | Shader Orb | ElevenLabs UI |
| orb-noise | Noise Orb | OpenAI Realtime Blocks |
| glob | Glob | OpenAI Realtime Blocks |
