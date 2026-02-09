# Orb球体流视觉系统 — 架构深度解析

**版本**: 1.0.0
**面向读者**: 未来贡献者和维护者

---

## 1. 设计哲学

本系统的核心设计原则是 **"数据驱动的视觉策略模式"**。所有视觉表现都由标准化的数据结构驱动，而非硬编码的动画逻辑。这使得系统具备高度的可扩展性——添加新的视觉风格只需实现一个新的策略组件，无需修改任何上游代码。

### 关键设计决策

1. **策略模式而非继承**：三种视觉风格（Shader Orb、Noise Orb、Glob）作为独立的React组件实现，通过统一的Props接口接收数据。这避免了类继承的复杂性，同时保持了多态性。

2. **Hook驱动的状态管理**：使用自定义React Hooks（`useAudioEngine`、`useAgentState`）而非全局状态库（Redux/Zustand），因为状态的生命周期与组件完全绑定，不需要跨组件共享。

3. **分层数据流**：数据严格单向流动（音频 → 状态 → 视觉），每层只依赖下层的输出接口，不反向依赖。

---

## 2. 四层架构详解

### 2.1 音频引擎层 (Audio Engine Layer)

**职责**：从浏览器音频源提取标准化的音频特征。

**核心模块**：`useAudioEngine.ts`

**实现细节**：
- 使用 `navigator.mediaDevices.getUserMedia()` 获取麦克风流
- 创建 `AudioContext` → `AnalyserNode` 管道
- FFT size 设为 256，产生 128 个频率分箱
- 每帧通过 `requestAnimationFrame` 提取：
  - **RMS音量**：对时域数据计算均方根，归一化到 0-1
  - **频谱数据**：直接使用 `getByteFrequencyData()` 的 Uint8Array
  - **主频率**：找到频谱中能量最高的分箱，转换为Hz
  - **节拍检测**：比较当前帧与上一帧的音量差，超过阈值则标记为beat

**设计考量**：
- 为什么不使用 Web Audio API 的 `ScriptProcessorNode`？因为它已被废弃，`AnalyserNode` 是推荐的替代方案，且性能更好。
- 为什么 FFT size 是 256 而非更大？对于视觉驱动场景，128个频率分箱已经足够，更大的FFT会增加延迟。

### 2.2 状态管理层 (State Management Layer)

**职责**：将离散的AI代理状态转换为连续的动画参数。

**核心模块**：`useAgentState.ts`

**实现细节**：
- 维护当前 `AgentState` 和目标 `AnimationParams`
- 当状态变更时，从 `STATE_ANIMATION_PRESETS` 查找目标参数
- 通过 `requestAnimationFrame` 循环，以 lerp 因子 0.08 逐帧插值：
  - `speed`、`intensity`、`noise`：标量线性插值
  - `colors`：RGB空间逐通道线性插值

**设计考量**：
- 为什么使用 RAF 而非 CSS transition？因为动画参数需要传递给 Three.js shader，CSS无法控制WebGL uniform。
- 为什么插值因子是 0.08？这在60fps下产生约0.5秒的过渡时间，视觉上自然且不拖沓。

### 2.3 视觉引擎层 (Visual Engine Layer)

**职责**：根据动画参数和音频特征渲染3D视觉效果。

**核心模块**：三个策略组件

#### OrbShaderStrategy

技术来源：ElevenLabs UI 的 `OrbCanvas` 组件。

关键技术点：
- **顶点着色器**：使用多八度 Simplex 噪声对 `IcosahedronGeometry` 的顶点进行径向位移
- **片段着色器**：菲涅尔效果 + 双光源高光 + 次表面散射模拟
- **Uniform 更新**：每帧通过 `useFrame` 更新 `uTime`、`uIntensity`、`uSpeed`、`uColor1/2/3`

#### OrbNoiseStrategy

技术来源：OpenAI Realtime Blocks 的 `BlobRenderer`。

关键技术点：
- **CPU端噪声**：使用 `simplex-noise` 库在 JavaScript 中计算噪声值
- **逐顶点变形**：遍历 geometry 的 position attribute，基于原始位置和噪声值计算新位置
- **性能优化**：使用 `IcosahedronGeometry(1, 48)` 而非更高细分，在视觉质量和性能间取得平衡

#### GlobStrategy

技术来源：OpenAI Realtime Blocks 的 `GlobRenderer`。

关键技术点：
- **大幅度变形**：噪声振幅是 OrbNoiseStrategy 的 2-3 倍，产生"流体"感
- **色彩旋涡**：在片段着色器中基于法线方向和时间混合多种颜色
- **三光源系统**：主光、补光、背光，模拟摄影棚布光

### 2.4 组件接口层 (Component Interface Layer)

**职责**：将底层模块组合为可复用的React组件。

**核心模块**：`OrbVisualizer.tsx`、`ControlPanel.tsx`

**OrbVisualizer 内部结构**：
```
<Canvas>
  <ambientLight />
  <pointLight />
  <Float>
    <StrategyRenderer />  ← 根据strategy prop路由
    <BeatRing />          ← 节拍冲击波
  </Float>
  <OrbitControls />
  <EffectComposer>
    <Bloom />             ← 辉光后处理
  </EffectComposer>
</Canvas>
```

---

## 3. 扩展指南

### 添加新的视觉策略

1. 在 `client/src/components/strategies/` 创建新组件，例如 `ParticleStrategy.tsx`
2. 组件必须接受 `{ audioFeatures, animationParams }` props
3. 在 `models.ts` 的 `VisualStrategyType` 中添加新类型
4. 在 `VISUAL_STRATEGIES` 数组中添加元信息
5. 在 `OrbVisualizer.tsx` 的 `StrategyRenderer` 中添加路由分支

### 添加新的音频源

1. 实现 `IAudioSourceAdapter` 接口（定义在 `interface_definitions.md`）
2. 在 `useAudioEngine.ts` 中替换 `getUserMedia` 调用为新的适配器

### 添加新的代理状态

1. 在 `AgentState` 类型中添加新状态
2. 在 `STATE_ANIMATION_PRESETS` 中添加对应的动画参数预设
3. 在 `ControlPanel.tsx` 中添加对应的UI按钮

---

## 4. 性能考量

| 方面 | 策略 |
|------|------|
| GPU负载 | Shader Orb 最低（GPU原生计算），Noise Orb 最高（CPU→GPU数据传输） |
| 内存 | 所有策略共享同一个 Canvas，切换时销毁旧 geometry |
| 帧率 | 目标 60fps，Bloom 是主要性能瓶颈，可通过降低 `luminanceThreshold` 优化 |
| 音频延迟 | AnalyserNode 的 smoothingTimeConstant=0.8 引入约 50ms 平滑延迟 |

---

## 5. 已知限制

1. **WebGL 依赖**：系统要求浏览器支持 WebGL 2.0，不支持 fallback 到 2D Canvas
2. **单音频源**：当前仅支持麦克风输入，不支持音频文件或 MediaStream
3. **移动端性能**：Bloom 后处理在低端移动设备上可能导致帧率下降
4. **颜色空间**：插值在 RGB 空间进行，可能产生不理想的中间色（未来可切换到 OKLCH）
