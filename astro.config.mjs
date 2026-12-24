// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://joao.io',
  trailingSlash: 'never',
  build: {
    // /stories/x is served from stories/x.html, so URLs have no trailing slash.
    format: 'file',
  },
  integrations: [sitemap()],
});
