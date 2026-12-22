import { useCallback, useEffect, useState } from 'react';
import { useDataSource } from '../app/DataSourceContext';
import { useOptionalAuth } from '../app/AuthContext';
import { applyFlashcardProgress, applyProgress, emptyProgress, readGuestProgress, writeGuestProgress } from '../lib/indiaProgress';

/**
 * Studied / bookmarked / last viewed in the India Knowledge Hub. Signed in: kept on the server; guest: kept in this
 * browser. `mark(section, id, change)` updates the screen at once and saves in the background.
 */
export default function useIndiaProgress() {
  const source = useDataSource();
  const auth = useOptionalAuth();
  const signedIn = Boolean(auth?.user);
  const [progress, setProgress] = useState(() => (signedIn ? emptyProgress() : readGuestProgress()));
  const [ready, setReady] = useState(!signedIn);

  useEffect(() => {
    if (!signedIn) {
      setProgress(readGuestProgress());
      setReady(true);
      return undefined;
    }
    let alive = true;
    setReady(false);
    source.getIndiaProgress()
      .then((p) => alive && setProgress(p))
      .catch(() => {})
      .finally(() => alive && setReady(true));
    return () => {
      alive = false;
    };
  }, [source, signedIn]);

  const mark = useCallback((section, id, change) => {
    setProgress((p) => {
      const next = applyProgress(p, section, id, change);
      if (!signedIn) writeGuestProgress(next);
      return next;
    });
    if (signedIn) source.saveIndiaProgress(section, id, change).then(setProgress).catch(() => {});
  }, [source, signedIn]);

  const markFlashcard = useCallback((section, id, cardId, rating) => {
    setProgress((p) => {
      const next = applyFlashcardProgress(p, section, id, cardId, rating);
      if (!signedIn) writeGuestProgress(next);
      return next;
    });
    if (signedIn) {
      source.saveIndiaFlashcardProgress(section, id, cardId, rating).then(setProgress).catch(() => {});
    }
  }, [source, signedIn]);

  return { progress, mark, markFlashcard, signedIn, ready };
}
