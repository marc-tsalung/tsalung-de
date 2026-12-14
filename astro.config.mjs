import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { fehltNoch } from './src/lib/fehlt.mjs';
const offen = fehltNoch();
export default defineConfig({
  site: 'https://tsalung.de',
  trailingSlash: 'always',
  build: { format: 'directory' },
  // Seiten, deren Übersetzung noch fehlt, stehen nicht in der Sitemap
  integrations: [sitemap({ filter: u => !offen.includes(new URL(u).pathname) })],
  devToolbar: { enabled: false },
});
