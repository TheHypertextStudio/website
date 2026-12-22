import { defineWranglerConfig } from 'wrangler/experimental-config';

// `cf build` hands the site to the installed Wrangler, which reads its build settings from this file.
export default defineWranglerConfig({ assetsDirectory: '../dist' });
