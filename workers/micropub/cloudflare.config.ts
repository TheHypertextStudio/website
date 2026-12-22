import { bindings, defineConfig, triggers } from 'cf/config';

/** Publishes notes to this repository through Micropub. */
export default defineConfig(({ mode }) => {
  // Anything other than an explicit production build is staging, so a mistyped mode never reaches the live Worker.
  const production = mode === 'production';
  return {
    accountId: '2500680a3b2b0fe6a011c1c25fed5008',
    worker: {
      name: production ? 'hypertext-studio-micropub' : 'hypertext-studio-micropub-staging',
      entrypoint: 'index.ts',
      compatibilityDate: '2026-08-22',
      compatibilityFlags: ['nodejs_compat'],
      workersDev: !production,
      ...(production ? { previewUrls: false } : {}),
      observability: { enabled: production },
      triggers: production
        ? [triggers.fetch({ pattern: 'hypertext.studio/micropub*', zone: 'hypertext.studio' })]
        : [],
      env: {
        GITHUB_REPO: bindings.text(production ? 'TheHypertextStudio/website' : ''),
        NOTES_PATH: bindings.text('src/content/notes'),
        DEFAULT_BRANCH: bindings.text('main'),
        INDIEAUTH_ENDPOINT: bindings.text('https://tokens.indieauth.com/token'),
      },
    },
  };
});
