import { cloudflareTest } from '@cloudflare/vitest-plugin';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [cloudflareTest({ config: './workers/www/cloudflare.config.ts' })],
  test: { include: ['tests/workers/www.test.ts'] },
});
