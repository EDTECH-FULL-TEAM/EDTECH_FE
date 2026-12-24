/**
 * India Knowledge Hub progress kept in the browser for guests, in the same shape the server returns
 * (GET /india/progress): entity progress plus flashcard spaced-repetition progress.
 */
const KEY = 'edtech:india';

export const emptyProgress = () => ({ entities: {}, flashcards: {}, last: null, counts: { studied: 0, bookmarked: 0, mastered: 0, forgotten: 0, due: 0, reviews: 0 } });

function withCounts(p) {
  const values = Object.values(p.entities);
  const cards = Object.values(p.flashcards || {});
  const now = Date.now();
  return {
    ...p,
    flashcards: p.flashcards || {},
    counts: {
      studied: values.filter((v) => v.studiedAt).length,
      bookmarked: values.filter((v) => v.bookmarked).length,
      mastered: cards.filter((v) => v.mastered).length,
      forgotten: cards.filter((v) => v.rating === 'again' || v.incorrectCount > v.correctCount).length,
      due: cards.filter((v) => v.nextReviewAt && new Date(v.nextReviewAt).getTime() <= now).length,
      reviews: cards.reduce((n, v) => n + (v.reviewCount || 0), 0),
    },
  };
}

export function readGuestProgress() {
  try {
    const p = JSON.parse(localStorage.getItem(KEY) || 'null');
    return p?.entities ? withCounts({ entities: p.entities, flashcards: p.flashcards || {}, last: p.last ?? null }) : emptyProgress();
  } catch {
    return emptyProgress();
  }
}

/** The same change the server makes for PUT /india/progress/:section/:id. */
export function applyProgress(progress, section, id, { studied, bookmarked, viewed }, now = new Date().toISOString()) {
  const key = `${section}:${id}`;
  const cur = progress.entities[key] || { studiedAt: null, bookmarked: false, viewedAt: null };
  const next = { ...cur };
  if (studied !== undefined) next.studiedAt = studied ? now : null;
  if (bookmarked !== undefined) next.bookmarked = bookmarked;
  if (viewed) next.viewedAt = now;
  return withCounts({
    entities: { ...progress.entities, [key]: next },
    flashcards: progress.flashcards || {},
    last: viewed ? { section, entity: id, at: now } : progress.last,
  });
}

/** Client mirror of the server's adapted SM-2 schedule, used for guest progress and optimistic UI. */
export function applyFlashcardProgress(progress, section, entityId, cardId, rating, now = new Date()) {
  const key = `${section}:${entityId}:${cardId}`;
  const cur = progress.flashcards?.[key] || {};
  const repetitions = rating === 'again' ? 0 : (cur.repetitions ?? 0) + 1;
  let easeFactor = Math.max(1.3, (cur.easeFactor ?? 2.5) + (rating === 'easy' ? 0.15 : rating === 'hard' ? -0.05 : rating === 'again' ? -0.20 : 0.05));
  let intervalDays;
  if (rating === 'again') intervalDays = 10 / 1440;
  else if (repetitions === 1) intervalDays = 1;
  else if (repetitions === 2) intervalDays = 3;
  else intervalDays = rating === 'hard'
    ? Math.max(2, Math.round((cur.intervalDays ?? 3) * 1.2))
    : Math.max(7, Math.round((cur.intervalDays ?? 3) * easeFactor));
  const next = {
    rating,
    intervalDays,
    easeFactor,
    repetitions,
    nextReviewAt: new Date(now.getTime() + intervalDays * 86_400_000).toISOString(),
    reviewCount: (cur.reviewCount ?? 0) + 1,
    correctCount: (cur.correctCount ?? 0) + (rating === 'again' ? 0 : 1),
    incorrectCount: (cur.incorrectCount ?? 0) + (rating === 'again' ? 1 : 0),
    mastered: rating !== 'again' && repetitions >= 4 && intervalDays >= 21,
    lastReviewAt: now.toISOString(),
  };
  return withCounts({ entities: progress.entities, flashcards: { ...(progress.flashcards || {}), [key]: next }, last: progress.last });
}

export function writeGuestProgress(progress) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ entities: progress.entities, flashcards: progress.flashcards || {}, last: progress.last }));
  } catch {
    /* storage full or blocked: progress just isn't kept */
  }
}

/**
 * What to revise, from progress: bookmarked pages, and pages studied at least `days` days ago (oldest first).
 * Only pages in `names` (published) are listed. Each: { section, id, name, studiedAt, daysAgo }.
 */
export function revisionList(progress, names = {}, now = Date.now(), days = 7) {
  const rows = Object.entries(progress?.entities || {})
    .filter(([key]) => names[key])
    .map(([key, v]) => {
      const [section, id] = key.split(':');
      const daysAgo = v.studiedAt ? Math.floor((now - new Date(v.studiedAt).getTime()) / 86_400_000) : null;
      return { key, section, id, name: names[key], studiedAt: v.studiedAt, bookmarked: Boolean(v.bookmarked), daysAgo };
    });
  return {
    bookmarked: rows.filter((r) => r.bookmarked),
    due: rows.filter((r) => r.daysAgo != null && r.daysAgo >= days).sort((a, b) => b.daysAgo - a.daysAgo),
  };
}
