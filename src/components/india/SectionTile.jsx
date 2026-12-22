import { Link } from 'react-router-dom';
import { Localized } from '../topic-hub/Localized';
import { ProgressBar } from '../../pages/learn/BookHomePage';
import { IN, indiaPaths } from '../../lib/indiaCopy';
import { chip } from '../../pages/india/shared';

/** The India-flag stripe used on the hub's hero and teaser. */
export function Tricolour({ className = '' }) {
  return (
    <span aria-hidden="true" className={`flex h-1.5 overflow-hidden ${className}`}>
      <span className="flex-1 bg-orange-500" />
      <span className="flex-1 bg-white" />
      <span className="flex-1 bg-emerald-500" />
    </span>
  );
}

/** One section tile: emoji, title, blurb, live/soon chip and (when started) studied progress. */
export function SectionTile({ section, studied = 0 }) {
  const pct = section.entityCount ? Math.round((studied / section.entityCount) * 100) : 0;
  return (
    <Link
      to={indiaPaths.section(section.id)}
      className="group flex flex-col rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-0.5 hover:shadow-md hover:ring-indigo-300 motion-reduce:transition-none motion-reduce:hover:translate-y-0 dark:bg-slate-900 dark:ring-slate-800 dark:hover:ring-indigo-500/50"
    >
      <span className="flex items-start justify-between gap-3">
        <span aria-hidden="true" className="grid size-12 place-items-center rounded-2xl bg-gradient-to-br from-orange-50 via-white to-emerald-50 text-2xl ring-1 ring-slate-200 dark:from-slate-800 dark:via-slate-900 dark:to-slate-800 dark:ring-slate-700">
          {section.emoji}
        </span>
        {section.live ? (
          <Localized value={IN.liveCount(section.entityCount)} className={`${chip} bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200`} />
        ) : (
          <Localized value={IN.soon} className={`${chip} bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400`} />
        )}
      </span>
      <Localized value={section.title} as="h3" className="mt-4 text-lg font-bold text-slate-900 group-hover:text-indigo-700 dark:text-white dark:group-hover:text-indigo-300" />
      <Localized value={section.blurb} as="p" className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300" />
      {studied > 0 && (
        <span className="mt-4 block">
          <ProgressBar percent={pct} label={IN.studied(studied, section.entityCount).en} />
          <Localized value={IN.studied(studied, section.entityCount)} className="mt-1 block text-xs font-semibold text-slate-500 dark:text-slate-400" />
        </span>
      )}
    </Link>
  );
}
