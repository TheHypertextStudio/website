import { bindings, defineConfig, triggers } from 'cf/config';

/** Answers oEmbed requests for pages on the site. */
export default defineConfig(({ mode }) => {
  // Anything other than an explicit production build is staging, so a mistyped mode never reaches the live Worker.
  const production = mode === 'production';
  return {
    accountId: '2500680a3b2b0fe6a011c1c25fed5008',
    worker: {
      name: production ? 'hypertext-studio-oembed' : 'hypertext-studio-oembed-staging',
      entrypoint: 'index.ts',
      compatibilityDate: '2026-08-22',
      compatibilityFlags: ['nodejs_compat'],
      workersDev: !production,
      ...(production ? { previewUrls: false } : {}),
      observability: { enabled: production },
      triggers: production
        ? [triggers.fetch({ pattern: 'hypertext.studio/oembed*', zone: 'hypertext.studio' })]
        : [],
      env: {
        SITE_URL: bindings.text('https://hypertext.studio'),
        SITE_NAME: bindings.text('Hypertext Studio'),
      },
    },
  };
});
