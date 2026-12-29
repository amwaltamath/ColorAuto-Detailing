import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { createClient } from '@supabase/supabase-js';
import { sanitizeEnv } from './envSanitize';
import { SITE_ORIGIN } from './seo';

export type WorkSitemapEntry = {
  slug: string;
  lastmod: Date;
};

/**
 * Local /work/ ids match Astro content-collection slugs: the filename, lowercased.
 * Mixed-case filenames should 301 to the lowercase URL; the sitemap must use that slug.
 */
export async function listLocalWorkSlugs(blogDir: string): Promise<string[]> {
  const entries = await listLocalWorkSitemapEntries(blogDir);
  return entries.map((entry) => entry.slug);
}

function parsePublishDate(raw: string | undefined): Date {
  if (!raw) return new Date(0);
  const date = new Date(raw.trim());
  return Number.isNaN(date.getTime()) ? new Date(0) : date;
}

export async function listLocalWorkSitemapEntries(blogDir: string): Promise<WorkSitemapEntry[]> {
  const files = await readdir(blogDir);
  const entries: WorkSitemapEntry[] = [];

  for (const file of files) {
    if (!/\.(md|mdx)$/i.test(file)) continue;
    const slug = file.replace(/\.(md|mdx)$/i, '').toLowerCase();
    const content = await readFile(join(blogDir, file), 'utf8');
    const publishMatch = content.match(/^publishDate:\s*(\S+)/m);
    entries.push({
      slug,
      lastmod: parsePublishDate(publishMatch?.[1]),
    });
  }

  return entries;
}

/**
 * Read-only slug lookup so server-rendered /work/<slug> URLs can be added to the
 * build-time sitemap. Missing credentials or a failed read must not fail the build.
 */
export async function listSupabaseWorkSlugs(): Promise<string[]> {
  const entries = await listSupabaseWorkSitemapEntries();
  return entries.map((entry) => entry.slug);
}

export async function listSupabaseWorkSitemapEntries(): Promise<WorkSitemapEntry[]> {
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
    const entries: WorkSitemapEntry[] = [];
    const pageSize = 1000;

    for (let from = 0; from < 5000; from += pageSize) {
      const { data, error } = await client
        .from('blog_posts')
        .select('slug,publish_date')
        .range(from, from + pageSize - 1);

      if (error) {
        console.warn('[sitemap] Could not read blog post slugs:', error.message);
        break;
      }
      if (!Array.isArray(data) || data.length === 0) break;

      for (const row of data) {
        const slug = row && typeof row.slug === 'string' ? row.slug.trim() : '';
        if (!slug) continue;
        entries.push({
          slug,
          lastmod: parsePublishDate(typeof row.publish_date === 'string' ? row.publish_date : undefined),
        });
      }
      if (data.length < pageSize) break;
    }

    return entries;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'unknown error';
    console.warn('[sitemap] Could not read blog post slugs:', message);
    return [];
  }
}

export function mergeWorkSitemapEntries(entries: WorkSitemapEntry[]): WorkSitemapEntry[] {
  const bySlug = new Map<string, WorkSitemapEntry>();
  for (const entry of entries) {
    const slug = entry.slug.trim().toLowerCase();
    if (!slug) continue;
    const existing = bySlug.get(slug);
    if (!existing || entry.lastmod.getTime() > existing.lastmod.getTime()) {
      bySlug.set(slug, { slug, lastmod: entry.lastmod });
    }
  }
  return [...bySlug.values()];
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

export function workSitemapLastmodByUrl(entries: Iterable<WorkSitemapEntry>, origin = SITE_ORIGIN): Map<string, string> {
  const map = new Map<string, string>();
  for (const entry of entries) {
    for (const href of workPostUrls([entry.slug], origin)) {
      const iso = entry.lastmod.getTime() > 0 ? entry.lastmod.toISOString() : undefined;
      if (iso) map.set(href, iso);
    }
  }
  return map;
}