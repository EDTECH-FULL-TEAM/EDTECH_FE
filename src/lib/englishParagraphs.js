/**
 * Paragraph practice progress, kept in this browser, and for a signed-in student also on the
 * account (hooks/useParagraphProgress.js). Checking is free and has no AI:
 *   { [paragraphId]: { results: { [index]: { first: 'correct' | 'close' | 'wrong' | 'shown', right: boolean } },
 *                      best: number | null, total: number, at: ISO } }
 * `first` is the result of the first try (the score); `right` turns true once the sentence is answered correctly.
 */

const KEY = 'edtech:english:paragraphs';
/** Guests use the old key; each student on a shared phone has their own. */
const keyFor = (userId) => (userId ? `${KEY}:${userId}` : KEY);

export function readParagraphProgress(userId = null) {
  try {
    const v = JSON.parse(localStorage.getItem(keyFor(userId)) || '{}');
    return v && typeof v === 'object' ? v : {};
  } catch {
    return {};
  }
}

export function storeParagraphProgress(all, userId = null) {
  try {
    localStorage.setItem(keyFor(userId), JSON.stringify(all));
  } catch {
    /* storage full or blocked: progress just is not kept */
  }
  return all;
}

/** Records one check (pure). A sentence's first result never changes until a restart. */
export function recordCheck(all, id, total, index, verdict, now = new Date().toISOString()) {
  const entry = { results: {}, best: null, total, ...all[id] };
  const before = entry.results[index];
  const results = { ...entry.results, [index]: { first: before?.first || verdict, right: Boolean(before?.right) || verdict === 'correct' } };
  const next = { ...entry, results, total, at: now };
  if (Object.keys(results).length === total) {
    const score = Object.values(results).filter((r) => r.first === 'correct').length;
    next.best = Math.max(entry.best ?? 0, score);
  }
  return { ...all, [id]: next };
}

/** Start again (keeps the best score). `only`: indices to clear (e.g. the wrong ones); default all. */
export function resetParagraph(all, id, only = null) {
  const entry = all[id];
  if (!entry) return all;
  const results = only ? Object.fromEntries(Object.entries(entry.results).filter(([i]) => !only.includes(Number(i)))) : {};
  return { ...all, [id]: { ...entry, results, at: new Date().toISOString() } };
}

/** Summary for a list card: answered, first-try right, still wrong, finished. */
export function paragraphStatus(entry, total) {
  const results = Object.values(entry?.results || {});
  const firstRight = results.filter((r) => r.first === 'correct').length;
  return {
    answered: results.length,
    firstRight,
    finished: total > 0 && results.length >= total,
    best: entry?.best ?? null,
    wrong: Object.entries(entry?.results || {}).filter(([, r]) => r.first !== 'correct').map(([i]) => Number(i)),
  };
}
