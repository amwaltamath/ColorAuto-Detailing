import { readdir } from 'node:fs/promises';
import { createClient } from '@supabase/supabase-js';
import { sanitizeEnv } from './envSanitize';
import { SITE_ORIGIN } from './seo';

/**
 * Local /work/ ids match Astro content-collection slugs: the filename, lowercased.
 * Mixed-case filenames 302 away from /work/<File-Name>, so the sitemap must use the slug.
 */
export async function listLocalWorkSlugs(blogDir: string): Promise<string[]> {
  const files = await readdir(blogDir);
  return files
    .filter((file) => /\.(md|mdx)$/i.test(file))
    .map((file) => file.replace(/\.(md|mdx)$/i, '').toLowerCase());
}

/**
 * Read-only slug lookup so server-rendered /work/<slug> URLs can be added to the
 * build-time sitemap. Missing credentials or a failed read must not fail the build.
 */
export async function listSupabaseWorkSlugs(): Promise<string[]> {
  const url = sanitizeEnv(process.env.PUBLIC_SUPABASE_URL);
  const key = sanitizeEnv(process.env.SUPABASE_SERVICE_ROLE_KEY);
  if (!url || !key) {
    console.warn('[sitemap] Supabase is not configured; sitemap will include local /work/ posts only.');
    return [];
  }

  try {
    const client = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const slugs: string[] = [];
    const pageSize = 1000;

    for (let from = 0; from < 5000; from += pageSize) {
      const { data, error } = await client
        .from('blog_posts')
        .select('slug')
        .range(from, from + pageSize - 1);

      if (error) {
        console.warn('[sitemap] Could not read blog post slugs:', error.message);
        break;
      }
      if (!Array.isArray(data) || data.length === 0) break;

      for (const row of data) {
        const slug = row && typeof row.slug === 'string' ? row.slug.trim() : '';
        if (slug) slugs.push(slug);
      }
      if (data.length < pageSize) break;
    }

    return slugs;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'unknown error';
    console.warn('[sitemap] Could not read blog post slugs:', message);
    return [];
  }
}

export function workPostUrls(slugs: Iterable<string>, origin = SITE_ORIGIN): string[] {
  const urls: string[] = [];
  const seen = new Set<string>();

  for (const slug of slugs) {
    const clean = slug.trim().replace(/^\/+|\/+$/g, '');
    if (!clean || clean.includes('..') || clean.includes('/') || clean.includes('\\') || clean.includes('[')) {
      continue;
    }

    let href: string;
    try {
      href = new URL(`/work/${encodeURIComponent(clean)}`, origin).href;
    } catch {
      continue;
    }

    if (seen.has(href) || href.includes('/ads/')) continue;
    seen.add(href);
    urls.push(href);
  }

  return urls;
}
