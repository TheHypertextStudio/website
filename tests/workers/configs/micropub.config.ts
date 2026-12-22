import { cloudflareTest } from '@cloudflare/vitest-plugin';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [cloudflareTest({ config: './workers/micropub/cloudflare.config.ts' })],
  test: { include: ['tests/workers/micropub.test.ts'] },
});
