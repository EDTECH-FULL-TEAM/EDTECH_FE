import { useEffect, useRef, useState } from 'react';
import { Localized } from '../topic-hub/Localized';
import { IN } from '../../lib/indiaCopy';
import { bnNum } from '../../lib/bookCopy';

const OPEN_EVENT = 'india:open-sources';

/**
 * A fact's source number ([১]) was tapped: open the closed list and scroll to that source. The page address is not
 * changed, so a reload shows the list closed again (owner, 2026-12-22: closed by default).
 */
export function openSources(event) {
  const id = event?.currentTarget?.getAttribute('href')?.replace(/^#src-/, '');
  event?.preventDefault();
  window.dispatchEvent(new CustomEvent(OPEN_EVENT, { detail: id }));
}

/**
 * Numbered sources, each with the exact quotes taken from it (the evidence behind every fact on the page). Closed
 * by default (owner, 2026-12-22): whoever wants to check opens it, or taps a source number.
 */
export default function SourceList({ sources, claims }) {
  const ref = useRef(null);
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState(null);

  useEffect(() => {
    const show = (e) => {
      if (ref.current) ref.current.open = true; // at once, so the source is visible before scrolling to it
      setOpen(true);
      const id = e.detail;
      setPicked(id || null);
      const el = id && document.getElementById(`src-${id}`);
      if (el?.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    window.addEventListener(OPEN_EVENT, show);
    return () => window.removeEventListener(OPEN_EVENT, show);
  }, []);

  return (
    <details
      ref={ref}
      open={open}
      onToggle={(e) => setOpen(e.currentTarget.open)}
      className="group mt-8 rounded-2xl bg-white ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800"
    >
      <summary className="flex min-h-12 cursor-pointer list-none items-center gap-3 rounded-2xl px-4 py-3 hover:bg-slate-50 sm:px-5 dark:hover:bg-slate-800/60 [&::-webkit-details-marker]:hidden">
        <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-xl bg-slate-100 text-lg dark:bg-slate-800">📑</span>
        <span className="min-w-0 flex-1">
          <h2 id="india-sources" className="text-base font-bold text-slate-900 dark:text-white"><Localized value={IN.sourcesTitle} /></h2>
          <Localized value={IN.sourcesNote} as="p" className="text-xs text-slate-500 dark:text-slate-400" />
        </span>
        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold tabular-nums text-slate-500 dark:bg-slate-800 dark:text-slate-400">{bnNum(sources.length)}</span>
        <span aria-hidden="true" className="text-slate-400 transition-transform group-open:rotate-180 motion-reduce:transition-none">▾</span>
      </summary>
      <ol className="space-y-3 border-t border-slate-100 p-4 sm:p-5 dark:border-slate-800">
        {sources.map((s, i) => (
          <li key={s.id} id={`src-${s.id}`} className={`scroll-mt-28 rounded-xl bg-slate-50 p-4 text-sm dark:bg-slate-950 ${picked === s.id ? 'ring-2 ring-indigo-500' : 'ring-1 ring-slate-200 dark:ring-slate-800'}`}>
            <p className="font-semibold text-slate-900 dark:text-white">
              <span className="mr-1 text-indigo-600 dark:text-indigo-300">[{bnNum(i + 1)}]</span>
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="underline decoration-slate-300 underline-offset-2 hover:decoration-indigo-500">{s.title}</a>
            </p>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {s.publisher} · <Localized value={IN.accessed(s.accessedAt)} />
            </p>
            {claims.filter((c) => c.source === s.id).map((c) =>
              c.measured ? (
                <p key={c.id} className="mt-2 border-l-4 border-emerald-200 pl-3 text-slate-700 dark:border-emerald-500/40 dark:text-slate-300">
                  <span aria-hidden="true" className="mr-1">📏</span>
                  <Localized value={c.measured} />
                </p>
              ) : (
                <blockquote key={c.id} className="mt-2 border-l-4 border-indigo-200 pl-3 text-slate-700 italic dark:border-indigo-500/40 dark:text-slate-300">
                  “{c.quote}”{c.page && <span className="not-italic text-slate-500"> ({c.page})</span>}
                </blockquote>
              ),
            )}
          </li>
        ))}
      </ol>
    </details>
  );
}
