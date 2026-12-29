import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  buildWorkHeadline,
  buildWorkMetaDescription,
  normalizeWorkSlug,
} from './workPageSeo.ts';

describe('workPageSeo', () => {
  it('normalizes work slugs to lowercase', () => {
    assert.equal(normalizeWorkSlug('2025-Subaru-Crosstrek-Ceramic-Tint'), '2025-subaru-crosstrek-ceramic-tint');
  });

  it('strengthens generic Toyota tint metadata with local detail', () => {
    const headline = buildWorkHeadline({
      slug: 'toyota-xpel-window-tint',
      title: 'Toyota XPEL Window Tint',
      description: 'Quality window tint does not have to break the bank.',
      category: 'window-tint',
      location: 'Grand Junction, CO',
    });
    assert.match(headline, /Grand Junction/);

    const description = buildWorkMetaDescription({
      slug: 'toyota-xpel-window-tint',
      title: 'Toyota XPEL Window Tint',
      description:
        'Quality window tint does not have to break the bank. Here at ColorAuto, we offer options to fit a variety of needs and budgets.',
      category: 'window-tint',
      location: 'Grand Junction, CO',
    });
    assert.match(description, /Toyota/);
    assert.match(description, /Grand Junction/);
    assert.equal(description.includes('|'), false);
  });

  it('keeps strong local descriptions when they already mention Grand Junction', () => {
    const natural =
      '2025 Subaru Crosstrek Level 1 ceramic coating and XPEL PRIME XR+ tint on every window at ColorAuto in Grand Junction, CO.';
    const description = buildWorkMetaDescription({
      slug: '2025-subaru-crosstrek-ceramic-tint',
      title: '2025 Subaru Crosstrek Ceramic Coating & PRIME XR+ Tint — Grand Junction',
      description: natural,
      category: 'window-tint',
      location: 'Grand Junction, CO',
    });
    assert.equal(description, natural);
  });
});