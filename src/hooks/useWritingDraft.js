import { useCallback, useEffect, useRef, useState } from 'react';
import { clearLocalDraft, hasText, newestDraft, saveLocalDraft } from '../lib/englishWriting';

const SAVE_AFTER_MS = 1500;
/** A longer pause than this is a break, not writing time. */
const IDLE_MS = 60_000;

/**
 * One task's draft: answers, help level and minutes spent writing. Saved in the browser on every change and, for a
 * signed-in student, on the account shortly after typing stops, when the tab is hidden and when the page closes.
 * `saved`: 'idle' | 'saving' | 'account' | 'browser' (offline or guest).
 */
export default function useWritingDraft({ source, userId, task, empty }) {
  const [draft, setDraft] = useState(() => {
    const d = newestDraft(userId, task.id, task.state?.draft);
    return { answers: { ...empty, ...d?.answers }, help: d?.help || task.suggestedHelp || 1, ms: d?.ms || 0 };
  });
  const [saved, setSaved] = useState('idle');
  const latest = useRef(draft);
  const dirty = useRef(false);
  const timer = useRef(null);
  const lastKey = useRef(null);

  const push = useCallback(async () => {
    clearTimeout(timer.current);
    if (!dirty.current || !userId) return;
    dirty.current = false;
    const { answers, help, ms, at } = latest.current;
    setSaved('saving');
    try {
      await source.saveEnglishWritingDraft(task.id, { answers, help, ms, at });
      setSaved(dirty.current ? 'saving' : 'account');
    } catch {
      dirty.current = true; // the browser copy is safe; the next change tries again
      setSaved('browser');
    }
  }, [source, task.id, userId]);

  const change = useCallback((patch) => {
    const now = Date.now();
    const d = latest.current;
    const step = lastKey.current ? now - lastKey.current : 0;
    lastKey.current = now;
    const next = { answers: { ...d.answers, ...patch.answers }, help: patch.help ?? d.help, ms: d.ms + (step < IDLE_MS ? step : 0), at: new Date(now).toISOString() };
    latest.current = next;
    setDraft(next);
    saveLocalDraft(userId, task.id, next);
    if (!hasText(next.answers)) return;
    dirty.current = true;
    setSaved(userId ? 'saving' : 'browser');
    clearTimeout(timer.current);
    timer.current = setTimeout(push, SAVE_AFTER_MS);
  }, [push, task.id, userId]);

  useEffect(() => {
    const onHide = () => { if (document.visibilityState === 'hidden') push(); };
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('pagehide', push);
    return () => {
      document.removeEventListener('visibilitychange', onHide);
      window.removeEventListener('pagehide', push);
      push();
    };
  }, [push]);

  /** After handing in: the draft is finished, here and (by the server) on the account. */
  const finish = useCallback(() => {
    clearTimeout(timer.current);
    dirty.current = false;
    clearLocalDraft(userId, task.id);
    if (userId) clearLocalDraft(null, task.id);
    setSaved('idle');
  }, [task.id, userId]);

  return { ...draft, saved, change, finish };
}
