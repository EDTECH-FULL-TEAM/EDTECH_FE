import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import PageShell from '../../components/navigation/PageShell';
import { Localized } from '../../components/topic-hub/Localized';
import { CardGridSkeleton, LoadError } from '../funnel/FunnelLayout';
import { useDataSource } from '../../app/DataSourceContext';
import { useResource } from '../../hooks/useResource';
import useIndiaProgress from '../../hooks/useIndiaProgress';
import HubAccordion from '../../components/india/HubAccordion';
import LevelSwitch from '../../components/india/LevelSwitch';
import SourceList from '../../components/india/SourceList';
import HubPhoto from '../../components/india/HubPhoto';
import HubVisual from '../../components/india/visuals/HubVisual';
import VisualFlashcards from '../../components/india/VisualFlashcards';
import AskedInExam from '../../components/india/AskedInExam';
import { Tricolour } from '../../components/india/SectionTile';
import { CARD_FOR_BOOK, IN, KIND, idFromSlug, indiaPaths, progressKey } from '../../lib/indiaCopy';
import { bookChapterPath } from '../../lib/bookCopy';
import { toSlug } from '../../lib/routes';
import { Breadcrumb, btnPrimary, btnSecondary, card, chip } from './shared';

const LEVEL_KEY = 'edtech:india-level';
function readLevel() {
  const n = Number(typeof localStorage !== 'undefined' && localStorage.getItem(LEVEL_KEY));
  return [1, 2, 3].includes(n) ? n : 2;
}

function ExamCorner({ exam }) {
  if (!exam || (!exam.traps.length && !exam.memory && !exam.quick.length)) return null;
  return (
    <section aria-labelledby="india-exam" className="mt-6 rounded-2xl bg-amber-50 p-5 ring-1 ring-amber-200 dark:bg-amber-500/10 dark:ring-amber-500/30">
      <h2 id="india-exam" className="text-lg font-bold text-amber-950 dark:text-amber-100">🎯 <Localized value={IN.examTitle} /></h2>
      <div className="mt-3 grid gap-4 md:grid-cols-3">
        {exam.traps.length > 0 && (
          <div>
            <Localized value={IN.traps} as="h3" className="text-sm font-bold uppercase tracking-wide text-rose-700 dark:text-rose-300" />
            <ul className="mt-1.5 list-disc space-y-1 pl-5 text-sm text-slate-800 dark:text-slate-200">
              {exam.traps.map((t, i) => <li key={i}><Localized value={t} /></li>)}
            </ul>
          </div>
        )}
        {exam.memory && (
          <div>
            <Localized value={IN.memory} as="h3" className="text-sm font-bold uppercase tracking-wide text-indigo-700 dark:text-indigo-300" />
            <Localized value={exam.memory} as="p" className="mt-1.5 text-sm text-slate-800 dark:text-slate-200" />
          </div>
        )}
        {exam.quick.length > 0 && (
          <div>
            <Localized value={IN.quick} as="h3" className="text-sm font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-300" />
            <ul className="mt-1.5 list-disc space-y-1 pl-5 text-sm text-slate-800 dark:text-slate-200">
              {exam.quick.map((t, i) => <li key={i}><Localized value={t} /></li>)}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}

/**
 * The first things to learn on a page: up to six facts (basic ones first, then exam-level), as cards above the
 * full list. Each fact appears again, with its sources, in the boxes below.
 */
function KeyFacts({ groups }) {
  const all = groups.flatMap((g) => g.items);
  const picked = [...all.filter((it) => it.level === 1), ...all.filter((it) => it.level === 2)].slice(0, 6);
  if (picked.length < 3) return null;
  return (
    <section aria-labelledby="india-keyfacts" className="mt-6 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
      <h2 id="india-keyfacts" className="text-lg font-bold text-slate-900 dark:text-white">
        <span aria-hidden="true">⚡ </span><Localized value={IN.keyFactsTitle} />
      </h2>
      <Localized value={IN.keyFactsSub} as="p" className="mt-0.5 text-sm text-slate-500 dark:text-slate-400" />
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {picked.map((it) => (
          <li key={it.id} className="rounded-xl bg-gradient-to-br from-indigo-50 to-white p-3 ring-1 ring-indigo-100 dark:from-indigo-500/10 dark:to-slate-900 dark:ring-indigo-500/20">
            <Localized value={it.label} as="p" className="text-xs font-bold uppercase tracking-wide text-indigo-700 dark:text-indigo-300" />
            <p className="mt-1 font-semibold leading-snug text-slate-900 dark:text-white">
              <Localized value={it.value} markdown inline highlight={[]} />
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * The page's opening map and photos, before the facts: the map beside the first two photos on wide screens, the
 * rest of the photos below.
 */
function Glance({ entity, sourceNumbersFor }) {
  const images = entity.images || [];
  if (!entity.map && !images.length) return null;
  const side = entity.map ? images.slice(0, 2) : [];
  const below = entity.map ? images.slice(2) : images;
  return (
    <section aria-labelledby="india-glance" className="mt-6">
      <h2 id="india-glance" className="mb-3 text-lg font-bold text-slate-900 dark:text-white">
        <span aria-hidden="true">🗺️ </span>
        <Localized value={IN.glanceTitle} />
      </h2>
      <div className={entity.map && side.length ? 'grid gap-4 md:grid-cols-5' : ''}>
        {entity.map && (
          <div className={side.length ? 'md:col-span-3' : ''}>
            <HubVisual visual={entity.map} sourceNumbers={sourceNumbersFor(entity.map)} />
          </div>
        )}
        {side.length > 0 && (
          <div className="grid content-start gap-4 sm:grid-cols-2 md:col-span-2 md:grid-cols-1">
            {side.map((img) => <HubPhoto key={img.src} image={img} />)}
          </div>
        )}
      </div>
      {below.length > 0 && (
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {below.map((img) => <HubPhoto key={img.src} image={img} />)}
        </div>
      )}
    </section>
  );
}

export default function IndiaEntityPage() {
  const params = useParams();
  const sectionId = idFromSlug(params.section);
  const id = idFromSlug(params.id);
  const source = useDataSource();
  const res = useResource(`india:entity:${sectionId}:${id}`, () => source.getIndiaEntity(sectionId, id));
  const { progress, mark, markFlashcard } = useIndiaProgress();
  const [level, setLevelState] = useState(readLevel);
  // Print / save as PDF: every box opens for the printout, then the page returns to how it was.
  const [printing, setPrinting] = useState(false);
  useEffect(() => {
    if (!printing) return undefined;
    const done = () => setPrinting(false);
    window.addEventListener('afterprint', done);
    const timer = setTimeout(() => {
      window.print();
      done();
    }, 50);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('afterprint', done);
    };
  }, [printing]);
  const setLevel = useCallback((l) => {
    setLevelState(l);
    try {
      localStorage.setItem(LEVEL_KEY, String(l));
    } catch {
      /* not kept */
    }
  }, []);

  const data = res.data;
  const e = data?.entity;
  // Record "viewed" once per page, for "Continue learning".
  const viewed = useRef(null);
  useEffect(() => {
    const key = e && progressKey(sectionId, e.id);
    if (key && viewed.current !== key) {
      viewed.current = key;
      mark(sectionId, e.id, { viewed: true });
    }
  }, [e, sectionId, mark]);

  const numberOf = useMemo(() => new Map((e?.sources || []).map((s, i) => [s.id, i + 1])), [e]);
  const sourceOfClaim = useMemo(() => new Map((e?.claims || []).map((c) => [c.id, c.source])), [e]);
  const sourceNumbersFor = useCallback((item) => {
    const ids = [...new Set(item.claims.map((c) => sourceOfClaim.get(c)).filter(Boolean))];
    return ids.map((sid) => ({ id: sid, n: numberOf.get(sid) })).sort((a, b) => a.n - b.n);
  }, [numberOf, sourceOfClaim]);

  const state = e ? progress.entities[progressKey(sectionId, e.id)] : null;

  return (
    <PageShell className="max-w-4xl pb-16 pt-6 sm:pt-8">
      <Breadcrumb trail={data ? [{ to: indiaPaths.section(data.section.id), label: data.section.title }] : []} current={e?.name} />
      {res.status === 'loading' && <div className="mt-6"><CardGridSkeleton count={3} /></div>}
      {res.status === 'error' && <div className="mt-6"><LoadError error={res.error} onRetry={res.retry} /></div>}
      {e && (
        <>
          <header className={`${card} relative mt-4 overflow-hidden bg-gradient-to-br from-orange-50/80 via-white to-emerald-50/80 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800`}>
            <Tricolour className="absolute inset-x-0 top-0" />
            <span aria-hidden="true" className="absolute -right-4 -top-2 text-8xl opacity-15">{data.section.emoji}</span>
            <div className="flex flex-wrap items-center gap-2">
              {KIND[e.kind] && <Localized value={KIND[e.kind]} className={`${chip} bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300`} />}
            </div>
            <Localized value={e.name} as="h1" className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white" />
            <Localized value={e.summary} as="p" className="mt-2 max-w-2xl text-lg leading-relaxed text-slate-600 dark:text-slate-300" />
            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                aria-pressed={Boolean(state?.studiedAt)}
                onClick={() => mark(sectionId, e.id, { studied: !state?.studiedAt })}
                className={state?.studiedAt ? 'inline-flex min-h-11 items-center gap-2 rounded-xl bg-emerald-600 px-4 text-sm font-bold text-white hover:bg-emerald-500' : btnPrimary}
              >
                <Localized value={state?.studiedAt ? IN.studiedDone : IN.markStudied} />
              </button>
              <button type="button" onClick={() => setPrinting(true)} className={`${btnSecondary} print:hidden`}>
                <span aria-hidden="true">🖨️</span>
                <Localized value={IN.printPage} />
              </button>
              <button type="button" aria-pressed={Boolean(state?.bookmarked)} onClick={() => mark(sectionId, e.id, { bookmarked: !state?.bookmarked })} className={btnSecondary}>
                <span aria-hidden="true">{state?.bookmarked ? '★' : '☆'}</span>
                <Localized value={state?.bookmarked ? IN.bookmarked : IN.bookmark} />
              </button>
            </div>
          </header>

          <span id="india-print-scope" hidden />
          <KeyFacts groups={e.groups} />
          <Glance entity={e} sourceNumbersFor={sourceNumbersFor} />
          <VisualFlashcards
            cards={e.flashcards}
            map={e.map}
            progressCounts={progress.counts}
            onRate={(rating, cardId) => markFlashcard(sectionId, e.id, cardId, rating)}
          />

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <span className="flex items-center gap-3">
              <Localized value={IN.levelLabel} className="text-sm font-semibold text-slate-600 dark:text-slate-300" />
              <LevelSwitch level={level} onChange={setLevel} />
            </span>
            <Localized value={IN.levels[level - 1].hint} className="text-sm text-slate-500 dark:text-slate-400" />
          </div>

          <div className="mt-4">
            <HubAccordion groups={e.groups} level={level} sourceNumbersFor={sourceNumbersFor} storeKey={progressKey(sectionId, e.id)} allOpen={printing} />
          </div>

          <ExamCorner exam={e.exam} />
          <AskedInExam questions={e.asked} />

          {(data.links.book.length > 0 || data.links.facts.length > 0 || e.practice) && (
            <section aria-labelledby="india-links" className="mt-6">
              <h2 id="india-links" className="text-lg font-bold text-slate-900 dark:text-white"><Localized value={IN.linksTitle} /></h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {data.links.book.map((b) => CARD_FOR_BOOK[b.book] && (
                  <Link key={`${b.book}-${b.chapter}-${b.section}`} to={bookChapterPath(CARD_FOR_BOOK[b.book], b.chapter, b.section)} title={b.title} className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-white px-3 text-sm font-semibold text-indigo-700 ring-1 ring-slate-200 hover:bg-indigo-50 dark:bg-slate-900 dark:text-indigo-300 dark:ring-slate-700">
                    📖 {b.sectionTitle || b.title}
                  </Link>
                ))}
                {data.links.facts.map((f) => (
                  <Link key={f.code} to={`/learn/gk/topic/${f.code}`} className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-white px-3 text-sm font-semibold text-indigo-700 ring-1 ring-slate-200 hover:bg-indigo-50 dark:bg-slate-900 dark:text-indigo-300 dark:ring-slate-700">
                    📚 <Localized value={f.title} />
                  </Link>
                ))}
                {e.practice && (
                  <Link to={`/learn/gk/${toSlug(e.practice.topic)}`} className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-indigo-600 px-3 text-sm font-bold text-white hover:bg-indigo-500">
                    ✍️ <Localized value={IN.practise} />
                  </Link>
                )}
              </div>
            </section>
          )}

          <SourceList sources={e.sources} claims={e.claims} />

          {(data.neighbours.prev || data.neighbours.next) && (
            <nav aria-label="Previous and next" className="mt-8 flex justify-between gap-3">
              {data.neighbours.prev ? (
                <Link to={indiaPaths.entity(sectionId, data.neighbours.prev.id)} className={btnSecondary}>← <Localized value={data.neighbours.prev.name} /></Link>
              ) : <span />}
              {data.neighbours.next && (
                <Link to={indiaPaths.entity(sectionId, data.neighbours.next.id)} className={btnSecondary}><Localized value={data.neighbours.next.name} /> →</Link>
              )}
            </nav>
          )}
        </>
      )}
    </PageShell>
  );
}
