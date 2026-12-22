import { Link } from 'react-router-dom';
import { useDataSource } from '../../app/DataSourceContext';
import { useResource } from '../../hooks/useResource';
import { Localized } from '../../components/topic-hub/Localized';
import { GK } from '../../lib/gkCopy';
import { IN, INDIA_PATH } from '../../lib/indiaCopy';

/** Shared look for the hub: the app's existing card, chip and button styles (no new design tokens). */
export const card = 'rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-6 dark:bg-slate-900 dark:ring-slate-800';
export const chip = 'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold';
export const btnPrimary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 text-sm font-bold text-white hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600';
export const btnSecondary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-white px-4 text-sm font-bold text-indigo-700 ring-1 ring-indigo-200 hover:bg-indigo-50 dark:bg-slate-900 dark:text-indigo-300 dark:ring-indigo-500/40 dark:hover:bg-slate-800';

/** Hub table of contents (GET /india), cached for the session. */
export function useIndiaHub() {
  const source = useDataSource();
  return useResource('india:hub', () => source.getIndiaHub());
}

/** GK › ভারত জানো › … */
export function Breadcrumb({ trail = [], current }) {
  const items = [{ to: '/learn/gk', label: GK.pageTitle }, { to: INDIA_PATH, label: IN.title }, ...trail];
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-slate-500 dark:text-slate-400">
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((it) => (
          <li key={it.to} className="flex items-center gap-1.5">
            <Link to={it.to} className="font-semibold text-indigo-700 hover:underline dark:text-indigo-300"><Localized value={it.label} /></Link>
            <span aria-hidden="true">›</span>
          </li>
        ))}
        {current && <li aria-current="page" className="font-semibold text-slate-700 dark:text-slate-200"><Localized value={current} /></li>}
      </ol>
    </nav>
  );
}

/** Studied count for one section from the progress map ("states:west_bengal" keys). */
export function studiedIn(progress, sectionId) {
  return Object.entries(progress?.entities || {}).filter(([k, v]) => k.startsWith(`${sectionId}:`) && v.studiedAt).length;
}
