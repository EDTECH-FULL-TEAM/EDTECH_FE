import { Link } from 'react-router-dom';
import { Localized } from '../topic-hub/Localized';
import { EN } from '../../lib/englishCopy';

// One colour per level, from first steps (sky) to exam writing (rose).
export const LEVEL_TONE = [
  { ring: 'ring-sky-300', border: 'border-sky-400', bar: 'bg-sky-500', text: 'text-sky-700 dark:text-sky-300', soft: 'from-sky-50 dark:from-sky-500/10' },
  { ring: 'ring-teal-300', border: 'border-teal-400', bar: 'bg-teal-500', text: 'text-teal-700 dark:text-teal-300', soft: 'from-teal-50 dark:from-teal-500/10' },
  { ring: 'ring-emerald-300', border: 'border-emerald-400', bar: 'bg-emerald-500', text: 'text-emerald-700 dark:text-emerald-300', soft: 'from-emerald-50 dark:from-emerald-500/10' },
  { ring: 'ring-lime-300', border: 'border-lime-400', bar: 'bg-lime-500', text: 'text-lime-700 dark:text-lime-300', soft: 'from-lime-50 dark:from-lime-500/10' },
  { ring: 'ring-amber-300', border: 'border-amber-400', bar: 'bg-amber-500', text: 'text-amber-700 dark:text-amber-300', soft: 'from-amber-50 dark:from-amber-500/10' },
  { ring: 'ring-orange-300', border: 'border-orange-400', bar: 'bg-orange-500', text: 'text-orange-700 dark:text-orange-300', soft: 'from-orange-50 dark:from-orange-500/10' },
  { ring: 'ring-rose-300', border: 'border-rose-400', bar: 'bg-rose-500', text: 'text-rose-700 dark:text-rose-300', soft: 'from-rose-50 dark:from-rose-500/10' },
];

/** Lessons done / total per level, from the course and the student's progress. */
export function levelStats(level, progress) {
  const parts = level.chapters.flatMap((c) => (c.available ? c.parts : []));
  const done = parts.filter((p) => progress.parts[p.id]?.completedAt).length;
  return { done, total: parts.length, percent: parts.length ? Math.round((done / parts.length) * 100) : 0 };
}

/**
 * The seven levels as a path: number, title, lessons done and a bar per level. The level the student is on
 * (the suggested next lesson's level) is marked "you are here". Each opens that level in the Book.
 */
export default function LevelPath({ levels, progress, current }) {
  return (
    <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
      {levels.map((l) => {
        const tone = LEVEL_TONE[l.level % LEVEL_TONE.length];
        const s = levelStats(l, progress);
        const here = l.level === current;
        return (
          <li key={l.level}>
            <Link
              to={`/english/book#level-${l.level}`}
              aria-current={here ? 'step' : undefined}
              className={`flex h-full flex-col rounded-2xl bg-gradient-to-b ${tone.soft} to-white p-4 ring-1 transition hover:-translate-y-0.5 hover:shadow-md motion-reduce:transition-none dark:to-slate-900 ${here ? `ring-2 ${tone.ring}` : 'ring-slate-200 dark:ring-slate-800'}`}
            >
              <span className="flex items-center justify-between">
                <span className={`text-xs font-extrabold uppercase tracking-wide ${tone.text}`}><Localized value={EN.level(l.level)} /></span>
                {s.percent === 100 ? <span aria-label="done">✅</span> : here ? <span className={`rounded-full bg-white px-2 py-0.5 text-[10px] font-bold ${tone.text} ring-1 ${tone.ring} dark:bg-slate-900`}><Localized value={EN.today.youAreHere} /></span> : null}
              </span>
              <Localized value={l.title} className="mt-1 text-sm font-bold leading-snug text-slate-900 dark:text-white" />
              <span className="mt-auto pt-3">
                <span className="block h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700" aria-hidden="true">
                  <span className={`block h-full rounded-full ${tone.bar}`} style={{ width: `${s.percent}%` }} />
                </span>
                <span className="mt-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  <Localized value={EN.bookNav.levelDone(s.done, s.total)} />
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
