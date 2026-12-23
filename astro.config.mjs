import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import vercel from '@astrojs/vercel';
import node from '@astrojs/node';

// Halaman publik tetap statis (prerender). Hanya /valadmin + /api/valadmin yang
// dirender on-demand, jadi adapter hanya dipakai untuk rute tersebut.
// - Di Vercel  : adapter Vercel (otomatis saat build di Vercel).
// - Di lokal   : adapter Node standalone supaya `astro build && astro preview` jalan.
const adapter = process.env.VERCEL ? vercel() : node({ mode: 'standalone' });

export default defineConfig({
  site: 'https://valbeauty.web.id',
  output: 'static',
  trailingSlash: 'ignore',
  // URL lama tetap hidup setelah slug katalog berubah.
  redirects: {
    '/katalog/nose-contouring': '/katalog/barbie-nose',
  },
  // /valadmin tidak boleh masuk sitemap (halaman noindex).
  integrations: [sitemap({ filter: (page) => !page.includes('/valadmin') })],
  adapter,
  build: { inlineStylesheets: 'auto', redirects: true },
});
