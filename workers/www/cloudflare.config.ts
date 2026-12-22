import { defineConfig, triggers } from 'cf/config';

/** Redirects www.hypertext.studio to the apex site. */
export default defineConfig(({ mode }) => {
  // Anything other than an explicit production build is staging, so a mistyped mode never reaches the live Worker.
  const production = mode === 'production';
  return {
    accountId: '2500680a3b2b0fe6a011c1c25fed5008',
    worker: {
      name: production ? 'hypertext-studio-www' : 'hypertext-studio-www-staging',
      entrypoint: 'index.ts',
      compatibilityDate: '2026-08-22',
      compatibilityFlags: ['nodejs_compat'],
      workersDev: !production,
      ...(production ? { previewUrls: false } : {}),
      observability: { enabled: production },
      triggers: production
        ? [triggers.fetch({ pattern: 'www.hypertext.studio/*', zone: 'hypertext.studio' })]
        : [],
    },
  };
});
