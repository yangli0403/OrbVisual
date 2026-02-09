import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./client/src/__tests__/setup.ts'],
    include: ['client/src/__tests__/**/*.test.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'text-summary', 'json', 'html'],
      reportsDirectory: './test-reports/coverage',
      include: [
        'client/src/lib/types/models.ts',
        'client/src/hooks/useAudioEngine.ts',
        'client/src/hooks/useAgentState.ts',
        'client/src/components/strategies/**',
        'client/src/components/OrbVisualizer.tsx',
        'client/src/components/ControlPanel.tsx',
        'client/src/components/StateLabel.tsx',
        'client/src/components/StarDust.tsx',
      ],
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'client/src'),
    },
  },
});
