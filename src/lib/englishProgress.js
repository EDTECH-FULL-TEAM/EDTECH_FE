/**
 * English Book reading progress (pure helpers + the guest's browser copy).
 *
 * Shape (same as the server's GET /english/progress `parts` and `last`):
 *   { parts: { "L2-02-p03": { completedAt, bookmarked, lastSeenAt } }, last: { part, at } | null }
 *
 * Summaries are always computed here from the course list, so guests and signed-in students see the same thing.
 * Completion never locks anything; "suggested next" is only a suggestion.
 */

const KEY = 'edtech:english';

export const emptyEnglishProgress = () => ({ parts: {}, last: null });

export function readLocal() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY));
    return v && typeof v === 'object' && v.parts ? { ...emptyEnglishProgress(), ...v } : emptyEnglishProgress();
  } catch {
    return emptyEnglishProgress();
  }
}

export function writeLocal(value) {
  try {
    localStorage.setItem(KEY, JSON.stringify(value));
  } catch {
    /* storage full or blocked: progress is just not kept */
  }
}

export function clearLocal() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}

/**
 * Applies one change (pure): { id, completed?, bookmarked?, seen? } and/or { last }.
 * Same rules as the server: completing keeps the first completion time; un-completing clears it.
 */
export function withChange(progress, { id, completed, bookmarked, seen, last } = {}, now = new Date().toISOString()) {
  const next = { ...progress, parts: { ...progress.parts } };
  if (id) {
    const before = { completedAt: null, bookmarked: false, lastSeenAt: null, ...progress.parts[id] };
    const after = { ...before };
    if (completed === true) after.completedAt = before.completedAt || now;
    if (completed === false) after.completedAt = null;
    if (typeof bookmarked === 'boolean') after.bookmarked = bookmarked;
    if (seen) after.lastSeenAt = now;
    next.parts[id] = after;
  }
  if (last) next.last = { part: last, at: now };
  return next;
}

/** Reading order of every available part in a course (GET /english/course), with its chapter. */
export function readingOrder(course) {
  return (course?.levels || []).flatMap((l) => l.chapters.filter((c) => c.available).flatMap((c) => c.parts.map((p) => ({ ...p, chapter: c }))));
}

/**
 * Status of one chapter for the student: soon | not_started | reading | done. Only lessons the student marked
 * Done count: opening or scrolling a lesson never changes a chapter's status or progress.
 */
export function chapterStatus(chapter, progress) {
  if (!chapter.available) return 'soon';
  const done = chapter.parts.filter((p) => progress.parts[p.id]?.completedAt).length;
  if (done && done === chapter.parts.length) return 'done';
  return done ? 'reading' : 'not_started';
}

/** A lesson opened but not yet marked Done: shown as a reminder only, never counted as progress. */
export const isOpenedNotDone = (state) => Boolean(state?.lastSeenAt && !state?.completedAt);

/** Overall progress: completed / total available parts, percent, suggested next part, last part opened. */
export function englishSummary(course, progress) {
  const order = readingOrder(course);
  const completed = order.filter((p) => progress.parts[p.id]?.completedAt).length;
  const total = order.length;
  const suggested = order.find((p) => !progress.parts[p.id]?.completedAt) || null;
  const last = progress.last?.part ? order.find((p) => p.id === progress.last.part) || null : null;
  const bookmarks = order.filter((p) => progress.parts[p.id]?.bookmarked);
  return { completed, total, percent: total ? Math.round((completed / total) * 100) : 0, suggested, last, first: order[0] || null, bookmarks };
}

/** Finished lessons, in reading order (lesson ids sort that way); `before`: only those before this lesson or chapter. */
export const finishedLessons = (progress, before = null) => Object.keys(progress.parts).filter((id) => progress.parts[id]?.completedAt && (!before || id < before)).sort();

/** How long quizzes are: the same numbers as the server's quiz.service.js. They grow with every finished lesson or chapter. */
export const lessonQuizSize = (itemCount, progress, partId) => {
  const own = Math.min(itemCount, 20);
  const earlier = Math.min(finishedLessons(progress, partId).length * 2, 20);
  return { own, earlier, total: own + earlier };
};
export const chapterTestSize = (progress, chapterId) => {
  const chapters = new Set(finishedLessons(progress, chapterId).map((id) => id.slice(0, 5))).size;
  const earlier = Math.min(chapters * 3, 30);
  return { own: 30, earlier, total: 30 + earlier };
};

/** What a guest's browser copy sends at sign-in (PUT /english/progress body). */
export function mergeBody(local) {
  const parts = Object.entries(local.parts)
    .filter(([, p]) => p.completedAt || p.bookmarked)
    .map(([id, p]) => ({ id, ...(p.completedAt && { completed: true, completedAt: p.completedAt }), ...(p.bookmarked && { bookmarked: true }) }));
  return { parts, ...(local.last?.part && { last: local.last.part }) };
}
