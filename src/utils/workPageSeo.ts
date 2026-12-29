import type { BlogCategory } from './blogPosts';
import { publicWorkDescription } from './publicExcerpt.ts';
import { LOCAL_BUSINESS_ID, SITE_ORIGIN } from './seo.ts';

export { LOCAL_BUSINESS_ID };

const CATEGORY_SERVICE_LABEL: Record<BlogCategory, string> = {
  'window-tint': 'XPEL window tint',
  'commercial-window-tint': 'commercial window tint',
  ppf: 'paint protection film (PPF)',
  'ceramic-coating': 'ceramic coating',
  'color-ppf': 'Color PPF',
  detailing: 'auto detailing',
};

const SLUG_HEADLINE_OVERRIDES: Record<string, string> = {
  'toyota-xpel-window-tint': 'Toyota XPEL Ceramic Window Tint — Grand Junction, CO',
  'ford-super-duty-came-into-colorauto': 'Ford Super Duty PPF & Protection — Grand Junction, CO',
  'window-tint-grand-junction-guide': 'Colorado Window Tint Laws & XPEL Films — Grand Junction',
};

const SLUG_DESCRIPTION_OVERRIDES: Record<string, string> = {
  'toyota-xpel-window-tint':
    'XPEL ceramic window tint on a Toyota installed at ColorAuto in Grand Junction, CO. Heat rejection, UV protection, and a precision install on the Western Slope.',
  'ford-super-duty-came-into-colorauto':
    'Ford Super Duty paint protection film and coating work at ColorAuto in Grand Junction, CO. XPEL PPF and finishing for Western Slope drivers.',
  'window-tint-grand-junction-guide':
    "How Colorado's 27% VLT front-window rule works in Grand Junction, how XPEL PRIME CS, XR, and XR Plus differ, and tint aftercare on the Western Slope.",
};

function normalizeText(value?: string | null): string {
  return (value || '').replace(/\s+/g, ' ').trim();
}

export function normalizeWorkSlug(slug: string): string {
  return slug.trim().toLowerCase();
}

function mentionsLocalArea(...values: Array<string | null | undefined>): boolean {
  return values.some((value) =>
    /\b(grand junction|western slope|mesa county|fruita|clifton|palisade|colorado)\b/i.test(value || ''),
  );
}

function looksLikeGenericMarketingBlurb(description: string): boolean {
  const text = description.toLowerCase();
  return (
    text.includes("doesn't have to break the bank") ||
    text.includes('variety of needs and budgets') ||
    text.includes('came into colorauto for a combination of services')
  );
}

function needsLocalHeadline(title: string): boolean {
  return !mentionsLocalArea(title);
}

export function buildWorkHeadline(input: {
  slug: string;
  title: string;
  description?: string;
  category: BlogCategory;
  location?: string;
  projectSummary?: string;
}): string {
  const slug = normalizeWorkSlug(input.slug);
  const override = SLUG_HEADLINE_OVERRIDES[slug];
  if (override) return override;

  const title = normalizeText(input.title);
  if (!title) {
    return `ColorAuto ${CATEGORY_SERVICE_LABEL[input.category]} project — Grand Junction, CO`;
  }

  if (!needsLocalHeadline(title)) return title;

  const place = normalizeText(input.location) || 'Grand Junction, CO';
  const city = place.includes(',') ? place.split(',')[0].trim() : place;
  return `${title} — ${city}, CO`;
}

export function buildWorkMetaDescription(input: {
  slug: string;
  title: string;
  description?: string | null;
  summary?: string | null;
  category: BlogCategory;
  location?: string | null;
  servicesPerformed?: string[];
}): string {
  const slug = normalizeWorkSlug(input.slug);
  const override = SLUG_DESCRIPTION_OVERRIDES[slug];
  if (override) return override;

  const cleaned = publicWorkDescription({
    description: input.description,
    summary: input.summary,
    title: input.title,
    location: input.location,
  });

  const service = CATEGORY_SERVICE_LABEL[input.category];
  const place = normalizeText(input.location) || 'Grand Junction, CO';

  if (mentionsLocalArea(cleaned) && !looksLikeGenericMarketingBlurb(cleaned) && cleaned.length >= 80) {
    return cleaned;
  }

  const primaryService = normalizeText(input.servicesPerformed?.[0]);
  if (primaryService && mentionsLocalArea(cleaned)) {
    return `${cleaned} Completed at ColorAuto in ${place}.`;
  }

  const headline = buildWorkHeadline({
    slug,
    title: input.title,
    description: cleaned,
    category: input.category,
    location: place,
    projectSummary: input.summary || undefined,
  });

  return `${headline}: ${service} by ColorAuto in ${place} on the Western Slope.`;
}

export function buildWorkDocumentTitle(headline: string): string {
  const clean = normalizeText(headline);
  return clean ? `${clean} | ColorAuto` : 'Recent Work | ColorAuto';
}

export function buildWorkImageAlt(input: {
  slug: string;
  title: string;
  imageAlt?: string;
  category: BlogCategory;
  location?: string;
}): string {
  const alt = normalizeText(input.imageAlt);
  const generic = !alt || /^project photo\b/i.test(alt);
  if (!generic) return alt;

  const place = normalizeText(input.location) || 'Grand Junction, CO';
  const service = CATEGORY_SERVICE_LABEL[input.category];
  const headline = buildWorkHeadline({
    slug: input.slug,
    title: input.title,
    category: input.category,
    location: place,
  });
  return `${headline} — ${service} at ColorAuto, ${place}`;
}

export function buildWorkBlogPostingSchema(input: {
  slug: string;
  headline: string;
  description: string;
  image: string;
  datePublished: string;
  dateModified?: string;
  author: string;
  category: BlogCategory;
  location: string;
}) {
  const pageUrl = new URL(`/work/${normalizeWorkSlug(input.slug)}`, SITE_ORIGIN).href;
  const image = input.image.startsWith('http') ? input.image : new URL(input.image, SITE_ORIGIN).href;

  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: input.headline,
    description: input.description,
    image,
    datePublished: input.datePublished,
    dateModified: input.dateModified || input.datePublished,
    author: {
      '@type': 'Organization',
      name: input.author,
      url: SITE_ORIGIN,
    },
    publisher: {
      '@type': 'Organization',
      '@id': LOCAL_BUSINESS_ID,
      name: 'ColorAuto Detailing',
      url: SITE_ORIGIN,
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_ORIGIN}/images/ColorAuto.png`,
      },
    },
    provider: {
      '@type': 'AutomotiveBusiness',
      '@id': LOCAL_BUSINESS_ID,
      name: 'ColorAuto Detailing',
      url: SITE_ORIGIN,
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': pageUrl,
    },
    keywords: [input.category, 'Grand Junction', 'Western Slope', 'ColorAuto', input.location],
  };
}