/**
 * Public project blurbs sometimes arrive from Supabase as pipe-delimited
 * keyword lists, for example:
 * "Xpel window tinting | Window Tinting Near Me | Grand Junction Window Tint".
 * Those strings are not sentences. Keep real prose, and otherwise fall back
 * to the project summary or a short title-based line.
 */

function normalize(value?: string | null): string {
  return (value || '').replace(/\s+/g, ' ').trim();
}

function splitPipes(value: string): string[] {
  return value.split('|').map((part) => part.trim()).filter(Boolean);
}

/** Short title-case phrases with no sentence punctuation, typical of keyword lists. */
function isKeywordFragment(part: string): boolean {
  if (/[.!?]/.test(part)) return false;
  const words = part.split(/\s+/).filter(Boolean);
  return words.length > 0 && words.length <= 8 && part.length <= 60;
}

export function isPipeStuffedKeywordText(value: string): boolean {
  const parts = splitPipes(value);
  if (parts.length < 2) return false;
  if (!parts.every(isKeywordFragment)) return false;
  if (parts.length >= 3) return true;
  return parts.some((part) => /\b(near me|grand junction|window tint)\b/i.test(part));
}

function salvageProse(value: string): string | null {
  if (!value) return null;
  const parts = splitPipes(value);
  if (parts.length < 2) return value;
  if (isPipeStuffedKeywordText(value)) return null;
  const prose = parts.filter((part) => !isKeywordFragment(part));
  if (prose.length === 0) return null;
  return prose.join(' ');
}

function fallbackExcerpt(title?: string | null, location?: string | null): string {
  const place = normalize(location) || 'Grand Junction, CO';
  const raw = normalize(title);
  const name = raw.includes('|') ? (splitPipes(raw)[0] || '') : raw;
  if (name) return `${name} — a ColorAuto Detailing project in ${place}.`;
  return `A ColorAuto Detailing project in ${place}.`;
}

export function publicWorkDescription(input: {
  description?: string | null;
  summary?: string | null;
  title?: string | null;
  location?: string | null;
}): string {
  const fromDescription = salvageProse(normalize(input.description));
  if (fromDescription) return fromDescription;

  const fromSummary = salvageProse(normalize(input.summary));
  if (fromSummary) return fromSummary;

  return fallbackExcerpt(input.title, input.location);
}
