import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useDataSource } from '../../app/DataSourceContext';
import { useOptionalAuth } from '../../app/AuthContext';
import { DRILL, GK } from '../../lib/gkCopy';
import { toSlug } from '../../lib/routes';
import PageShell from '../../components/navigation/PageShell';
import GkMockDialog from '../../components/gk/GkMockDialog';
import { Localized } from '../../components/topic-hub/Localized';
import { ArrowRightIcon } from '../../components/topic-hub/icons';
import { CardGridSkeleton, LoadError } from '../funnel/FunnelLayout';
import { ChapterSearch, SubjectTabs } from './SubjectPage';
import { LEARN } from '../../lib/learnCopy';
import { BookEntryCard } from './BookHomePage';
import SubjectGuide from '../../components/learn/SubjectGuide';
import CustomTestLauncher from '../../components/custom-test/CustomTestLauncher';
import GkDrills from '../../components/gk/GkDrills';
import IndiaTeaser from '../../components/india/IndiaTeaser';
import PriorityBadge, { PriorityLegend } from '../../components/priority/PriorityBadge';
import StageChip from '../../components/mastery/StageChip';

export const gkCardPath = (code) => `/learn/gk/${toSlug(code)}`;
export const GK_REVISION_PATH = '/learn/gk/revision';
/** Inner tabs of the GK page (?view=…); chapters is the default and has no parameter. */
const VIEWS = ['chapters', 'drills', 'india'];

const pct = (part, whole) => (whole ? Math.round((part / whole) * 100) : 0);

/** "x of y answered correctly" with a bar; tried/accuracy below. Only for a signed-in student. */
export function CompletionBar({ progress, total, signedIn, compact = false }) {
  if (!signedIn) return null;
  if (!progress?.questionsAttempted) return <Localized value={GK.notStarted} as="p" className="text-xs font-medium text-slate-500 dark:text-slate-400" />;
  const done = pct(progress.completedCorrectly, total);
  return (
    <div>
      <Localized value={GK.completed(progress.completedCorrectly, total)} as="p" className="text-xs font-semibold text-slate-700 dark:text-slate-200" />
      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800" role="progressbar" aria-label={GK.yourProgress.en} aria-valuenow={done} aria-valuemin={0} aria-valuemax={100}>
        <div className="h-full rounded-full bg-emerald-500" style={{ width: `${Math.max(done, 2)}%` }} />
      </div>
      {!compact && <Localized value={GK.progressLine(progress.questionsAttempted, progress.accuracy)} as="p" className="mt-1 text-xs text-slate-500 dark:text-slate-400" />}
    </div>
  );
}

function GkCard({ card, signedIn, stage }) {
  return (
    <Link
      to={gkCardPath(card.code)}
      className="group flex h-full flex-col rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 motion-reduce:transition-none dark:bg-slate-900 dark:ring-slate-800"
    >
      <div className="flex items-start gap-3">
        <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-2xl bg-indigo-50 text-2xl dark:bg-indigo-500/10">{card.emoji}</span>
        <div className="min-w-0">
          <Localized value={card.title} as="h3" className="text-lg font-extrabold leading-snug text-slate-900 dark:text-white" />
          <span className="mt-1.5 flex flex-wrap items-center gap-1.5">
            <PriorityBadge subject="gs" topics={card.topics} />
            {signedIn && <StageChip stage={stage} />}
          </span>
          <Localized value={card.description} as="p" className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300" />
        </div>
      </div>
      <dl className="mt-4 flex flex-wrap gap-2 text-xs font-semibold">
        <div className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
          <dt className="sr-only">Questions</dt>
          <dd><Localized value={GK.questions(card.questionCount)} /></dd>
        </div>
        <div className="rounded-full bg-indigo-50 px-2.5 py-1 text-indigo-800 dark:bg-indigo-500/10 dark:text-indigo-200">
          <dt className="sr-only">Facts</dt>
          <dd><Localized value={GK.facts(card.factCount)} /></dd>
        </div>
      </dl>
      {card.questionCount > 0 && (
        <Localized value={GK.sourceVerifiedQuestions(card.sourceVerifiedQuestionCount, card.questionCount)} as="p" className="mt-2 text-xs text-slate-500 dark:text-slate-400" />
      )}
      {card.crossListedFactCount > 0 && <Localized value={GK.alsoTagged(card.crossListedFactCount)} as="p" className="mt-1 text-xs text-slate-500 dark:text-slate-400" />}
      <div className="mt-auto space-y-3 pt-4">
        <CompletionBar progress={card.progress} total={card.questionCount} signedIn={signedIn} />
        <span className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 text-sm font-bold text-white group-hover:bg-indigo-500">
          <Localized value={GK.open} />
          <ArrowRightIcon className="transition-transform group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  );
}

function Section({ section, cards, signedIn, onMock, stages }) {
  return (
    <section aria-labelledby={`gk-section-${section.code}`} className="mt-10">
      <div className="flex flex-col gap-4 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:flex-row sm:items-end sm:justify-between dark:bg-slate-900 dark:ring-slate-800">
        <div className="min-w-0">
          <h2 id={`gk-section-${section.code}`} className="text-2xl font-extrabold text-slate-900 dark:text-white"><Localized value={section.title} /></h2>
          <Localized value={section.description} as="p" className="mt-1 text-sm text-slate-600 dark:text-slate-300" />
          <Localized value={GK.sectionTotal(section.questionCount, section.factCount)} as="p" className="mt-2 text-sm font-bold text-indigo-700 dark:text-indigo-300" />
          <div className="mt-2 max-w-md">
            <CompletionBar progress={section.progress} total={section.questionCount} signedIn={signedIn} />
          </div>
        </div>
        {section.questionCount > 0 && (
          <button
            type="button"
            onClick={() => onMock(section)}
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 text-sm font-bold text-white hover:bg-emerald-500"
          >
            <span aria-hidden="true">⏱️</span>
            <Localized value={GK.mockAll} />
          </button>
        )}
      </div>
      <ul className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => (
          <li key={c.code}>
            <GkCard card={c} signedIn={signedIn} stage={stages?.get(c.code) ?? stages?.get(c.topics?.[0])} />
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * /learn/gk: the GK dashboard. Indian GK is a section over the India cards (history,
 * geography, polity, economy, science, culture, national symbols, static GK...);
 * West Bengal GK stays its own section. Counts are real; progress is the student's own.
 */
export default function GkDashboardPage() {
  const source = useDataSource();
  const auth = useOptionalAuth();
  const userKey = auth?.user?.id ?? 'guest';
  // Not cached for the session: progress changes after every quiz.
  const [state, setState] = useState({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const [mock, setMock] = useState(null);
  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  useEffect(() => {
    let alive = true;
    setState((s) => (s.status === 'ready' ? s : { status: 'loading' }));
    source.getGkCards().then(
      (data) => alive && setState({ status: 'ready', data }),
      (error) => alive && setState({ status: 'error', error }),
    );
    return () => {
      alive = false;
    };
  }, [source, userKey, attempt]);
  const { status, data, error } = state;
  // F9/F10: each card's unified mastery stage (same definition as every other screen).
  const [stages, setStages] = useState(null);
  useEffect(() => {
    if (!auth?.user || !source.getMastery) return undefined;
    let alive = true;
    source.getMastery('gs').then(
      (d) => alive && setStages(new Map(d.chapters.map((c) => [c.topic, c.stage]))),
      () => {},
    );
    return () => {
      alive = false;
    };
  }, [source, auth?.user, attempt]);
  // Which tab: chapters (default), drills or the India Knowledge Hub; kept in the URL so back links return here.
  const [params, setParams] = useSearchParams();
  const view = VIEWS.includes(params.get('view')) ? params.get('view') : 'chapters';
  const setView = (v) => setParams(v === 'chapters' ? {} : { view: v }, { replace: true });
  // The chapter search beside the subject tabs, as on the other Learn subjects: typing shows the Chapters tab.
  const [query, setQuery] = useState('');
  const search = (q) => {
    setQuery(q);
    if (q.trim() && view !== 'chapters') setView('chapters');
  };
  const q = query.trim().toLowerCase();
  const matches = (c) => !q || `${c.title.en} ${c.title.bn ?? ''} ${c.description?.en ?? ''} ${c.description?.bn ?? ''} ${c.topics.join(' ')}`.toLowerCase().includes(q);
  const topicNames = useMemo(
    () => (data ? Object.fromEntries(data.cards.flatMap((c) => c.topics.map((t) => [t, c.title]))) : {}),
    [data],
  );

  return (
    <PageShell className="max-w-6xl pb-16 pt-6 sm:pt-8">
      <section className="relative isolate overflow-hidden rounded-3xl bg-linear-to-br from-emerald-600 via-teal-600 to-sky-600 px-5 py-5 text-white shadow-xl shadow-emerald-500/20 sm:px-7 sm:py-6">
        {/* soft light and a faint dot grid behind the content */}
        <span aria-hidden="true" className="absolute -right-16 -top-20 -z-10 size-72 rounded-full bg-white/10 blur-2xl" />
        <span aria-hidden="true" className="absolute -bottom-24 left-1/3 -z-10 size-64 rounded-full bg-sky-300/20 blur-3xl" />
        <span aria-hidden="true" className="absolute inset-0 -z-10 opacity-[0.12] [background-image:radial-gradient(white_1px,transparent_1px)] [background-size:18px_18px]" />
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,25rem)] lg:items-center lg:gap-8">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase tracking-wide ring-1 ring-white/25">
              <span aria-hidden="true">🌏</span> WBPSC · WBCS · SSC
            </span>
            <Localized value={GK.pageTitle} as="h1" className="mt-2 text-2xl font-extrabold tracking-tight sm:text-4xl" />
            <Localized value={GK.heroSub} as="p" className="mt-2 hidden sm:block max-w-xl text-sm leading-relaxed text-emerald-50" />
            {status === 'ready' && !data.signedIn && <Localized value={GK.signInForProgress} as="p" className="mt-1.5 text-xs font-semibold text-white/90" />}
            {/* Quick jumps to the three parts of the page. */}
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {[['chapters', '📚', DRILL.tabChapters], ['drills', '⚡', DRILL.tabDrills], ['india', '🧭', DRILL.tabIndia]].map(([id, icon, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setView(id);
                    document.getElementById('gk-tabs')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-white/15 px-3 text-xs font-semibold sm:text-sm ring-1 ring-white/30 transition hover:bg-white/25 motion-reduce:transition-none"
                >
                  <span aria-hidden="true">{icon}</span>
                  <Localized value={label} />
                </button>
              ))}
            </div>
            <Link to={GK_REVISION_PATH} className="group mt-3 inline-flex min-h-11 items-center gap-2.5 rounded-2xl bg-white py-1.5 pl-1.5 pr-4 text-sm font-bold text-teal-900 shadow-lg shadow-teal-900/20 transition hover:-translate-y-0.5 motion-reduce:transition-none">
              <span aria-hidden="true" className="grid size-8 place-items-center rounded-xl bg-linear-to-br from-emerald-400 to-teal-600 text-base text-white">🔁</span>
              <span>
                <Localized value={GK.revisionCentre} />
                <Localized value={GK.revisionHint} as="span" className="block text-xs font-medium text-slate-500" />
              </span>
              <span aria-hidden="true" className="ml-1 text-teal-600 transition group-hover:translate-x-0.5 motion-reduce:transition-none">→</span>
            </Link>
          </div>
          <SubjectGuide subject="gs" subjectTitle={{ en: 'GK', bn: 'সাধারণ জ্ঞান' }} variant="hero" />
        </div>
      </section>

      <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <SubjectTabs subject="gs" />
        <ChapterSearch value={query} onChange={search} />
      </div>
      <CustomTestLauncher subject="gs" className="mt-6" />

      <div id="gk-tabs" role="tablist" aria-label={DRILL.tabsLabel.en} className="mt-8 scroll-mt-24 flex gap-2 border-b border-slate-200 dark:border-slate-800">
        {[['chapters', '📚', DRILL.tabChapters], ['drills', '⚡', DRILL.tabDrills], ['india', '🧭', DRILL.tabIndia]].map(([id, icon, label]) => {
          const on = view === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              id={`gk-tab-${id}`}
              aria-selected={on}
              aria-controls={`gk-panel-${id}`}
              onClick={() => setView(id)}
              className={`-mb-px inline-flex min-h-11 items-center gap-2 rounded-t-xl border-b-2 px-4 text-sm font-bold transition ${on ? 'border-indigo-600 bg-indigo-50 text-indigo-800 dark:border-indigo-400 dark:bg-indigo-500/10 dark:text-indigo-200' : 'border-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'}`}
            >
              <span aria-hidden="true">{icon}</span>
              <Localized value={label} />
            </button>
          );
        })}
      </div>

      {view === 'india' && (
        <div role="tabpanel" id="gk-panel-india" aria-labelledby="gk-tab-india">
          <IndiaTeaser className="mt-6" />
        </div>
      )}
      {view === 'drills' && (
        <div role="tabpanel" id="gk-panel-drills" aria-labelledby="gk-tab-drills">
          <GkDrills className="mt-6" />
        </div>
      )}
      {view === 'chapters' && (
      <div role="tabpanel" id="gk-panel-chapters" aria-labelledby="gk-tab-chapters">
      <BookEntryCard card="indian_history" onlyIfStarted className="mt-6 block max-w-4xl" />
      <PriorityLegend className="mt-4 max-w-4xl" />

      {status === 'loading' && <div className="mt-6"><CardGridSkeleton count={6} height="h-64" /></div>}
      {status === 'error' && <div className="mt-6"><LoadError error={error} onRetry={retry} /></div>}
      {status === 'ready' && q && !data.cards.some(matches) && (
        <Localized value={LEARN.noMatch} as="p" className="mt-6 rounded-2xl bg-white p-8 text-center text-slate-500 ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800" />
      )}
      {status === 'ready' && data.sections.filter((s) => !q || data.cards.some((c) => c.section === s.code && matches(c))).map((s) => (
        <Section
          key={s.code}
          section={s}
          cards={data.cards.filter((c) => c.section === s.code && matches(c))}
          signedIn={data.signedIn}
          onMock={setMock}
          stages={stages}
        />
      ))}
      </div>
      )}

      {mock && (
        <GkMockDialog open onClose={() => setMock(null)} topics={mock.topics} name={mock.title} topicNames={topicNames} />
      )}
    </PageShell>
  );
}
