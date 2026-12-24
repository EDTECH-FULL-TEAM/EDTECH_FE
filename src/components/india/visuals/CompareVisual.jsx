import { Localized } from '../../topic-hub/Localized';

const CELLS = ['a', 'b', 'c', 'd'];
const COL_TONE = ['text-indigo-700 dark:text-indigo-300', 'text-emerald-700 dark:text-emerald-300', 'text-amber-700 dark:text-amber-300', 'text-rose-700 dark:text-rose-300'];

/**
 * A comparison table from sourced data ("Lok Sabha vs Rajya Sabha"): column headings, then one row per point with
 * a cell per column. On a phone the table scrolls sideways inside its box; the first column stays in view.
 */
export default function CompareVisual({ data }) {
  const cols = data.cols || [];
  const cells = CELLS.slice(0, cols.length);
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[28rem] border-separate border-spacing-0 text-left text-sm">
        <thead>
          <tr>
            <th scope="col" className="sticky left-0 bg-slate-50 p-2 text-xs font-bold uppercase tracking-wide text-slate-500 dark:bg-slate-900 dark:text-slate-400">
              {data.corner && <Localized value={data.corner} />}
            </th>
            {cols.map((c, i) => (
              <th key={i} scope="col" className={`border-b-2 border-slate-200 p-2 font-extrabold dark:border-slate-700 ${COL_TONE[i]}`}>
                <Localized value={c.label} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {(data.rows || []).map((r, i) => (
            <tr key={i} className="odd:bg-white even:bg-slate-50/70 dark:odd:bg-slate-900 dark:even:bg-slate-800/50">
              <th scope="row" className="sticky left-0 bg-inherit p-2 align-top font-semibold text-slate-700 dark:text-slate-200">
                <Localized value={r.label} />
              </th>
              {cells.map((k) => (
                <td key={k} className="p-2 align-top text-slate-900 dark:text-white">
                  <Localized value={r[k]} markdown inline highlight={[]} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
