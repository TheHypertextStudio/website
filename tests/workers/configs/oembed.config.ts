import { cloudflareTest } from '@cloudflare/vitest-plugin';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [cloudflareTest({ config: './workers/oembed/cloudflare.config.ts' })],
  test: { include: ['tests/workers/oembed.test.ts'] },
});
