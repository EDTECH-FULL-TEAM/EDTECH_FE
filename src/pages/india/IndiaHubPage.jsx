import { Link } from 'react-router-dom';
import PageShell from '../../components/navigation/PageShell';
import { Localized } from '../../components/topic-hub/Localized';
import { CardGridSkeleton, LoadError } from '../funnel/FunnelLayout';
import { SectionTile, Tricolour } from '../../components/india/SectionTile';
import HubSearch from '../../components/india/HubSearch';
import HubOverviewMap from '../../components/india/HubOverviewMap';
import useIndiaProgress from '../../hooks/useIndiaProgress';
import { revisionList } from '../../lib/indiaProgress';
import { GK_REVISION, IN, indiaPaths, progressKey } from '../../lib/indiaCopy';
import { Breadcrumb, btnSecondary, card, chip, studiedIn, useIndiaHub } from './shared';

function QuickCard({ to, icon, title, sub, soon = false }) {
  const inner = (
    <>
      <span aria-hidden="true" className="text-2xl">{icon}</span>
      <span className="min-w-0">
        <span className="flex flex-wrap items-center gap-2">
          <Localized value={title} className="font-bold text-slate-900 dark:text-white" />
          {soon && <Localized value={IN.soon} className={`${chip} bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400`} />}
        </span>
        <Localized value={sub} as="span" className="mt-0.5 block text-sm text-slate-600 dark:text-slate-300" />
      </span>
    </>
  );
  const cls = 'flex min-h-20 items-center gap-4 rounded-2xl bg-white p-4 ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800';
  if (soon) return <div className={`${cls} opacity-75`}>{inner}</div>;
  return <Link to={to} className={`${cls} hover:bg-indigo-50/60 hover:ring-indigo-300 dark:hover:bg-slate-800/60`}>{inner}</Link>;
}

/** Today's fact: one exam-level fact, the same for everyone today, linking to its page (where its source is). */
function TodayCard({ today }) {
  return (
    <section aria-labelledby="india-today" className="flex flex-col rounded-2xl bg-gradient-to-br from-amber-50 via-white to-orange-50 p-5 ring-1 ring-amber-200 dark:from-amber-500/10 dark:via-slate-900 dark:to-slate-900 dark:ring-amber-500/30">
      <h2 id="india-today" className="text-sm font-bold uppercase tracking-wide text-amber-800 dark:text-amber-200">
        <span aria-hidden="true">💡 </span><Localized value={IN.todayTitle} />
      </h2>
      <Localized value={today.label} as="p" className="mt-2 text-sm font-semibold text-slate-600 dark:text-slate-300" />
      <Localized value={today.value} as="p" className="mt-1 text-lg font-bold leading-snug text-slate-900 dark:text-white" />
      <Link to={indiaPaths.entity(today.section, today.entity)} className="mt-auto inline-flex min-h-10 w-fit items-center gap-1 pt-3 text-sm font-bold text-indigo-700 hover:underline dark:text-indigo-300">
        <span aria-hidden="true">{today.emoji}</span> <Localized value={today.entityName} /> · <Localized value={IN.todayOpen} /> →
      </Link>
    </section>
  );
}

/** "Start here": the first pages to read, as photo cards that scroll sideways on a phone. */
function StartHere({ items, progress }) {
  return (
    <section aria-labelledby="india-start" className="mt-8">
      <h2 id="india-start" className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
        <span aria-hidden="true">🚀 </span><Localized value={IN.startHereTitle} />
      </h2>
      <Localized value={IN.startHereSub} as="p" className="mt-1 text-sm text-slate-600 dark:text-slate-300" />
      <ol className="-mx-4 mt-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:grid-cols-6">
        {items.map((it, i) => {
          const done = Boolean(progress.entities[progressKey(it.section, it.id)]?.studiedAt);
          return (
            <li key={`${it.section}-${it.id}`} className="w-40 shrink-0 snap-start sm:w-auto">
              <Link to={indiaPaths.entity(it.section, it.id)} className="group flex h-full flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200 hover:ring-indigo-300 dark:bg-slate-900 dark:ring-slate-800">
                <span className="relative block aspect-[4/3] bg-gradient-to-br from-indigo-50 to-emerald-50 dark:from-slate-800 dark:to-slate-900">
                  {it.image && <img src={it.image.src} alt="" loading="lazy" decoding="async" className="size-full object-cover" />}
                  <span className="absolute left-2 top-2 grid size-7 place-items-center rounded-full bg-white/95 text-sm font-extrabold text-indigo-700 shadow dark:bg-slate-900/95 dark:text-indigo-300">{done ? '✓' : i + 1}</span>
                  {!it.image && <span aria-hidden="true" className="absolute inset-0 grid place-items-center text-4xl">{it.emoji}</span>}
                </span>
                <Localized value={it.name} className="block p-3 text-sm font-bold leading-snug text-slate-900 group-hover:text-indigo-700 dark:text-white dark:group-hover:text-indigo-300" />
              </Link>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/** Bookmarked pages and pages studied a week or more ago, so the hub works as a revision tool too. */
function RevisePanel({ progress, names }) {
  const { bookmarked, due } = revisionList(progress, names);
  if (!bookmarked.length && !due.length) return null;
  const list = (rows, withDays) => (
    <ul className="mt-2 flex flex-wrap gap-2">
      {rows.slice(0, 8).map((r) => (
        <li key={r.key}>
          <Link to={indiaPaths.entity(r.section, r.id)} className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-white px-3 text-sm font-semibold text-indigo-700 ring-1 ring-slate-200 hover:bg-indigo-50 dark:bg-slate-900 dark:text-indigo-300 dark:ring-slate-700">
            <Localized value={r.name} />
            {withDays && <Localized value={IN.reviseDaysAgo(r.daysAgo)} className="text-xs font-normal text-slate-500 dark:text-slate-400" />}
          </Link>
        </li>
      ))}
    </ul>
  );
  return (
    <section aria-labelledby="india-revise" className="mt-6 rounded-2xl bg-emerald-50 p-5 ring-1 ring-emerald-200 dark:bg-emerald-500/10 dark:ring-emerald-500/30">
      <h2 id="india-revise" className="text-lg font-bold text-emerald-950 dark:text-emerald-100"><span aria-hidden="true">🔁 </span><Localized value={IN.reviseTitle} /></h2>
      {due.length > 0 && (
        <div className="mt-3">
          <Localized value={IN.reviseDue} as="h3" className="text-sm font-bold text-emerald-800 dark:text-emerald-200" />
          {list(due, true)}
        </div>
      )}
      {bookmarked.length > 0 && (
        <div className="mt-3">
          <Localized value={IN.reviseBookmarked} as="h3" className="text-sm font-bold text-emerald-800 dark:text-emerald-200" />
          {list(bookmarked, false)}
        </div>
      )}
    </section>
  );
}

export default function IndiaHubPage() {
  const hub = useIndiaHub();
  const { progress, signedIn } = useIndiaProgress();
  const data = hub.data;
  const last = progress.last && data?.sections.find((s) => s.id === progress.last.section);

  return (
    <PageShell className="max-w-6xl pb-16 pt-6 sm:pt-8">
      <Breadcrumb trail={[]} />
      <section className="relative mt-4 overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-emerald-950 p-6 text-white shadow-xl shadow-indigo-900/20 sm:p-8">
        <Tricolour className="absolute inset-x-0 top-0" />
        <Localized value={IN.tagline} as="p" className="text-sm font-semibold tracking-wide text-orange-200" />
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
          <span aria-hidden="true">🧭 </span><Localized value={IN.title} />
        </h1>
        <Localized value={IN.heroSub} as="p" className="mt-3 max-w-3xl leading-relaxed text-indigo-100" />
        {data && (
          <dl className="mt-6 grid max-w-md grid-cols-3 gap-3">
            {IN.stats(data.totals.sections, data.totals.live, data.totals.entities).map((s) => (
              <div key={s.label.en} className="rounded-2xl bg-white/10 px-3 py-2 ring-1 ring-white/15 backdrop-blur">
                <dt className="text-xs text-indigo-100"><Localized value={s.label} /></dt>
                <dd className="text-2xl font-extrabold tabular-nums"><Localized value={s.value} /></dd>
              </div>
            ))}
          </dl>
        )}
        {!signedIn && <Localized value={IN.signInForProgress} as="p" className="mt-4 text-sm font-medium text-white/80" />}
      </section>

      {data && <HubSearch />}

      {data && (last || data.today) && (
        <div className={`mt-6 grid gap-4 ${last && data.today ? 'md:grid-cols-2' : ''}`}>
          {last && (
            <section className={`${card} flex flex-wrap items-center justify-between gap-3 border-l-4 border-orange-400`}>
              <span>
                <Localized value={IN.continueTitle} as="h2" className="text-sm font-bold uppercase tracking-wide text-orange-700 dark:text-orange-300" />
                <span className="mt-1 block text-lg font-bold text-slate-900 dark:text-white">
                  <span aria-hidden="true">{last.emoji} </span><Localized value={last.title} />
                </span>
              </span>
              <Link to={indiaPaths.entity(progress.last.section, progress.last.entity)} className="inline-flex min-h-11 items-center rounded-xl bg-indigo-600 px-4 text-sm font-bold text-white hover:bg-indigo-500">
                <Localized value={IN.open} /> →
              </Link>
            </section>
          )}

          {data.today && <TodayCard today={data.today} />}
        </div>
      )}

      {data?.names && <RevisePanel progress={progress} names={data.names} />}

      {data?.startHere?.length > 0 && <StartHere items={data.startHere} progress={progress} />}

      {data && (
        <section aria-labelledby="india-overview-map" className="mt-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <h2 id="india-overview-map" className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              <span aria-hidden="true">🗺️ </span>
              <Localized value={{ bn: 'ভারতের মানচিত্র', en: 'Map of India' }} />
            </h2>
            <Link to="/learn/gk/india/map" className={btnSecondary}>
              <Localized value={IN.interactiveMap} /> →
            </Link>
          </div>
          <HubOverviewMap />
        </section>
      )}

      {hub.status === 'loading' && <div className="mt-8"><CardGridSkeleton count={6} height="h-44" /></div>}
      {hub.status === 'error' && <div className="mt-8"><LoadError error={hub.error} onRetry={hub.retry} /></div>}

      {data?.groups.map((g) => (
        <section key={g.id} aria-labelledby={`india-group-${g.id}`} className="mt-10">
          <h2 id={`india-group-${g.id}`} className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white"><Localized value={g.title} /></h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.sections.filter((s) => s.group === g.id).map((s) => <SectionTile key={s.id} section={s} studied={studiedIn(progress, s.id)} />)}
          </div>
        </section>
      ))}

      {data && (
        <section aria-labelledby="india-quick" className="mt-10">
          <h2 id="india-quick" className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white"><Localized value={IN.quickTitle} /></h2>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            <QuickCard to="/learn/gk/india/map" icon="🗺️" title={IN.interactiveMap} sub={IN.interactiveMapSub} />
            <QuickCard to="/learn/gk/geography" icon="✍️" title={IN.practiseGeo} sub={IN.practiseGeoSub} />
            <QuickCard to={GK_REVISION} icon="🔁" title={IN.revision} sub={IN.revisionSub} />
          </div>
        </section>
      )}
    </PageShell>
  );
}
