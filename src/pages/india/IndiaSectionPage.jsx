import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import PageShell from '../../components/navigation/PageShell';
import { Localized } from '../../components/topic-hub/Localized';
import { CardGridSkeleton, LoadError } from '../funnel/FunnelLayout';
import { ProgressBar } from '../learn/BookHomePage';
import { useDataSource } from '../../app/DataSourceContext';
import { useResource } from '../../hooks/useResource';
import useIndiaProgress from '../../hooks/useIndiaProgress';
import { useLanguagePreference } from '../../hooks/useLanguagePreference';
import { CARD_FOR_BOOK, IN, KIND, idFromSlug, indiaPaths, progressKey } from '../../lib/indiaCopy';
import { bookChapterPath, bookHomePath } from '../../lib/bookCopy';
import { toSlug } from '../../lib/routes';
import HubPhoto from '../../components/india/HubPhoto';
import { Breadcrumb, btnPrimary, btnSecondary, card, chip, studiedIn } from './shared';

/** Where to read and practise while a section has no published topics yet. */
function EmptySection({ section }) {
  const cardCode = section.book && CARD_FOR_BOOK[section.book.book];
  const chapter = section.book?.chapters?.[0];
  return (
    <div className={`${card} mt-6 text-center`}>
      <span aria-hidden="true" className="text-4xl">{section.emoji}</span>
      <Localized value={IN.emptyTitle} as="h2" className="mt-3 text-xl font-bold text-slate-900 dark:text-white" />
      <Localized value={IN.emptySub} as="p" className="mx-auto mt-2 max-w-xl text-slate-600 dark:text-slate-300" />
      <div className="mt-5 flex flex-wrap justify-center gap-3">
        {cardCode && (
          <Link to={chapter ? bookChapterPath(cardCode, chapter) : bookHomePath(cardCode)} className={btnPrimary}>
            📖 <Localized value={IN.readBook} />
          </Link>
        )}
        {section.practice && (
          <Link to={`/learn/gk/${toSlug(section.practice.topic)}`} className={btnSecondary}>
            ✍️ <Localized value={IN.practise} />
          </Link>
        )}
      </div>
    </div>
  );
}

function EntityCard({ section, entity, state }) {
  return (
    <article className="group flex flex-col rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-0.5 hover:shadow-md hover:ring-indigo-300 motion-reduce:transition-none motion-reduce:hover:translate-y-0 dark:bg-slate-900 dark:ring-slate-800">
      {entity.image && <div className="mb-3"><HubPhoto image={entity.image} /></div>}
      <Link to={indiaPaths.entity(section, entity.id)} className="flex flex-1 flex-col rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500">
        <span className="flex items-start justify-between gap-2">
          <Localized value={entity.name} as="h3" className="text-lg font-bold text-slate-900 group-hover:text-indigo-700 dark:text-white dark:group-hover:text-indigo-300" />
          <span className="flex shrink-0 gap-1 text-sm" aria-hidden="true">
            {state?.bookmarked && <span title="bookmarked">★</span>}
            {state?.studiedAt && <span title="studied" className="text-emerald-600">✓</span>}
          </span>
        </span>
        {KIND[entity.kind] && <Localized value={KIND[entity.kind]} className={`${chip} mt-1 w-fit bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300`} />}
        <Localized value={entity.summary} as="p" className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300" />
      </Link>
    </article>
  );
}

export default function IndiaSectionPage() {
  const { section: slug } = useParams();
  const sectionId = idFromSlug(slug);
  const source = useDataSource();
  const res = useResource(`india:section:${sectionId}`, () => source.getIndiaSection(sectionId));
  const { progress } = useIndiaProgress();
  const { lang } = useLanguagePreference();
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState('all');
  const data = res.data;

  const kinds = useMemo(() => [...new Set((data?.entities || []).map((e) => e.kind))], [data]);
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (data?.entities || []).filter((e) => (kind === 'all' || e.kind === kind)
      && (!q || [e.name.bn, e.name.en].some((n) => n?.toLowerCase().includes(q))));
  }, [data, query, kind]);

  const section = data?.section;
  const studied = section ? studiedIn(progress, section.id) : 0;

  return (
    <PageShell className="max-w-6xl pb-16 pt-6 sm:pt-8">
      <Breadcrumb current={section?.title} />
      {res.status === 'loading' && <div className="mt-6"><CardGridSkeleton count={6} /></div>}
      {res.status === 'error' && <div className="mt-6"><LoadError error={res.error} onRetry={res.retry} /></div>}
      {section && (
        <>
          <header className="mt-4 flex flex-wrap items-end justify-between gap-4">
            <div className="flex items-start gap-4">
              <span aria-hidden="true" className="grid size-16 shrink-0 place-items-center rounded-3xl bg-gradient-to-br from-orange-50 via-white to-emerald-50 text-4xl ring-1 ring-slate-200 dark:from-slate-800 dark:via-slate-900 dark:to-slate-800 dark:ring-slate-700">{section.emoji}</span>
              <div>
                <Localized value={section.title} as="h1" className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white" />
                <Localized value={section.blurb} as="p" className="mt-1 max-w-2xl text-slate-600 dark:text-slate-300" />
              </div>
            </div>
            {section.entityCount > 0 && (
              <div className="w-full max-w-xs">
                <ProgressBar percent={Math.round((studied / section.entityCount) * 100)} label={IN.studied(studied, section.entityCount).en} />
                <Localized value={IN.studied(studied, section.entityCount)} className="mt-1 block text-xs font-semibold text-slate-500 dark:text-slate-400" />
              </div>
            )}
          </header>

          {section.entityCount === 0 ? <EmptySection section={section} /> : (
            <>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <label className="flex min-w-60 flex-1 items-center gap-2 rounded-xl bg-white px-3 ring-1 ring-slate-200 focus-within:ring-2 focus-within:ring-indigo-500 sm:max-w-sm dark:bg-slate-900 dark:ring-slate-700">
                  <span aria-hidden="true">🔍</span>
                  <span className="sr-only">{IN.search[lang] ?? IN.search.en}</span>
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={IN.searchPlaceholder[lang] ?? IN.searchPlaceholder.en}
                    className="min-h-11 w-full bg-transparent text-sm outline-none"
                  />
                </label>
                {kinds.length > 1 && (
                  <div role="group" aria-label="Filter" className="flex flex-wrap gap-2">
                    {['all', ...kinds].map((k) => (
                      <button
                        key={k}
                        type="button"
                        aria-pressed={kind === k}
                        onClick={() => setKind(k)}
                        className={`min-h-10 rounded-full px-3 text-sm font-bold ring-1 ${kind === k ? 'bg-indigo-600 text-white ring-indigo-600' : 'bg-white text-slate-700 ring-slate-200 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-200 dark:ring-slate-700'}`}
                      >
                        <Localized value={k === 'all' ? IN.all : KIND[k] ?? { en: k }} />
                      </button>
                    ))}
                  </div>
                )}
              </div>
              {shown.length === 0 ? (
                <Localized value={IN.noMatch} as="p" className="mt-6 text-slate-600 dark:text-slate-300" />
              ) : (
                <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {shown.map((e) => <EntityCard key={e.id} section={section.id} entity={e} state={progress.entities[progressKey(section.id, e.id)]} />)}
                </div>
              )}
            </>
          )}
        </>
      )}
    </PageShell>
  );
}
