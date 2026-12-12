// @ts-check
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { defineConfig } from 'astro/config';

import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import vercel from '@astrojs/vercel';

import tailwindcss from '@tailwindcss/vite';
import { listLocalWorkSlugs, listSupabaseWorkSlugs, workPostUrls } from './src/utils/workSitemapPages.ts';

/**
 * Server output does not expand /work/[slug]. customPages adds those posts at
 * build time. /ads/ stays out so paid landings are not submitted for indexing.
 * @param {string} page
 */
function includeInSitemap(page) {
  return (
    !page.includes('/employee/') &&
    !page.includes('/customer/') &&
    !page.includes('/api/') &&
    !page.includes('/ads/') &&
    !page.includes('/business-card') &&
    !page.includes('[') &&
    !page.includes('%5B')
  );
}

const blogDir = path.join(path.dirname(fileURLToPath(import.meta.url)), 'src/content/blog');
const workSlugs = new Set(await listLocalWorkSlugs(blogDir));
for (const slug of await listSupabaseWorkSlugs()) workSlugs.add(slug);

// https://astro.build/config
export default defineConfig({
  site: 'https://colorautodetailing.com',
  trailingSlash: 'never',

  // Enable server output so API routes deploy as Vercel functions
  output: 'server',

  security: {
    checkOrigin: false,
  },

  adapter: vercel(),

  integrations: [
    react(),
    sitemap({
      filter: includeInSitemap,
      customPages: workPostUrls(workSlugs),
    }),
  ],

  vite: {
    plugins: [tailwindcss()]
  }
});
