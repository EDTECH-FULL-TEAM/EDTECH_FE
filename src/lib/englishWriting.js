/**
 * Drafts of the writing path. Every change is kept in this browser at once, so nothing is lost when the page closes;
 * a signed-in student's draft is also sent to the account (see useWritingDraft) and opens on any device.
 *   { [taskId]: { answers, help, ms, at: ISO } }   kept separately for each student on a shared phone
 */
const key = (userId) => `edtech:english:writing:${userId || 'guest'}`;

function readAll(userId) {
  try {
    const v = JSON.parse(localStorage.getItem(key(userId)) || '{}');
    return v && typeof v === 'object' ? v : {};
  } catch {
    return {};
  }
}

function writeAll(userId, all) {
  try {
    localStorage.setItem(key(userId), JSON.stringify(all));
  } catch {
    /* storage full or blocked: the account copy still works */
  }
}

/** Has the student written anything? */
export const hasText = (a) => Boolean(a && [a.text, a.headline, a.dateline, a.lead, ...(a.items || [])].some((x) => x && x.trim()));

export function saveLocalDraft(userId, id, draft) {
  const all = readAll(userId);
  if (hasText(draft.answers)) all[id] = draft;
  else delete all[id];
  writeAll(userId, all);
}

export function clearLocalDraft(userId, id) {
  const all = readAll(userId);
  delete all[id];
  writeAll(userId, all);
}

export const localDrafts = (userId) => readAll(userId);

/** Newest of: this browser's copy, the account's copy, and what was written here before signing in. */
export function newestDraft(userId, id, server) {
  const candidates = [readAll(userId)[id], server, userId ? readAll(null)[id] : null].filter((d) => d && hasText(d.answers));
  return candidates.sort((a, b) => new Date(b.at) - new Date(a.at))[0] || null;
}

export const countWords = (text) => (String(text || '').match(/[A-Za-z0-9]+(?:['’.:,-][A-Za-z0-9]+)*/g) || []).length;
