// @ts-check
import { readFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import launchGate from './integrations/launch-gate.ts';

const site = JSON.parse(readFileSync(new URL('./content/site.json', import.meta.url), 'utf8'));

export default defineConfig({
  // Only set once IPEL has a web address; used for canonical URLs and the sitemap in live mode.
  site: site.siteUrl ?? undefined,
  trailingSlash: 'never',
  build: { format: 'file', inlineStylesheets: 'always' },
  integrations: [launchGate()],
  image: { responsiveStyles: false },
  devToolbar: { enabled: false },
});
