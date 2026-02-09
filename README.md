# Orb球体流视觉系统

> 面向AI语音交互场景的可扩展3D球体可视化组件系统

[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-blue.svg)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB.svg)](https://react.dev/)
[![Three.js](https://img.shields.io/badge/Three.js-0.182-black.svg)](https://threejs.org/)
[![Tests](https://img.shields.io/badge/Tests-122%20passed-brightgreen.svg)](#测试)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

---

## 概述

Orb球体流视觉系统是一个基于 **Three.js + React Three Fiber** 构建的3D视觉组件库，专为AI语音交互场景设计。系统以 [ElevenLabs UI](https://github.com/elevenlabs/elevenlabs-ui) 的Orb组件为技术底座，融合 [OpenAI Realtime Blocks](https://github.com/openai/openai-realtime-blocks) 的多样化设计灵感，形成一套统一的"Orb视觉语言"。

### 核心特性

- **三种视觉策略**：GLSL着色器Orb、Simplex噪声Orb、Glob渐变球体，可在运行时无缝切换
- **实时音频响应**：通过Web Audio API从麦克风捕获音频，驱动球体的形变、脉动和色彩变化
- **AI代理状态驱动**：支持 `idle` / `listening` / `thinking` / `talking` 四种状态，每种状态有独立的动画参数预设
- **平滑状态过渡**：内置参数插值器，确保状态切换时动画自然过渡
- **节拍检测**：实时检测音频节拍，触发冲击波环特效
- **Bloom后处理**：全局辉光效果，增强视觉品质

---

## 架构

系统采用**四层分层架构**：

```
┌─────────────────────────────────────────────────┐
│         组件接口层 (Component Interface)          │
│   <OrbVisualizer>  ·  ControlPanel  ·  Hooks    │
├─────────────────────────────────────────────────┤
│         状态管理层 (State Management)             │
│   AgentState  ·  AnimationParamInterpolator     │
├─────────────────────────────────────────────────┤
│         视觉引擎层 (Visual Engine)                │
│   OrbShaderStrategy · OrbNoiseStrategy · Glob   │
├─────────────────────────────────────────────────┤
│         音频引擎层 (Audio Engine)                  │
│   AudioSourceAdapter · AudioFeatureExtractor    │
└─────────────────────────────────────────────────┘
```

**数据流**：音频源 → 特征提取 → 状态插值 → 视觉策略渲染 → React组件输出

---

## 快速开始

### 环境要求

- Node.js 18+
- pnpm 8+

### 安装

```bash
git clone <repository-url>
cd orb-visual-system
pnpm install
```

### 开发

```bash
pnpm dev
```

访问 `http://localhost:3000` 查看Demo。

### 构建

```bash
pnpm build
```

---

## 项目结构

```
orb-visual-system/
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── OrbVisualizer.tsx         # 核心渲染组件
│   │   │   ├── ControlPanel.tsx          # 控制面板
│   │   │   ├── StateLabel.tsx            # 状态标签
│   │   │   ├── StarDust.tsx              # 背景粒子
│   │   │   └── strategies/
│   │   │       ├── OrbShaderStrategy.tsx  # GLSL着色器Orb
│   │   │       ├── OrbNoiseStrategy.tsx   # Simplex噪声Orb
│   │   │       └── GlobStrategy.tsx       # Glob渐变球体
│   │   ├── hooks/
│   │   │   ├── useAudioEngine.ts         # 音频引擎Hook
│   │   │   └── useAgentState.ts          # 状态管理Hook
│   │   ├── lib/types/
│   │   │   └── models.ts                # 核心类型定义
│   │   ├── pages/
│   │   │   └── Home.tsx                  # 主页面
│   │   └── __tests__/                    # 测试文件
│   └── public/
├── test-reports/                          # 测试报告
├── .github/workflows/ci.yml              # CI/CD配置
├── Dockerfile                            # 容器化配置
└── README.md
```

---

## API 参考

### 核心类型

#### `AudioFeatures`

音频引擎输出的标准化音频特征数据。

```typescript
interface AudioFeatures {
  volume: number;           // 音量 (0.0 - 1.0)
  spectrum: Uint8Array;     // 频谱数据
  dominantFreq?: number;    // 主频率 (Hz)
  beat?: boolean;           // 节拍检测
}
```

#### `AgentState`

AI代理的宏观状态。

```typescript
type AgentState = 'idle' | 'listening' | 'thinking' | 'talking';
```

#### `AnimationParams`

驱动视觉策略的动画参数。

```typescript
interface AnimationParams {
  speed: number;       // 动画速度 (0.1 - 2.0)
  intensity: number;   // 形变强度 (0.0 - 5.0)
  colors: string[];    // 主题颜色数组
  noise: number;       // 噪声值 (0 - 1)
}
```

#### `VisualStrategyType`

可用的视觉策略类型。

```typescript
type VisualStrategyType = 'orb-shader' | 'orb-noise' | 'glob';
```

### Hooks

#### `useAudioEngine()`

封装Web Audio API，提供实时音频特征。

```typescript
const { audioFeatures, startEngine, stopEngine, status } = useAudioEngine();
```

#### `useAgentState(initialState?)`

管理AI代理状态并平滑插值动画参数。

```typescript
const { agentState, setAgentState, animationParams } = useAgentState('idle');
```

### 组件

#### `<OrbVisualizer>`

核心3D渲染组件。

```tsx
<OrbVisualizer
  strategy="orb-shader"
  audioFeatures={audioFeatures}
  animationParams={animationParams}
  className="w-full h-full"
/>
```

---

## 视觉策略

| 策略 | 技术 | 特征 | 来源 |
|------|------|------|------|
| **Shader Orb** | GLSL Vertex/Fragment Shader | 柔和有机形变 + 菲涅尔边缘光 + 多色渐变 | ElevenLabs UI |
| **Noise Orb** | simplex-noise + IcosahedronGeometry | CPU逐顶点变形 + 金属质感 + 自发光 | OpenAI Realtime Blocks |
| **Glob** | GLSL + SphereGeometry | 大幅流体形变 + 色彩旋涡 + 光泽高光 | OpenAI Realtime Blocks |

---

## 测试

```bash
# 运行所有测试
pnpm test

# 运行测试并生成覆盖率报告
pnpm test:coverage

# TypeScript类型检查
pnpm check
```

### 测试统计

- **122 个测试用例**，全部通过
- 核心类型模块 **100% 覆盖率**
- 接口契约 **100% 验证**
- UI组件 **100% 覆盖率**

---

## 技术栈

| 类别 | 技术 |
|------|------|
| 语言 | TypeScript 5.6 |
| UI框架 | React 19 |
| 3D渲染 | Three.js + @react-three/fiber |
| 后处理 | @react-three/postprocessing |
| 噪声算法 | simplex-noise |
| 样式 | Tailwind CSS 4 |
| 构建 | Vite 7 |
| 测试 | Vitest + @testing-library/react |
| CI/CD | GitHub Actions |

---

## 许可证

MIT License
