/**
 * Apex production host (no www). Must match astro.config `site`.
 * This apex origin is canonical. www.colorautodetailing.com 308-redirects here.
 * Keep this host as the primary domain so www and http land here.
 */
export const SITE_ORIGIN = 'https://colorautodetailing.com';

/** Stable @id for sitewide LocalBusiness / AutomotiveBusiness JSON-LD. */
export const LOCAL_BUSINESS_ID = `${SITE_ORIGIN}/#localbusiness`;

/** Towns already listed on the window tint page. Shared by LocalBusiness schema. */
export const COLORAUTO_AREA_SERVED = [
  { '@type': 'City', name: 'Grand Junction' },
  { '@type': 'City', name: 'Fruita' },
  { '@type': 'City', name: 'Clifton' },
  { '@type': 'City', name: 'Palisade' },
  { '@type': 'Place', name: 'Orchard Mesa' },
  { '@type': 'Place', name: 'Redlands' },
  { '@type': 'City', name: 'Loma' },
  { '@type': 'City', name: 'Mack' },
  { '@type': 'AdministrativeArea', name: 'Mesa County' },
];

/** Path for canonical URLs: no trailing slash (matches astro `trailingSlash: 'never'`). */
export function normalizeCanonicalPath(pathname: string): string {
  if (!pathname || pathname === '/') return '/';
  return pathname.replace(/\/+$/, '') || '/';
}

/** Absolute canonical URL for a pathname on the apex domain. */
export function canonicalUrlForPath(pathname: string): string {
  const path = normalizeCanonicalPath(pathname);
  if (path === '/') return SITE_ORIGIN;
  return new URL(path, SITE_ORIGIN).href;
}

/** Normalize a full canonical URL (apex host, no trailing slash). */
export function normalizeCanonicalUrl(url: string): string {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./i, '');
    const origin = `https://${host}`;
    const path = normalizeCanonicalPath(parsed.pathname);
    if (path === '/') return origin;
    return new URL(path, origin).href;
  } catch {
    return url;
  }
}
