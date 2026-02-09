/**
 * ═══════════════════════════════════════════════════════════════
 * 集成测试 — 组件渲染和交互
 * 验证 ControlPanel、StateLabel 等非 WebGL 组件的集成行为
 * ═══════════════════════════════════════════════════════════════
 */
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';

import ControlPanel from '@/components/ControlPanel';
import StateLabel from '@/components/StateLabel';
import type { AgentState, VisualStrategyType } from '@/lib/types/models';

describe('ControlPanel integration', () => {
  const defaultProps = {
    agentState: 'idle' as AgentState,
    onAgentStateChange: vi.fn(),
    strategy: 'orb-shader' as VisualStrategyType,
    onStrategyChange: vi.fn(),
    audioStatus: 'stopped' as const,
    onToggleAudio: vi.fn(),
    volume: 0,
  };

  it('should render without crashing', () => {
    const { container } = render(<ControlPanel {...defaultProps} />);
    expect(container).toBeTruthy();
  });

  it('should display all agent state buttons', () => {
    render(<ControlPanel {...defaultProps} />);
    expect(screen.getByText('Idle')).toBeTruthy();
    expect(screen.getByText('Listening')).toBeTruthy();
    expect(screen.getByText('Thinking')).toBeTruthy();
    expect(screen.getByText('Talking')).toBeTruthy();
  });

  it('should display all strategy buttons', () => {
    render(<ControlPanel {...defaultProps} />);
    expect(screen.getByText('Shader Orb')).toBeTruthy();
    expect(screen.getByText('Noise Orb')).toBeTruthy();
    expect(screen.getByText('Glob')).toBeTruthy();
  });

  it('should call onAgentStateChange when a state button is clicked', () => {
    const onAgentStateChange = vi.fn();
    render(<ControlPanel {...defaultProps} onAgentStateChange={onAgentStateChange} />);
    fireEvent.click(screen.getByText('Listening'));
    expect(onAgentStateChange).toHaveBeenCalledWith('listening');
  });

  it('should call onStrategyChange when a strategy button is clicked', () => {
    const onStrategyChange = vi.fn();
    render(<ControlPanel {...defaultProps} onStrategyChange={onStrategyChange} />);
    fireEvent.click(screen.getByText('Noise Orb'));
    expect(onStrategyChange).toHaveBeenCalledWith('orb-noise');
  });

  it('should call onToggleAudio when mic button is clicked', () => {
    const onToggleAudio = vi.fn();
    render(<ControlPanel {...defaultProps} onToggleAudio={onToggleAudio} />);
    fireEvent.click(screen.getByText('Enable Microphone'));
    expect(onToggleAudio).toHaveBeenCalled();
  });

  it('should show "Microphone Active" when audioStatus is running', () => {
    render(<ControlPanel {...defaultProps} audioStatus="running" />);
    expect(screen.getByText('Microphone Active')).toBeTruthy();
  });

  it('should show error message when audioStatus is error', () => {
    render(<ControlPanel {...defaultProps} audioStatus="error" />);
    expect(screen.getByText(/Microphone access denied/)).toBeTruthy();
  });

  it('should highlight the active agent state', () => {
    const { container } = render(<ControlPanel {...defaultProps} agentState="thinking" />);
    // The "Thinking" button should have the active styling class
    const thinkingBtn = screen.getByText('Thinking').closest('button');
    expect(thinkingBtn?.className).toContain('bg-white/8');
  });

  it('should highlight the active strategy', () => {
    render(<ControlPanel {...defaultProps} strategy="glob" />);
    const globBtn = screen.getByText('Glob').closest('button');
    expect(globBtn?.className).toContain('bg-white/8');
  });
});

describe('StateLabel integration', () => {
  it('should render without crashing', () => {
    const { container } = render(
      <StateLabel agentState="idle" strategy="orb-shader" volume={0} />
    );
    expect(container).toBeTruthy();
  });

  it('should display "Standby" for idle state', () => {
    render(<StateLabel agentState="idle" strategy="orb-shader" volume={0} />);
    expect(screen.getByText('Standby')).toBeTruthy();
  });

  it('should display "Receiving Signal" for listening state', () => {
    render(<StateLabel agentState="listening" strategy="orb-shader" volume={0.5} />);
    expect(screen.getByText('Receiving Signal')).toBeTruthy();
  });

  it('should display "Processing" for thinking state', () => {
    render(<StateLabel agentState="thinking" strategy="orb-noise" volume={0.3} />);
    expect(screen.getByText('Processing')).toBeTruthy();
  });

  it('should display "Transmitting" for talking state', () => {
    render(<StateLabel agentState="talking" strategy="glob" volume={0.8} />);
    expect(screen.getByText('Transmitting')).toBeTruthy();
  });

  it('should display the strategy name', () => {
    render(<StateLabel agentState="idle" strategy="orb-noise" volume={0} />);
    expect(screen.getByText(/orb-noise/)).toBeTruthy();
  });

  it('should display volume percentage', () => {
    render(<StateLabel agentState="idle" strategy="orb-shader" volume={0.75} />);
    expect(screen.getByText(/75%/)).toBeTruthy();
  });

  it('should display 0% for zero volume', () => {
    render(<StateLabel agentState="idle" strategy="orb-shader" volume={0} />);
    expect(screen.getByText(/0%/)).toBeTruthy();
  });
});
