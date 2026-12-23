import { Link } from 'react-router-dom';
import PageShell from '../../components/navigation/PageShell';
import { Localized } from '../../components/topic-hub/Localized';
import { CardGridSkeleton, LoadError } from '../funnel/FunnelLayout';
import { SectionTile, Tricolour } from '../../components/india/SectionTile';
import HubVisual from '../../components/india/visuals/HubVisual';
import useIndiaProgress from '../../hooks/useIndiaProgress';
import { GK_REVISION, IN, indiaPaths } from '../../lib/indiaCopy';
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
          <HubVisual
            visual={{
              type: 'india_map',
              claims: [],
              alt: { bn: 'ছবি: ভারতের অবস্থান, সীমা, রাজ্য ও কেন্দ্রশাসিত অঞ্চল', en: 'Picture: the location and boundaries of India with states and union territories' },
              data: {
                highlight: [
                  { label: { bn: 'ভারতের মূল ভূখণ্ড', en: 'Mainland India' }, states: ['arunachal_pradesh', 'gujarat', 'west_bengal'], tone: 'sky' }
                ]
              }
            }}
          />
        </section>
      )}

      {last && (
        <section className={`${card} mt-6 flex flex-wrap items-center justify-between gap-3 border-l-4 border-orange-400`}>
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
