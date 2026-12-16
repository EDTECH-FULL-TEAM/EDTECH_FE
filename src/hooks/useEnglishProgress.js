import { useCallback, useEffect, useRef, useState } from 'react';
import { useOptionalAuth } from '../app/AuthContext';
import { useDataSource } from '../app/DataSourceContext';
import { clearLocal, emptyEnglishProgress, mergeBody, readLocal, withChange, writeLocal } from '../lib/englishProgress';

/**
 * English Book progress. Signed in: loaded from and saved to the server, and a guest's browser copy is merged in
 * once (then cleared). Guest: kept in localStorage. Changes show at once; saving happens behind, in order.
 */
export default function useEnglishProgress() {
  const api = useDataSource();
  const auth = useOptionalAuth();
  const signedIn = Boolean(auth?.user);
  const authReady = !auth || auth.status === 'ready';
  const [progress, setProgress] = useState(() => readLocal());
  const [ready, setReady] = useState(false);
  const pending = useRef(Promise.resolve());

  useEffect(() => {
    if (!authReady) return undefined;
    let live = true;
    if (!signedIn) {
      setProgress(readLocal());
      setReady(true);
      return undefined;
    }
    (async () => {
      try {
        const local = readLocal();
        const body = mergeBody(local);
        const server = body.parts.length || body.last ? await api.saveEnglishProgress(body) : await api.getEnglishProgress();
        if (body.parts.length || body.last) clearLocal();
        if (live) setProgress({ ...emptyEnglishProgress(), parts: server.parts || {}, last: server.last || null });
      } catch {
        if (live) setProgress(readLocal());
      } finally {
        if (live) setReady(true);
      }
    })();
    return () => {
      live = false;
    };
  }, [api, signedIn, authReady]);

  /** { id, completed?, bookmarked?, seen?, last? } */
  const update = useCallback(
    (change) => {
      setProgress((p) => {
        const next = withChange(p, change);
        if (!signedIn) writeLocal(next);
        return next;
      });
      if (signedIn) {
        const { last, ...part } = change;
        const body = { parts: part.id ? [part] : [], ...(last && { last }) };
        pending.current = pending.current.then(() => api.saveEnglishProgress(body)).catch(() => {});
      }
    },
    [api, signedIn],
  );

  return { progress, ready, signedIn, update };
}
