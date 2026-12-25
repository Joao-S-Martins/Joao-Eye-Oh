// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://joao.io',
  trailingSlash: 'never',
  build: {
    // /posts/x is served from posts/x.html, so URLs have no trailing slash.
    format: 'file',
  },
  // Pages load while the pointer is over their link, so they open at once.
  prefetch: { prefetchAll: true },
  // Topic pages only repeat what's on the posts and sections.
  integrations: [sitemap({ filter: (page) => !page.includes('/topics/') })],
});
