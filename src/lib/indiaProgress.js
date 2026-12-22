/**
 * India Knowledge Hub progress kept in the browser for guests, in the same shape the server returns
 * (GET /india/progress): { entities: { "states:west_bengal": { studiedAt, bookmarked, viewedAt } }, last, counts }.
 */
const KEY = 'edtech:india';

export const emptyProgress = () => ({ entities: {}, last: null, counts: { studied: 0, bookmarked: 0 } });

function withCounts(p) {
  const values = Object.values(p.entities);
  return { ...p, counts: { studied: values.filter((v) => v.studiedAt).length, bookmarked: values.filter((v) => v.bookmarked).length } };
}

export function readGuestProgress() {
  try {
    const p = JSON.parse(localStorage.getItem(KEY) || 'null');
    return p?.entities ? withCounts({ entities: p.entities, last: p.last ?? null }) : emptyProgress();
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
    last: viewed ? { section, entity: id, at: now } : progress.last,
  });
}

export function writeGuestProgress(progress) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ entities: progress.entities, last: progress.last }));
  } catch {
    /* storage full or blocked: progress just isn't kept */
  }
}
