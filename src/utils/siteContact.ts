/** Public-facing contact email shown on the site, schema, vCard, and wallet pass. */
export const PUBLIC_CONTACT_EMAIL = 'info@colorautodetailing.com';

import { normalizeWorkSlug } from './workPostLookup';

/** Work posts that belong on commercial/office tint, not automotive tint galleries. */
export const COMMERCIAL_TINT_WORK_SLUGS = new Set([
  '2026-Risky-Fitness-Commercial-Window-Tint',
]);

export function isAutomotiveTintWork(slug: string, category: string): boolean {
  const normalized = normalizeWorkSlug(slug);
  for (const commercialSlug of COMMERCIAL_TINT_WORK_SLUGS) {
    if (normalizeWorkSlug(commercialSlug) === normalized) {
      return false;
    }
  }
  if (category === 'commercial-window-tint') {
    return false;
  }
  return category === 'window-tint';
}