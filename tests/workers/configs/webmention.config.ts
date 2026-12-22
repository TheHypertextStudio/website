import { cloudflareTest } from '@cloudflare/vitest-plugin';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [cloudflareTest({ config: './workers/webmention/cloudflare.config.ts' })],
  test: { include: ['tests/workers/webmention.test.ts'] },
});
