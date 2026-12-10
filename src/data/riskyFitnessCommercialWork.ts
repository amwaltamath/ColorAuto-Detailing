import type { WorkPostCardData } from '../utils/workPostLookup';

/** Canonical URL slug (matches `/work/2026-Risky-Fitness-Commercial-Window-Tint`). */
export const RISKY_FITNESS_WORK_SLUG = '2026-Risky-Fitness-Commercial-Window-Tint';

/**
 * Bundled fallback when Supabase or content-collection lookups miss (e.g. slug casing).
 * Values mirror src/content/blog/2026-Risky-Fitness-Commercial-Window-Tint.md frontmatter.
 */
export const RISKY_FITNESS_COMMERCIAL_WORK: WorkPostCardData = {
  slug: RISKY_FITNESS_WORK_SLUG,
  title: 'Risky Fitness Commercial Window Tint Project',
  description:
    'Recently completed XPEL Architectural Black Out Film installation at Risky Fitness. Professional window tinting for privacy in this new Grand Junction facility.',
  image: '/images/blog/Commerical Window Tint/flat window tint.jpg',
  imageAlt: 'XPEL Architectural Black Out Film installed at Risky Fitness for privacy',
};