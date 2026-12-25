// Turns a one-line fact statement written as a run of clauses ("1875 …; 1921 …; 1922 …") into points a student
// can scan. Only the layout changes: every word of the statement is kept, in order.

const BN_DIGITS = '০১২৩৪৫৬৭৮৯';
const toLatin = (s) => s.replace(/[০-৯]/g, (d) => String(BN_DIGITS.indexOf(d)));
// A year: 3-4 digits (Latin or Bengali), not part of a longer number; BCE/খ্রিস্টপূর্ব years are years too.
const YEAR = /(?:^|[^\d০-৯])((?:[1-9]\d{2,3})|(?:[১-৯][০-৯]{2,3}))(?![\d০-৯])/;

/**
 * Splits `text` on semicolons into clauses when there are at least three of them (and no line breaks, which
 * StructuredText already handles). Returns null when the statement should stay a sentence.
 * Each point: { text, year } — `year` (as written) when every clause names one, so the points read as a timeline.
 */
export function factPoints(text) {
  const s = String(text ?? '').trim();
  if (!s || /\n/.test(s)) return null;
  const parts = s.split(/\s*;\s+/).map((p) => p.trim()).filter(Boolean);
  if (parts.length < 3 || parts.some((p) => p.length < 8)) return null;
  // The last clause often starts with "and"/"এবং" after a comma-free join; keep the words, drop the final stop.
  const clean = parts.map((p, i) => (i === parts.length - 1 ? p.replace(/[।.]\s*$/, '') : p));
  const years = clean.map((p) => p.match(YEAR)?.[1] ?? null);
  const timeline = years.every(Boolean) && isNonDecreasing(years);
  return clean.map((p, i) => ({ text: p, year: timeline ? years[i] : null }));
}

function isNonDecreasing(years) {
  const n = years.map((y) => Number(toLatin(y)));
  return n.every((y, i) => i === 0 || y >= n[i - 1]);
}
