import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

const SITE_URL = 'https://2027jiediantuijian.mom';

export default defineConfig({
  site: SITE_URL,
  trailingSlash: 'always',
  output: 'static',
  build: {
    format: 'directory',
  },
  integrations: [
    sitemap({
      filter: (page) => {
        const path = page.replace(SITE_URL, '');
        if (path.startsWith('/chaxun')) return false;
        if (path.startsWith('/tiaozhuan')) return false;
        if (path === '/404' || path === '/404.html' || path === '/404/') return false;
        return true;
      },
      serialize: (item) => {
        item.lastmod = '2026-12-18T00:00:00.000Z';
        return item;
      },
    }),
  ],
});
