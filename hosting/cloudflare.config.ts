import { defineConfig, triggers } from 'cf/config';

/** The website: Astro's static output, served by Workers Static Assets. */
export default defineConfig(({ mode }) => {
  // Anything other than an explicit production build is staging, so a mistyped mode never reaches the live site.
  const production = mode === 'production';
  return {
    accountId: '2500680a3b2b0fe6a011c1c25fed5008',
    worker: {
      name: production ? 'hypertext-studio-site' : 'hypertext-studio-site-staging',
      compatibilityDate: '2026-08-22',
      workersDev: false,
      previewUrls: false,
      assets: { notFoundHandling: '404-page' },
      // Staging's custom domain is attached in Cloudflare. A deployment leaves domains it does not name alone.
      triggers: production
        ? [triggers.fetch({ pattern: 'hypertext.studio/*', zone: 'hypertext.studio' })]
        : [],
    },
  };
});
