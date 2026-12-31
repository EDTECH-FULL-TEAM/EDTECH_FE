import { useId, useSyncExternalStore } from 'react';
import { Link } from 'react-router-dom';
import { useDataSource } from '../../app/DataSourceContext';
import { useLanguagePreference } from '../../hooks/useLanguagePreference';
import { useResource } from '../../hooks/useResource';
import { FUNNEL, questionsCount } from '../../lib/i18n';
import { lastVisitedStore } from '../../lib/lastVisited';
import { paths } from '../../lib/routes';
import { Localized } from '../../components/topic-hub/Localized';
import { ArrowRightIcon } from '../../components/topic-hub/icons';
import FunnelLayout, { CardGridSkeleton, LoadError } from './FunnelLayout';

// One accent per category, so it stays recognisable through the funnel.
export const CATEGORY_ACCENTS = {
  SSC: { bar: 'bg-indigo-500', chip: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300', ring: 'hover:ring-indigo-300 dark:hover:ring-indigo-500/50' },
  BANK: { bar: 'bg-emerald-500', chip: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300', ring: 'hover:ring-emerald-300 dark:hover:ring-emerald-500/50' },
  WBPSC: { bar: 'bg-amber-500', chip: 'bg-amber-50 text-amber-800 dark:bg-amber-500/10 dark:text-amber-300', ring: 'hover:ring-amber-300 dark:hover:ring-amber-500/50' },
  WB_POST: { bar: 'bg-rose-500', chip: 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300', ring: 'hover:ring-rose-300 dark:hover:ring-rose-500/50' },
  WB_POLICE: { bar: 'bg-sky-600', chip: 'bg-sky-50 text-sky-800 dark:bg-sky-500/10 dark:text-sky-300', ring: 'hover:ring-sky-300 dark:hover:ring-sky-500/50' },
  WBSETCL: { bar: 'bg-yellow-500', chip: 'bg-yellow-50 text-yellow-900 dark:bg-yellow-500/10 dark:text-yellow-200', ring: 'hover:ring-yellow-300 dark:hover:ring-yellow-500/50' },
  ASRB: { bar: 'bg-lime-600', chip: 'bg-lime-50 text-lime-900 dark:bg-lime-500/10 dark:text-lime-200', ring: 'hover:ring-lime-300 dark:hover:ring-lime-500/50' },
};
const accentFor = (code) => CATEGORY_ACCENTS[code] ?? CATEGORY_ACCENTS.SSC;

const MODEL_COLOURS = {
  SSC: ['#818cf8', '#312e81'],
  BANK: ['#34d399', '#065f46'],
  WBPSC: ['#fbbf24', '#92400e'],
  WB_POST: ['#fb7185', '#9f1239'],
  WB_POLICE: ['#38bdf8', '#075985'],
  WBSETCL: ['#fde047', '#a16207'],
  ASRB: ['#a3e635', '#3f6212'],
};

function CategoryModel({ code }) {
  const id = useId().replace(/:/g, '');
  const [light, dark] = MODEL_COLOURS[code] ?? MODEL_COLOURS.SSC;
  return (
    <svg viewBox="0 0 100 100" data-category-model={code} className="pointer-events-none absolute right-3 top-1/2 h-[76px] w-[76px] -translate-y-1/2 transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none sm:right-4 sm:h-[88px] sm:w-[88px]" aria-hidden="true">
      <defs>
        <radialGradient id={`${id}-glow`}>
          <stop stopColor={light} stopOpacity=".28" />
          <stop offset="1" stopColor={light} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-surface`} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor={light} />
          <stop offset="1" stopColor={dark} />
        </linearGradient>
        <linearGradient id={`${id}-edge`} x1="0" y1="0" x2=".9" y2="1">
          <stop stopColor="#fff" stopOpacity=".9" />
          <stop offset="1" stopColor="#fff" stopOpacity=".08" />
        </linearGradient>
      </defs>
      <circle cx="50" cy="47" r="45" fill={`url(#${id}-glow)`} />
      <ellipse cx="50" cy="85" rx="28" ry="5" fill="#0f172a" opacity=".11" />
      {code === 'SSC' && (
        <g strokeLinejoin="round">
          <path d="m25 37 25-15 25 15Z" fill={`url(#${id}-surface)`} stroke={dark} strokeWidth="2" />
          <path d="M28 39h44v5H28Z" fill={dark} />
          <path d="M32 46h36v29H32Z" fill={`url(#${id}-surface)`} stroke={dark} strokeWidth="2" />
          {[38, 47, 56, 65].map((x) => <path key={x} d={`M${x} 48v23`} stroke="#fff" strokeOpacity=".8" strokeWidth="3" strokeLinecap="round" />)}
          <path d="M27 76h46v5H27Z" fill={dark} />
          <path d="m25 37 25-15 25 15" fill="none" stroke={`url(#${id}-edge)`} strokeWidth="2" />
        </g>
      )}
      {code === 'BANK' && (
        <g strokeLinejoin="round">
          <path d="m24 39 26-16 26 16Z" fill={`url(#${id}-surface)`} stroke={dark} strokeWidth="2" />
          <path d="M28 42h44v5H28Z" fill={dark} />
          {[34, 45, 56, 67].map((x) => <g key={x}><path d={`M${x} 49h6v25h-6Z`} fill={`url(#${id}-surface)`} /><path d={`M${x - 1} 49h8`} stroke="#fff" strokeOpacity=".75" strokeWidth="1.5" /></g>)}
          <path d="M25 76h50v6H25Z" fill={`url(#${id}-surface)`} stroke={dark} strokeWidth="1.5" />
          <path d="m24 39 26-16 26 16" fill="none" stroke={`url(#${id}-edge)`} strokeWidth="2" />
        </g>
      )}
      {code === 'WBPSC' && (
        <g strokeLinejoin="round">
          <path d="M29 31h34l10 10v39H29Z" fill={`url(#${id}-surface)`} stroke={dark} strokeWidth="2" />
          <path d="M63 31v11h10" fill="none" stroke={`url(#${id}-edge)`} strokeWidth="2" />
          <path d="M38 52h25M38 59h19M38 66h14" stroke="#fff" strokeOpacity=".88" strokeWidth="3" strokeLinecap="round" />
          <circle cx="68" cy="70" r="13" fill="#fff" stroke={dark} strokeWidth="2" />
          <path d="m62 70 4 4 8-9" fill="none" stroke={dark} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
      {code === 'WB_POST' && (
        <g strokeLinejoin="round">
          <path d="M25 39h50v39H25Z" fill={`url(#${id}-surface)`} stroke={dark} strokeWidth="2" />
          <path d="M28 43 50 60l22-17" fill="none" stroke={`url(#${id}-edge)`} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="m27 75 16-14M73 75 57 61" fill="none" stroke={dark} strokeOpacity=".55" strokeWidth="2" />
          <path d="M39 34h22" stroke={dark} strokeWidth="4" strokeLinecap="round" />
          <circle cx="69" cy="34" r="6" fill="#fff" stroke={dark} strokeWidth="2" />
        </g>
      )}
      {code === 'WB_POLICE' && (
        <g strokeLinejoin="round">
          <path d="M50 23 75 32v19c0 15-10 25-25 32C35 76 25 66 25 51V32Z" fill={`url(#${id}-surface)`} stroke={dark} strokeWidth="2.5" />
          <path d="M50 29 69 36v15c0 11-7 19-19 26-12-7-19-15-19-26V36Z" fill="none" stroke="#fff" strokeOpacity=".65" strokeWidth="2" />
          <path d="m50 39 3.5 7 7.5 1-5.5 5.5 1.3 7.5-6.8-3.6-6.8 3.6 1.3-7.5-5.5-5.5 7.5-1Z" fill="#fff" />
        </g>
      )}
      {code === 'WBSETCL' && (
        <g fill="none" strokeLinejoin="round" strokeLinecap="round">
          <path d="m50 20-25 62M50 20l25 62M34 58h32M29 71h42M40 43h20M25 82h50" stroke={dark} strokeWidth="3.5" />
          <path d="M50 20 29 71M50 20l21 51M34 58l16-17 16 17M40 43l10 15 10-15" stroke="#fff" strokeOpacity=".78" strokeWidth="2" />
          <path d="m52 31-12 20h10l-3 14 14-22H51Z" fill="#fff7b2" stroke={dark} strokeWidth="1.5" />
        </g>
      )}
      {code === 'ASRB' && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <path d="M27 78h46" stroke={dark} strokeWidth="4" />
          <path d="M50 77V47" stroke={dark} strokeWidth="4" />
          <path d="M49 61C31 61 29 48 31 42c12 0 20 5 20 17M51 55c0-15 10-23 22-21 1 13-7 22-22 24M50 70c-12 0-18-7-19-15 11-1 18 4 21 12" fill={`url(#${id}-surface)`} stroke={dark} strokeWidth="2" />
          <path d="M35 46q7 3 12 11M70 39Q59 43 53 53M35 60q8 2 14 9" fill="none" stroke="#fff" strokeOpacity=".75" strokeWidth="1.5" />
          <path d="M30 82q20-6 40 0" fill="none" stroke={dark} strokeOpacity=".5" strokeWidth="2" />
        </g>
      )}
      <circle cx="29" cy="29" r="2" fill="#fff" opacity=".8" />
      <circle cx="75" cy="58" r="1.5" fill="#fff" opacity=".7" />
    </svg>
  );
}

function ContinueCard() {
  const last = useSyncExternalStore(lastVisitedStore.subscribe, lastVisitedStore.get, lastVisitedStore.get);
  if (!last) return null;
  return (
    <Link
      to={paths.topic(last.category, last.subject, last.topic)}
      className="mb-6 flex items-center gap-3 rounded-2xl bg-indigo-600 p-4 text-white shadow-sm hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
    >
      <div className="min-w-0 flex-1">
        <Localized value={FUNNEL.continueTitle} as="p" className="text-xs font-semibold uppercase tracking-wider text-indigo-100" />
        <p className="mt-0.5 truncate font-semibold">
          <Localized value={last.names.category} /> › <Localized value={last.names.subject} /> › <Localized value={last.names.topic} />
        </p>
      </div>
      <ArrowRightIcon className="shrink-0" />
    </Link>
  );
}

/** Step 1: one card per exam category. Selecting one opens /exams/:category. */
export default function CategorySelect() {
  const source = useDataSource();
  const { lang } = useLanguagePreference();
  const res = useResource(`categories:${lang}`, () => source.listCategories(lang));
  const data = res.data ?? res.staleData;

  return (
    <FunnelLayout
      step={1}
      crumbs={[{ key: 'exams', name: FUNNEL.exams }]}
      title={FUNNEL.chooseExam}
      subtitle={<Localized value={FUNNEL.chooseExamHint} />}
    >
      <ContinueCard />
      {res.status === 'error' && !data ? (
        <LoadError error={res.error} onRetry={res.retry} />
      ) : !data ? (
        <CardGridSkeleton count={4} height="h-44" />
      ) : data.categories.length === 0 ? (
        <Localized value={FUNNEL.noCategories} as="p" className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-slate-500 dark:border-slate-700" />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {data.categories.map((c) => {
            const accent = accentFor(c.code);
            return (
              <li key={c.code}>
                <Link
                  to={paths.category(c.code)}
                  className={`group relative flex h-full flex-col overflow-hidden rounded-2xl bg-white p-5 pr-24 pt-6 shadow-sm ring-1 ring-slate-200 transition-shadow hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:bg-slate-900 dark:ring-slate-800 sm:pr-28 ${accent.ring}`}
                >
                  <span aria-hidden="true" className={`absolute inset-x-0 top-0 h-1.5 ${accent.bar}`} />
                  <CategoryModel code={c.code} />
                  <Localized value={c.name} as="h2" className="text-xl font-bold text-slate-900 dark:text-white" />
                  {c.conductingBody && (
                    <Localized value={c.conductingBody} as="p" className="mt-0.5 text-sm text-slate-500 dark:text-slate-400" />
                  )}
                  <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Exams">
                    {c.exams.map((e) => (
                      <li key={e.code} className={`rounded-md px-2 py-0.5 text-xs font-semibold ${accent.chip}`}>
                        <Localized value={e.name} />
                      </li>
                    ))}
                  </ul>
                  <div className="mt-auto flex items-center justify-between pt-5 text-sm">
                    <Localized value={questionsCount(c.questionCount)} className="font-medium tabular-nums text-slate-600 dark:text-slate-300" />
                    <ArrowRightIcon className="text-slate-400 transition-transform group-hover:translate-x-1 group-hover:text-indigo-600 motion-reduce:transition-none dark:group-hover:text-indigo-400" />
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </FunnelLayout>
  );
}
