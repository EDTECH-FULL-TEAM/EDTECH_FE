import { Link } from 'react-router-dom';
import { Localized } from '../topic-hub/Localized';
import { CardGridSkeleton, LoadError } from '../../pages/funnel/FunnelLayout';
import useIndiaProgress from '../../hooks/useIndiaProgress';
import { IN, INDIA_PATH } from '../../lib/indiaCopy';
import { studiedIn, useIndiaHub } from '../../pages/india/shared';
import { SectionTile, Tricolour } from './SectionTile';

/** The GK page's third tab (?view=india): a short intro and the first sections, linking to the full hub. */
export default function IndiaTeaser({ className = '' }) {
  const hub = useIndiaHub();
  const { progress } = useIndiaProgress();
  return (
    <div className={className}>
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-emerald-950 p-6 text-white sm:p-7">
        <Tricolour className="absolute inset-x-0 top-0" />
        <h2 className="text-2xl font-extrabold tracking-tight"><span aria-hidden="true">🧭 </span><Localized value={IN.teaserTitle} /></h2>
        <Localized value={IN.teaserSub} as="p" className="mt-2 max-w-2xl text-indigo-100" />
        <Link to={INDIA_PATH} className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-xl bg-white px-4 text-sm font-bold text-indigo-900 hover:bg-indigo-50">
          <Localized value={IN.seeAll} /> →
        </Link>
      </section>
      {hub.status === 'loading' && <div className="mt-6"><CardGridSkeleton count={6} height="h-44" /></div>}
      {hub.status === 'error' && <div className="mt-6"><LoadError error={hub.error} onRetry={hub.retry} /></div>}
      {hub.data && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {hub.data.sections.slice(0, 6).map((s) => <SectionTile key={s.id} section={s} studied={studiedIn(progress, s.id)} />)}
        </div>
      )}
    </div>
  );
}
