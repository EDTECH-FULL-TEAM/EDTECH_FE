import { useState } from 'react';
import { Localized } from '../../components/topic-hub/Localized';
import { EN } from '../../lib/englishCopy';
import { btnSecondary, card } from './shared';

const Z = EN.path.puzzle;
/** A short report of our own, in its right order; shown mixed as MIXED. */
const LINES = [
  'Blood Donation Camp Held at Chandipur',
  'By a Staff Correspondent',
  'Chandipur, 16 August:',
  'A blood donation camp was held at Chandipur High School yesterday.',
  'The local youth club organised the camp, and sixty people gave blood.',
  'The secretary of the club said that another camp would be held in January.',
];
const MIXED = [3, 5, 1, 4, 0, 2];

/** Warm-up before the first report parts (stage 4): put a finished report in order. Checked at once, nothing is stored. */
export default function ReportPuzzle() {
  const [placed, setPlaced] = useState(0);
  const [miss, setMiss] = useState(null);
  const pick = (i) => {
    if (i === placed) { setPlaced(placed + 1); setMiss(null); } else setMiss(i);
  };
  const done = placed === LINES.length;
  return (
    <details className={`${card} mt-6`}>
      <summary className="min-h-11 cursor-pointer content-center font-bold text-indigo-700 dark:text-indigo-300">🧩 <Localized value={Z.title} /></summary>
      <Localized value={Z.how} as="p" className="mt-2 text-slate-600 dark:text-slate-300" />
      {placed > 0 && (
        <ol className="mt-3 space-y-2">
          {LINES.slice(0, placed).map((line, i) => (
            <li key={line} className="rounded-xl bg-emerald-50 px-4 py-2 ring-1 ring-emerald-200 dark:bg-emerald-500/10 dark:ring-emerald-500/30">
              <Localized value={Z.parts[i]} className="block text-xs font-bold text-emerald-800 dark:text-emerald-300" />
              <span lang="en" className="text-slate-900 dark:text-white">{line}</span>
            </li>
          ))}
        </ol>
      )}
      {!done && (
        <div className="mt-3 grid gap-2">
          {MIXED.filter((i) => i >= placed).map((i) => (
            <button key={i} type="button" lang="en" onClick={() => pick(i)} className={`min-h-11 rounded-xl bg-white px-4 py-2 text-left text-slate-900 ring-1 hover:bg-indigo-50 dark:bg-slate-900 dark:text-white ${miss === i ? 'ring-2 ring-rose-400' : 'ring-slate-300 dark:ring-slate-700'}`}>{LINES[i]}</button>
          ))}
        </div>
      )}
      <div role="status" className="mt-3 text-slate-800 dark:text-slate-100">
        {miss !== null && <Localized value={Z.hints[placed]} />}
        {done && <Localized value={Z.done} className="font-semibold text-emerald-800 dark:text-emerald-300" />}
      </div>
      {done && <button type="button" className={`${btnSecondary} mt-3`} onClick={() => setPlaced(0)}><Localized value={EN.quiz.clearTiles} /></button>}
    </details>
  );
}
