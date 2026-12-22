import { defineConfig, triggers } from 'cf/config';

/** Serves the poem endpoint at /api/poem. */
export default defineConfig(({ mode }) => {
  // Anything other than an explicit production build is staging, so a mistyped mode never reaches the live Worker.
  const production = mode === 'production';
  return {
    accountId: '2500680a3b2b0fe6a011c1c25fed5008',
    worker: {
      name: production ? 'hypertext-studio-poem' : 'hypertext-studio-poem-staging',
      entrypoint: 'index.ts',
      compatibilityDate: '2026-08-22',
      compatibilityFlags: ['nodejs_compat'],
      workersDev: !production,
      ...(production ? { previewUrls: false } : {}),
      observability: { enabled: production },
      triggers: production
        ? [triggers.fetch({ pattern: 'hypertext.studio/api/poem*', zone: 'hypertext.studio' })]
        : [],
    },
  };
});
