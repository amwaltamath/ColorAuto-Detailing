import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { isPipeStuffedKeywordText, publicWorkDescription } from './publicExcerpt.ts';

const TOYOTA_SPAM =
  'Xpel window tinting | Window Tinting Near Me | Grand Junction Window Tint | Window Tint Grand Junction';

describe('publicWorkDescription', () => {
  it('replaces pipe-stuffed keyword descriptions with the project summary', () => {
    const excerpt = publicWorkDescription({
      description: TOYOTA_SPAM,
      summary: 'XPEL ceramic tint on a Toyota, installed in Grand Junction.',
      title: 'Toyota XPEL Window Tint',
      location: 'Grand Junction, CO',
    });
    assert.equal(excerpt, 'XPEL ceramic tint on a Toyota, installed in Grand Junction.');
    assert.equal(excerpt.includes('|'), false);
    assert.equal(/near me/i.test(excerpt), false);
  });

  it('falls back to a clean title summary when the description and summary are stuffed', () => {
    const excerpt = publicWorkDescription({
      description: TOYOTA_SPAM,
      summary: 'Window Tint Grand Junction | Window Tinting Near Me',
      title: 'Toyota XPEL Window Tint',
      location: 'Grand Junction, CO',
    });
    assert.equal(excerpt.includes('|'), false);
    assert.equal(/near me/i.test(excerpt), false);
    assert.match(excerpt, /Toyota XPEL Window Tint/);
    assert.match(excerpt, /Grand Junction, CO/);
  });

  it('keeps natural descriptions', () => {
    const natural =
      "How Colorado's 27% VLT front-window rule works, how XPEL PRIME CS, XR, and XR Plus differ, and how long film should stay up after installation.";
    assert.equal(isPipeStuffedKeywordText(natural), false);
    assert.equal(publicWorkDescription({ description: natural, title: 'Guide' }), natural);
  });

  it('drops a keyword tail and keeps the real sentence', () => {
    const mixed =
      'XPEL Prime XR ceramic tint on a Toyota Camry in Grand Junction, with a lifetime warranty. | Window Tinting Near Me';
    const excerpt = publicWorkDescription({ description: mixed, title: 'Toyota' });
    assert.equal(excerpt.includes('|'), false);
    assert.equal(/near me/i.test(excerpt), false);
    assert.match(excerpt, /lifetime warranty/);
  });

  it('is stable when run again on its own output', () => {
    const once = publicWorkDescription({
      description: TOYOTA_SPAM,
      title: 'Toyota XPEL Window Tint',
      location: 'Grand Junction, CO',
    });
    const twice = publicWorkDescription({ description: once, title: 'Toyota XPEL Window Tint' });
    assert.equal(twice, once);
  });
});
