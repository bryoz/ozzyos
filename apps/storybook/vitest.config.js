import { defineConfig } from 'vitest/config';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';
import { existsSync } from 'node:fs';
import path from 'node:path';

// A preinstalled Chromium instead of Playwright's download: PLAYWRIGHT_CHROMIUM_PATH, or the one cloud sandboxes ship.
const SANDBOX_CHROMIUM = '/opt/pw-browsers/chromium';
const executablePath = process.env.PLAYWRIGHT_CHROMIUM_PATH ?? (existsSync(SANDBOX_CHROMIUM) ? SANDBOX_CHROMIUM : undefined);
const dirname = path.dirname(new URL(import.meta.url).pathname);

// Every story is rendered in Chromium and checked with axe (a11y.test = 'error').
export default defineConfig({
  plugins: [storybookTest({ configDir: path.join(dirname, '.storybook') })],
  esbuild: { jsx: 'automatic' },
  // Pre-bundle up front so Vite doesn't re-optimise mid-run (causes "failed to find the runner").
  optimizeDeps: { include: ['react', 'react-dom', 'react/jsx-runtime', 'react/jsx-dev-runtime', 'react-dom/client', '@ozzyos/react > react-aria-components', '@storybook/react-vite', '@storybook/addon-a11y/preview', 'storybook/test'] },
  test: {
    name: 'storybook',
    browser: {
      enabled: true,
      headless: true,
      provider: playwright({ launchOptions: executablePath ? { executablePath } : {} }),
      instances: [{ browser: 'chromium' }],
    },
    setupFiles: ['.storybook/vitest.setup.js'],
  },
});
