import { bindings, defineConfig, triggers } from 'cf/config';

/** Receives and lists webmentions, stored in D1. */
export default defineConfig(({ mode }) => {
  // Anything other than an explicit production build is staging, so a mistyped mode never reaches the live Worker.
  const production = mode === 'production';
  return {
    accountId: '2500680a3b2b0fe6a011c1c25fed5008',
    worker: {
      name: production ? 'hypertext-studio-webmention' : 'hypertext-studio-webmention-staging',
      entrypoint: 'index.ts',
      compatibilityDate: '2026-08-22',
      compatibilityFlags: ['nodejs_compat'],
      workersDev: !production,
      ...(production ? { previewUrls: false } : {}),
      observability: { enabled: production },
      triggers: production
        ? [triggers.fetch({ pattern: 'hypertext.studio/webmention*', zone: 'hypertext.studio' })]
        : [],
      env: {
        DB: production
          ? bindings.d1({ name: 'hypertext-studio', id: 'b1ea6c3b-1315-4bbc-ac9b-5751c4253883' })
          : bindings.d1({
              name: 'hypertext-studio-staging',
              id: '00000000-0000-4000-8000-000000000001',
            }),
      },
    },
  };
});
