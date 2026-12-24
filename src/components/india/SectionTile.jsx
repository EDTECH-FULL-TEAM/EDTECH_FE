import { useState } from 'react';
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

/** One colour per hub group, so a student always knows where they are (tile band, chips). */
export const GROUP_TONE = {
  bengal: { band: 'bg-orange-500', soft: 'from-orange-50 via-white to-amber-50' },
  land: { band: 'bg-emerald-500', soft: 'from-emerald-50 via-white to-teal-50' },
  nation: { band: 'bg-sky-500', soft: 'from-sky-50 via-white to-indigo-50' },
  heritage: { band: 'bg-amber-500', soft: 'from-amber-50 via-white to-rose-50' },
};

/** One section tile: cover photo (when its pages have one), emoji, title, blurb, page count and studied progress. */
export function SectionTile({ section, studied = 0 }) {
  const pct = section.entityCount ? Math.round((studied / section.entityCount) * 100) : 0;
  const tone = GROUP_TONE[section.group] || GROUP_TONE.land;
  const [coverFailed, setCoverFailed] = useState(false);
  const cover = section.cover && !coverFailed ? section.cover : null;
  return (
    <Link
      to={indiaPaths.section(section.id)}
      className="group relative flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-0.5 hover:shadow-md hover:ring-indigo-300 motion-reduce:transition-none motion-reduce:hover:translate-y-0 dark:bg-slate-900 dark:ring-slate-800 dark:hover:ring-indigo-500/50"
    >
      <span aria-hidden="true" className={`absolute inset-x-0 top-0 z-10 h-1 ${tone.band}`} />
      {cover ? (
        <span className="relative block aspect-[16/7] overflow-hidden bg-slate-100 dark:bg-slate-800">
          <img src={cover.src} alt="" loading="lazy" decoding="async" onError={() => setCoverFailed(true)} className="size-full object-cover transition duration-300 group-hover:scale-105 motion-reduce:transition-none" />
          <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
          <span aria-hidden="true" className="absolute bottom-2 left-3 grid size-11 place-items-center rounded-2xl bg-white/90 text-2xl shadow ring-1 ring-white dark:bg-slate-900/90">{section.emoji}</span>
        </span>
      ) : (
        <span aria-hidden="true" className={`block bg-gradient-to-br ${tone.soft} px-5 pt-6 dark:from-slate-800 dark:via-slate-900 dark:to-slate-800`}>
          <span className="grid size-12 place-items-center rounded-2xl bg-white text-2xl ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-700">{section.emoji}</span>
        </span>
      )}
      <span className="flex flex-1 flex-col p-5 pt-4">
        <span className="flex items-start justify-between gap-3">
          <Localized value={section.title} as="h3" className="text-lg font-bold text-slate-900 group-hover:text-indigo-700 dark:text-white dark:group-hover:text-indigo-300" />
          {section.live ? (
            <Localized value={IN.liveCount(section.entityCount)} className={`${chip} shrink-0 bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200`} />
          ) : (
            <Localized value={IN.soon} className={`${chip} shrink-0 bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400`} />
          )}
        </span>
        <Localized value={section.blurb} as="p" className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300" />
        {studied > 0 && (
          <span className="mt-auto block pt-4">
            <ProgressBar percent={pct} label={IN.studied(studied, section.entityCount).en} />
            <Localized value={IN.studied(studied, section.entityCount)} className="mt-1 block text-xs font-semibold text-slate-500 dark:text-slate-400" />
          </span>
        )}
      </span>
    </Link>
  );
}
