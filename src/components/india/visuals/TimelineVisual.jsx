import { Localized } from '../../topic-hub/Localized';

/**
 * A timeline from sourced data: dated rows in the order given, a line down the left with a dot per event.
 * `mark` stars an event the exam asks about often.
 */
export default function TimelineVisual({ data }) {
  return (
    <ol className="relative mx-auto max-w-2xl border-l-2 border-indigo-200 pl-5 dark:border-indigo-500/40">
      {(data.rows || []).map((r, i) => (
        <li key={i} className="relative pb-4 last:pb-0">
          <span
            aria-hidden="true"
            className={`absolute -left-[1.72rem] top-1 h-3.5 w-3.5 rounded-full ring-4 ring-white dark:ring-slate-900 ${r.mark ? 'bg-amber-500' : 'bg-indigo-500'}`}
          />
          <p className="text-sm font-extrabold tabular-nums text-indigo-700 dark:text-indigo-300">
            <Localized value={r.when} />
            {r.mark && <span className="ml-1 text-amber-500" aria-label="important">★</span>}
          </p>
          <p className="font-semibold text-slate-900 dark:text-white"><Localized value={r.label} markdown inline highlight={[]} /></p>
          {r.note && <Localized value={r.note} as="p" className="text-sm text-slate-600 dark:text-slate-300" />}
        </li>
      ))}
    </ol>
  );
}
