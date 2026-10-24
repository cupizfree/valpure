import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Static output: no server, no paid backend. One command dev, one command build.
export default defineConfig({
  site: 'https://valpure.id',
  output: 'static',
  trailingSlash: 'ignore',
  integrations: [sitemap()],
  build: { inlineStylesheets: 'auto' },
});
