import { useCallback, useEffect, useRef, useState } from 'react';
import { useOptionalAuth } from '../app/AuthContext';
import { useDataSource } from '../app/DataSourceContext';
import { readParagraphProgress, storeParagraphProgress } from '../lib/englishParagraphs';

const localFor = (userId) => ({ ...readParagraphProgress(null), ...(userId && readParagraphProgress(userId)) });

/**
 * Paragraph practice progress as [progress, setProgress]. Kept in the browser; for a signed-in student it is merged
 * with the account on opening (the later results win, the best score is kept) and each change is sent there too.
 */
export default function useParagraphProgress() {
  const source = useDataSource();
  const auth = useOptionalAuth();
  const userId = auth?.user?.id || null;
  const [state, setState] = useState(() => ({ owner: userId, all: localFor(userId) }));
  const sent = useRef(null); // what the account has
  const timer = useRef(null);

  useEffect(() => {
    sent.current = null;
    const local = localFor(userId);
    setState((s) => (s.owner === userId ? s : { owner: userId, all: local }));
    if (!userId || !source.syncEnglishParagraphs) return undefined;
    let live = true;
    source.syncEnglishParagraphs(local)
      .then(({ paragraphs }) => {
        if (!live) return;
        sent.current = paragraphs;
        storeParagraphProgress({}, null); // the guest copy now belongs to this account
        // Answers given while this was loading are newer than what came back.
        setState((s) => ({ owner: userId, all: { ...paragraphs, ...Object.fromEntries(Object.entries(s.all).filter(([id, e]) => local[id] !== e && e.at > (paragraphs[id]?.at || ''))) } }));
      })
      .catch(() => {}); // offline: the browser copy works on its own
    return () => { live = false; };
  }, [source, userId]);

  useEffect(() => {
    if (state.owner !== userId) return;
    storeParagraphProgress(state.all, userId);
    if (!userId || !sent.current) return;
    const changed = Object.fromEntries(Object.entries(state.all).filter(([id, e]) => sent.current[id] !== e));
    if (!Object.keys(changed).length) return;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      source.syncEnglishParagraphs(changed).then(() => { sent.current = { ...sent.current, ...changed }; }).catch(() => {});
    }, 800);
  }, [state, source, userId]);

  return [state.all, useCallback((change) => setState((s) => ({ ...s, all: change(s.all) })), [])];
}
