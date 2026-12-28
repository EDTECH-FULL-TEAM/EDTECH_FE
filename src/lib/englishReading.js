/** Timed reading: which grammar of a passage the student has studied, and what to read next (pure helpers). */

export const LEVELS = ['easy', 'medium', 'exam'];

/** A grammar topic counts as studied when any lesson that teaches it is marked Done. */
export const isStudied = (topic, progress) => topic.parts.some((id) => progress.parts[id]?.completedAt);
export const studiedCount = (passage, progress) => (passage.grammar || []).filter((g) => isStudied(g, progress)).length;

/** The next passage to suggest: not read yet, the easiest level left, then the one whose grammar is most familiar. */
export function nextPassage(passages, progress) {
  const share = (p) => (p.grammar?.length ? studiedCount(p, progress) / p.grammar.length : 0);
  return passages.filter((p) => !p.tries).sort((a, b) => LEVELS.indexOf(a.level) - LEVELS.indexOf(b.level) || share(b) - share(a))[0] || null;
}

/**
 * One paragraph cut into plain and marked pieces: [{ text, n }] where n is the grammar row's number (1…) or null.
 * When two rows share words, the longer one is marked; the other is still explained in the list below the story.
 */
export function markParagraph(paragraph, rows) {
  const spans = [];
  rows.map((r, i) => ({ words: r.words, n: i + 1 })).sort((a, b) => b.words.length - a.words.length).forEach(({ words, n }) => {
    const start = paragraph.indexOf(words);
    const end = start + words.length;
    if (start >= 0 && !spans.some((s) => start < s.end && end > s.start)) spans.push({ start, end, n });
  });
  spans.sort((a, b) => a.start - b.start);
  const out = [];
  let at = 0;
  for (const s of spans) {
    if (s.start > at) out.push({ text: paragraph.slice(at, s.start), n: null });
    out.push({ text: paragraph.slice(s.start, s.end), n: s.n });
    at = s.end;
  }
  if (at < paragraph.length) out.push({ text: paragraph.slice(at), n: null });
  return out;
}
