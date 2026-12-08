import { execSync } from 'node:child_process';
import { defineConfig } from 'vitest/config';

// Version shown in Settings: build date plus the commit it was built from.
function version(): string {
  let sha = 'dev';
  try { sha = execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch { /* not a git checkout */ }
  return `${new Date().toISOString().slice(0, 10)} (${sha})`;
}

export default defineConfig({
  base: './',
  define: { __APP_VERSION__: JSON.stringify(version()) },
  test: { environment: 'jsdom', include: ['tests/**/*.test.ts'] },
});
