import { Localized } from '../topic-hub/Localized';
import { IN } from '../../lib/indiaCopy';
import { bnNum } from '../../lib/bookCopy';
import { chip } from '../../pages/india/shared';
import { openSources } from './SourceList';

/** "2011" -> 2011, "2026-12-22" -> 22-12-2026, "FY2024-25" -> FY 2024-25 (অর্থবর্ষ ২০২৪-২৫). */
export function asOfText(asOf) {
  if (!asOf) return null;
  const fy = /^FY(\d{4}-\d{2})$/.exec(asOf);
  if (fy) return { en: `FY ${fy[1]}`, bn: `অর্থবর্ষ ${bnNum(fy[1])}` };
  const d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(asOf);
  const shown = d ? `${d[3]}-${d[2]}-${d[1]}` : asOf;
  return { en: `as of ${shown}`, bn: `${bnNum(shown)} অনুযায়ী` };
}

// Dates and numbers in a value are coloured (no extra key terms).
const NUMBERS = [];

/** Numbered links ([১], [২]) that jump to the source list, where the exact quote is shown. */
export function SourceRefs({ sourceNumbers }) {
  return sourceNumbers.map(({ n, id }) => (
    <a
      key={id}
      href={`#src-${id}`}
      onClick={openSources}
      aria-label={IN.sourceRef(n).en}
      className="ml-1 align-super text-[11px] font-bold text-indigo-600 hover:underline dark:text-indigo-300"
    >
      [{bnNum(n)}]
    </a>
  ));
}

/**
 * One fact: label, value, optional note, the data year for changing figures, and numbered source links that jump
 * to the source list (where the exact quote is shown).
 */
export default function FactRow({ item, sourceNumbers }) {
  const asOf = asOfText(item.asOf);
  return (
    <div className="grid gap-1 border-b border-slate-100 py-3 last:border-b-0 sm:grid-cols-[minmax(9rem,14rem)_1fr] sm:gap-4 dark:border-slate-800">
      <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
        {item.level === 1 && <span aria-hidden="true" className="mr-1 text-amber-500">★</span>}
        <Localized value={item.label} />
      </p>
      <div>
        <p className="text-[15px] font-semibold leading-relaxed text-slate-900 dark:text-white">
          <Localized value={item.value} markdown inline highlight={NUMBERS} />
          <SourceRefs sourceNumbers={sourceNumbers} />
        </p>
        {item.note && <Localized value={item.note} as="p" className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300" />}
        {(asOf || item.figureStatus) && (
          <p className="mt-1.5 flex flex-wrap gap-1.5">
            {asOf && <Localized value={asOf} className={`${chip} bg-sky-50 text-sky-800 ring-1 ring-sky-200 dark:bg-sky-500/10 dark:text-sky-200 dark:ring-sky-500/30`} />}
            {item.figureStatus && <Localized value={IN.figure[item.figureStatus]} className={`${chip} bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300`} />}
          </p>
        )}
      </div>
    </div>
  );
}
