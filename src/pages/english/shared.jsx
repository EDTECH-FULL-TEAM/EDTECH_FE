import { useDataSource } from '../../app/DataSourceContext';
import { useResource } from '../../hooks/useResource';
import { Localized } from '../../components/topic-hub/Localized';
import { EN } from '../../lib/englishCopy';

/** Shared look for the English module: the app's existing card, chip and button styles (no new design tokens). */
export const card = 'rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-6 dark:bg-slate-900 dark:ring-slate-800';
export const btnPrimary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 font-semibold text-white hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600';
export const btnSecondary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-white px-4 text-sm font-bold text-indigo-700 ring-1 ring-indigo-200 hover:bg-indigo-50 dark:bg-slate-900 dark:text-indigo-300 dark:ring-indigo-500/40 dark:hover:bg-slate-800';
export const chip = 'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold';

export const STATUS_TONE = {
  soon: 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400',
  not_started: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  reading: 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-200',
  done: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200',
};

export function StatusChip({ status }) {
  return <Localized value={EN.status[status]} className={`${chip} ${STATUS_TONE[status]}`} />;
}

/** The course list (GET /english/course), cached for the session. */
export function useEnglishCourse() {
  const source = useDataSource();
  return useResource('english:course', () => source.getEnglishCourse());
}

/** Colour of a paragraph-practice level chip. */
export const levelTone = {
  easy: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200',
  medium: 'bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-100',
  hard: 'bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-200',
  passage: 'bg-sky-100 text-sky-900 dark:bg-sky-500/20 dark:text-sky-100',
  exam: 'bg-violet-100 text-violet-800 dark:bg-violet-500/20 dark:text-violet-200',
};
