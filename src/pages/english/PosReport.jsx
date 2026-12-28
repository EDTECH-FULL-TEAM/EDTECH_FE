import { Link } from 'react-router-dom';
import { Localized } from '../../components/topic-hub/Localized';
import { EN, englishPaths } from '../../lib/englishCopy';
import { card } from './shared';
import { Difference, POS, PosChip } from './PosItems';

const P = EN.games.pos;
const h2 = 'text-lg font-bold text-slate-900 dark:text-white';
const nameOf = (label) => POS[label].title.en;

/** After a round of Parts of Speech Detective: each part, what was mixed up and why, what got better, what to read. */
export default function PosReport({ report: r }) {
  const better = r.fixed > 0 || r.cleared.length > 0;
  return (
    <>
      <section className={card} aria-labelledby="pos-parts">
        <h2 id="pos-parts" className={h2}><Localized value={P.report} /></h2>
        <Localized value={P.words(r.answers.correct, r.answers.total)} as="p" className="mt-1 text-slate-700 dark:text-slate-200" />
        <ul className="mt-3 space-y-3">
          {r.parts.map((p) => (
            <li key={p.part} className="grid grid-cols-[6.5rem_1fr_6.5rem] items-center gap-2 text-sm">
              <PosChip label={p.part} className="justify-self-start" />
              <span aria-hidden="true" className="h-2.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                <span className={`block h-full rounded-full ${p.accuracy >= 85 ? 'bg-emerald-600' : p.accuracy >= 60 ? 'bg-amber-500' : 'bg-rose-600'}`} style={{ width: `${p.accuracy}%` }} />
              </span>
              <span className="text-right tabular-nums text-slate-900 dark:text-white">
                <strong>{p.accuracy}%</strong> <span className="text-slate-600 dark:text-slate-300">({p.correct}/{p.total})</span>
                {p.before !== undefined && <Localized value={P.before(p.before)} className="block text-xs text-slate-600 dark:text-slate-300" />}
              </span>
            </li>
          ))}
        </ul>
        {[[P.strong, r.strong], [P.weak, r.weak]].map(([title, list]) => list.length > 0 && (
          <p key={title.en} className="mt-3 flex flex-wrap items-center gap-2 text-sm text-slate-800 dark:text-slate-100">
            <Localized value={title} className="font-semibold" />: {list.map((l) => <PosChip key={l} label={l} />)}
          </p>
        ))}
      </section>

      {r.pairs.length > 0 && (
        <section className={card} aria-labelledby="pos-pairs">
          <h2 id="pos-pairs" className={h2}><Localized value={P.mixUps} /></h2>
          <ul className="mt-3 space-y-4">
            {r.pairs.map((p) => (
              <li key={`${p.want}-${p.got}`}>
                <Localized value={P.asThe(nameOf(p.want), nameOf(p.got), p.times)} as="p" className="font-semibold text-slate-900 dark:text-white" />
                {p.bn && <Difference d={p} />}
              </li>
            ))}
          </ul>
          <Localized value={P.nextTime} as="p" className="mt-3 text-sm text-slate-600 dark:text-slate-300" />
        </section>
      )}

      {(better || r.kept.length > 0) && (
        <section className={card} aria-labelledby="pos-better">
          <h2 id="pos-better" className={h2}><Localized value={better ? P.better : P.kept} /></h2>
          {better && (
            <ul className="mt-2 list-disc space-y-1 pl-5 text-slate-800 dark:text-slate-100">
              {r.fixed > 0 && <li><Localized value={P.fixed(r.fixed)} /></li>}
              {r.cleared.map((c) => <li key={`${c.want}-${c.got}`}><Localized value={P.cleared(nameOf(c.want), nameOf(c.got))} /></li>)}
            </ul>
          )}
          {r.kept.length > 0 && (
            <>
              {better && <Localized value={P.kept} as="h3" className="mt-4 font-semibold text-slate-900 dark:text-white" />}
              <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-sm text-slate-800 dark:text-slate-100">
                {r.kept.map((k) => <li key={k.part} className="flex items-center gap-1.5"><PosChip label={k.part} /> <Localized value={P.keptRow(k.days, k.accuracy)} /></li>)}
              </ul>
            </>
          )}
        </section>
      )}

      {r.lessons.length > 0 && (
        <section className={card} aria-labelledby="pos-read">
          <h2 id="pos-read" className={h2}><Localized value={P.read} /></h2>
          <ul className="mt-2 space-y-2">
            {r.lessons.map((l) => (
              <li key={l.partId}><Link to={englishPaths.part(l.partId)} className="inline-flex min-h-11 items-center font-semibold text-indigo-700 hover:underline dark:text-indigo-300"><Localized value={l.title} />&nbsp;→</Link></li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
