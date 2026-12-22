import { Localized } from '../../topic-hub/Localized';

/**
 * A bar chart from sourced numbers: one bar per row, longest = 100%. A row with an older figure (`before`) shows it
 * as a pale bar behind the current one; `mark` stars a row the exam asks about.
 */
export default function BarsVisual({ data }) {
  const rows = data.rows || [];
  const max = Math.max(...rows.flatMap((r) => [r.value, r.before || 0]));
  const hasBefore = rows.some((r) => r.before != null);
  const pct = (v) => `${Math.max(1.5, (100 * v) / max)}%`;

  return (
    <div className="mx-auto max-w-2xl">
      {(data.unit || hasBefore) && (
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
          {hasBefore ? (
            <span className="flex flex-wrap items-center gap-3">
              {data.now_label && (
                <span className="flex items-center gap-1.5">
                  <span aria-hidden="true" className="inline-block h-2.5 w-5 rounded bg-gradient-to-r from-indigo-500 to-sky-400" />
                  <Localized value={data.now_label} />
                </span>
              )}
              {data.before_label && (
                <span className="flex items-center gap-1.5">
                  <span aria-hidden="true" className="inline-block h-2.5 w-5 rounded bg-slate-300 dark:bg-slate-600" />
                  <Localized value={data.before_label} />
                </span>
              )}
            </span>
          ) : <span />}
          {data.unit && <Localized value={data.unit} />}
        </div>
      )}
      <ul className="space-y-2">
        {rows.map((r, i) => (
          <li key={i} className="grid grid-cols-[minmax(6.5rem,9.5rem)_1fr] items-center gap-2 sm:gap-3">
            <span className={`text-right text-xs leading-tight sm:text-sm ${r.mark ? 'font-bold text-slate-900 dark:text-white' : 'font-semibold text-slate-600 dark:text-slate-300'}`}>
              {r.mark && <span aria-hidden="true" className="mr-1 text-amber-500">★</span>}
              <Localized value={r.label} />
            </span>
            <span className="min-w-0">
              <span className="relative block h-6 rounded-md bg-slate-100 dark:bg-slate-800">
                {r.before != null && <span className="absolute inset-y-0 left-0 rounded-md bg-slate-300 dark:bg-slate-600" style={{ width: pct(r.before) }} />}
                <span
                  className={`absolute left-0 rounded-md bg-gradient-to-r ${r.mark ? 'from-amber-500 to-orange-400' : 'from-indigo-500 to-sky-400'} ${r.before != null ? 'inset-y-1.5' : 'inset-y-0'}`}
                  style={{ width: pct(r.value) }}
                />
              </span>
              <span className="mt-0.5 flex flex-wrap gap-x-2 text-xs tabular-nums">
                <Localized value={r.value_text} className="font-bold text-slate-800 dark:text-slate-100" />
                {r.before_text && <Localized value={r.before_text} className="text-slate-500 line-through decoration-slate-400 dark:text-slate-400" />}
                {r.note && <Localized value={r.note} className="text-slate-500 dark:text-slate-400" />}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
