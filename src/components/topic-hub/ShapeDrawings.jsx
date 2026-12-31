import { SHAPES as geometry } from './shapes/geometry';
import { SHAPES as mensuration } from './shapes/mensuration';
import { SHAPES as money } from './shapes/money';
import { SHAPES as numbers } from './shapes/numbers';
import { SHAPES as share } from './shapes/share';
import { SHAPES as work } from './shapes/work';
import { inLang } from './shapes/kit';
import { Localized, Tex } from './Localized';

/**
 * Pictures for the maths formulas, drawn in code (no image files), each with its own formulas.
 * SHAPES[id] = { name, draw, rows: [{ k?, label?, tex?, full?, eg? }], note? }
 *   k = the colour the row speaks of; full = the formula has its own left side, so no "=" is put before it;
 *   eg = an example in numbers. Words inside a formula are written «English|বাংলা».
 */
export const SHAPE_FILES = [geometry, mensuration, money, numbers, share, work];
export const SHAPES = Object.assign({}, ...SHAPE_FILES);

const MARK = { edge: 'h-1 bg-indigo-600 dark:bg-indigo-300', area: 'h-3 bg-amber-300 ring-1 ring-amber-500', floor: 'h-3 bg-emerald-300 ring-1 ring-emerald-500', red: 'h-3 bg-rose-300 ring-1 ring-rose-500', sky: 'h-3 bg-sky-300 ring-1 ring-sky-500' };

/** A formula; one with words in it is set once in each language, and the page shows the student's. */
function Formula({ x }) {
  const tex = x.full ? x.tex : `= ${x.tex}`;
  if (!tex.includes('«')) return <Tex latex={tex} />;
  return ['en', 'bn'].map((l) => <span key={l} data-l={l} lang={l}><Tex latex={inLang(tex, l)} /></span>);
}

export default function Shape({ id }) {
  const s = SHAPES[id];
  return (
    <li className="flex min-w-0 flex-col rounded-xl bg-white p-3 ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-700" data-shape={id}>
      <Localized value={s.name} className="text-center text-sm font-bold text-slate-900 dark:text-white" />
      <svg viewBox="0 0 200 140" aria-hidden="true" className="mx-auto my-2 h-auto w-full max-w-[13rem]">{s.draw}</svg>
      <ul className="space-y-1.5">
        {s.rows.map((x, i) => (
          <li key={i} className="flex flex-wrap items-center gap-x-2 text-sm">
            {(x.label || x.k) && (
              <span className="inline-flex items-center gap-1.5 font-semibold text-slate-600 dark:text-slate-300">
                {x.k && <span aria-hidden="true" className={`w-4 shrink-0 rounded-sm ${MARK[x.k]}`} />}
                <Localized value={x.label} />
              </span>
            )}
            {x.tex && <span className="min-w-0 text-slate-900 dark:text-white"><Formula x={x} /></span>}
          </li>
        ))}
      </ul>
      {s.note && <Localized value={s.note} as="p" className="mt-2 text-xs text-slate-600 dark:text-slate-300" />}
    </li>
  );
}
