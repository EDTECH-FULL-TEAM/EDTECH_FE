import { useState } from 'react';
import { Link, Navigate, useLocation, useParams } from 'react-router-dom';
import { useOptionalAuth } from '../app/AuthContext';
import { useDataSource } from '../app/DataSourceContext';
import { useResource } from '../hooks/useResource';
import { RM, ROADMAP_OF_CATEGORY, hasRoadmap, roadmapPath } from '../lib/roadmapCopy';
import { MASTERY } from '../lib/motivationCopy';
import { chapterLink } from '../lib/studyPlan';
import { paths } from '../lib/routes';
import { subjectLook } from '../lib/examHomeCopy';
import { loginPath } from '../components/auth/AccountButton';
import PageShell from '../components/navigation/PageShell';
import { Localized } from '../components/topic-hub/Localized';
import { ArrowRightIcon } from '../components/topic-hub/icons';
import { CardGridSkeleton, LoadError } from './funnel/FunnelLayout';

const card = 'rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-6 dark:bg-slate-900 dark:ring-slate-800';
const small = 'text-sm text-slate-600 dark:text-slate-300';
const btn = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold';
const h2 = 'text-xl font-extrabold tracking-tight text-slate-900 dark:text-white';
const STAGE_TONE = {
  not_started: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
  learning: 'bg-sky-100 text-sky-900 dark:bg-sky-500/20 dark:text-sky-100',
  practising: 'bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-100',
  developing: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-500/20 dark:text-emerald-100',
  strong: 'bg-emerald-200 text-emerald-950 dark:bg-emerald-500/30 dark:text-emerald-50',
  mastered: 'bg-violet-200 text-violet-950 dark:bg-violet-500/30 dark:text-violet-50',
};

const practicePath = (category, c) => paths.topic(category, c.subject, c.topic);
// Progress changes while the student practises, so every visit loads it afresh.
let visits = 0;

/** Where a chapter opens: its lesson or GK page, else its practice page (with its concept sheet). */
const openPath = (category, c) => (c.hasLesson ? chapterLink(c.subject, c.topic) : practicePath(category, c));

function Bar({ value, max, tone = 'bg-indigo-500' }) {
  return (
    <span className="block h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800" aria-hidden="true">
      <span className={`block h-full rounded-full ${tone}`} style={{ width: `${max ? Math.max(0, Math.min(100, (value / max) * 100)) : 0}%` }} />
    </span>
  );
}

function NextCard({ title, chapter, category, main }) {
  return (
    <section className={`rounded-3xl bg-gradient-to-br p-5 text-white shadow-lg sm:p-6 ${main ? 'from-indigo-600 via-violet-600 to-fuchsia-600' : 'from-sky-700 to-teal-700'}`}>
      <Localized value={title} as="h2" className="text-sm font-bold text-white/90" />
      <Localized value={chapter.name} as="p" className="mt-1 text-2xl font-extrabold tracking-tight" />
      <p className="mt-1 text-sm text-white/90"><Localized value={chapter.subjectName} /> · <Localized value={RM.questions(chapter.questionCount)} /></p>
      <div className="mt-4 flex flex-wrap gap-2">
        {chapter.hasLesson && <Link to={openPath(category, chapter)} className={`${btn} bg-white text-indigo-800`}><Localized value={RM.read} /> <ArrowRightIcon /></Link>}
        <Link to={practicePath(category, chapter)} className={`${btn} ${chapter.hasLesson ? 'bg-black/20 text-white ring-1 ring-white/40' : 'bg-white text-indigo-800'}`}><Localized value={RM.practise} /></Link>
      </div>
    </section>
  );
}

function ChapterRow({ chapter, category, signedIn, isNext }) {
  return (
    <li>
      <Link to={openPath(category, chapter)} className={`flex min-h-12 items-center gap-3 rounded-xl px-3 py-2 hover:bg-slate-50 dark:hover:bg-slate-800/60 ${isNext ? 'bg-indigo-50 ring-1 ring-indigo-300 dark:bg-indigo-500/10 dark:ring-indigo-500/40' : ''}`}>
        <span aria-hidden="true" className={`grid size-6 shrink-0 place-items-center rounded-full text-xs font-bold ${chapter.ready ? 'bg-emerald-600 text-white' : 'ring-2 ring-slate-300 dark:ring-slate-600'}`}>{chapter.ready ? '✓' : ''}</span>
        <span className="min-w-0 flex-1">
          <Localized value={chapter.name} className="block font-semibold text-slate-900 dark:text-white" />
          <span className={`mt-0.5 inline-block rounded-full px-2 text-xs font-semibold ${subjectLook(chapter.subject).chip}`}><Localized value={chapter.subjectName} /></span>
        </span>
        {signedIn && <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${STAGE_TONE[chapter.stage]}`}><Localized value={MASTERY.stage[chapter.stage]} /></span>}
      </Link>
    </li>
  );
}

function Phase({ phase, label, category, signedIn, current, nextKey }) {
  const total = phase.chapters.length;
  const done = phase.ready === total;
  return (
    <li>
      <details open={current} className={`${card} group p-0! sm:p-0! ${current ? 'ring-2! ring-indigo-400!' : ''}`}>
        <summary className="cursor-pointer list-none rounded-3xl p-5 focus-visible:outline-2 focus-visible:outline-indigo-500 sm:p-6 [&::-webkit-details-marker]:hidden">
          <span className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-indigo-600 px-3 py-1 text-xs font-bold text-white"><Localized value={label} /></span>
            {current && signedIn && <span className="rounded-full bg-amber-200 px-3 py-1 text-xs font-bold text-amber-950"><Localized value={RM.here} /></span>}
            {done && <span className="rounded-full bg-emerald-200 px-3 py-1 text-xs font-bold text-emerald-950">✓ <Localized value={RM.done} /></span>}
            <span aria-hidden="true" className="ml-auto text-slate-400 transition-transform group-open:rotate-180 motion-reduce:transition-none">▾</span>
          </span>
          <Localized value={phase.name} as="h3" className="mt-2 block text-lg font-bold text-slate-900 dark:text-white" />
          <Localized value={phase.note} as="p" className={`mt-1 block ${small}`} />
          <span className="mt-3 block"><Bar value={phase.ready} max={total} tone="bg-emerald-500" /></span>
          <Localized value={signedIn ? RM.ready(phase.ready, total) : RM.chapters(total)} as="span" className="mt-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300" />
        </summary>
        <ol className="grid gap-1 px-3 pb-4 sm:grid-cols-2 sm:px-4">
          {phase.chapters.map((c) => <ChapterRow key={c.key} chapter={c} category={category} signedIn={signedIn} isNext={c.key === nextKey} />)}
        </ol>
      </details>
    </li>
  );
}

function Readiness({ readiness, category }) {
  return (
    <div className="mt-5">
      <Localized value={RM.readiness} as="h4" className="font-bold text-slate-900 dark:text-white" />
      <p className={small}>
        <Localized value={RM.readinessFrom(readiness.papers)} />: <Localized value={RM.outOf(readiness.average.score, readiness.average.maxScore)} className="font-bold tabular-nums text-slate-900 dark:text-white" />
      </p>
      <ul className="mt-3 space-y-3">
        {readiness.sections.map((s) => {
          const met = s.minimum == null || s.reached === readiness.papers;
          return (
            <li key={s.subject}>
              <span className="flex items-baseline justify-between gap-3 text-sm">
                <Localized value={s.name} className="font-semibold text-slate-800 dark:text-slate-100" />
                <Localized value={RM.outOf(s.average, s.maxMarks)} className="shrink-0 font-bold tabular-nums text-slate-900 dark:text-white" />
              </span>
              <span className="mt-1 block"><Bar value={s.average} max={s.maxMarks} tone={met ? 'bg-indigo-500' : 'bg-rose-500'} /></span>
              {s.minimum != null && (
                <span className={`mt-1 block text-xs font-bold ${met ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'}`}>
                  {met ? '✓' : '✗'} <Localized value={RM.minimum} /> <Localized value={RM.reached(s.minimum, s.reached, readiness.papers)} />
                </span>
              )}
            </li>
          );
        })}
      </ul>
      {readiness.weak.length > 0 && (
        <>
          <Localized value={RM.weakUnits} as="h4" className="mt-5 block font-bold text-slate-900 dark:text-white" />
          <ul className="mt-2 flex flex-wrap gap-2">
            {readiness.weak.map((u) => (
              <li key={u.key}>
                <Link to={practicePath(category, u)} className="inline-flex min-h-11 flex-col justify-center rounded-xl bg-rose-50 px-3 py-1.5 text-sm ring-1 ring-rose-200 hover:ring-rose-400 dark:bg-rose-500/10 dark:ring-rose-500/30">
                  <Localized value={u.name} className="font-semibold text-rose-950 dark:text-rose-100" />
                  <Localized value={RM.unitLine(u.correct, u.total)} className="text-xs text-rose-900 dark:text-rose-200" />
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
      <Localized value={RM.counted} as="p" className="mt-3 text-xs text-slate-500 dark:text-slate-400" />
    </div>
  );
}

function PaperSet({ set, category, signedIn }) {
  const { advice, before } = set;
  const when = advice.when === 'after_chapters' ? RM.whenChapters(before.ready, before.needed) : advice.when === 'in_days' ? RM.whenDays(advice.inDays) : RM.whenNow;
  return (
    <li className={card}>
      <Localized value={set.name} as="h3" className="text-lg font-bold text-slate-900 dark:text-white" />
      <Localized value={RM.facts(set.questionCount, set.minutes)} as="p" className={small} />
      <ul className="mt-3 flex flex-wrap gap-1.5">
        {set.levels.filter((l) => l.count).map((l) => (
          <li key={l.code} className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
            <Localized value={l.name} />: <Localized value={signedIn ? RM.taken(l.taken, l.count) : RM.questions(l.count * set.questionCount)} />
          </li>
        ))}
      </ul>
      <div className="mt-4 rounded-2xl bg-indigo-50 p-4 ring-1 ring-indigo-200 dark:bg-indigo-500/10 dark:ring-indigo-500/30">
        {signedIn && <span className={`inline-block rounded-full px-3 py-1 text-xs font-bold ${advice.when === 'now' ? 'bg-emerald-200 text-emerald-950' : 'bg-amber-200 text-amber-950'}`}><Localized value={when} /></span>}
        {advice.paper ? (
          <p className="mt-2 font-bold text-slate-900 dark:text-white"><Localized value={advice.paper.title} /> · <Localized value={advice.paper.levelName} /></p>
        ) : (
          <Localized value={RM.noPaper} as="p" className="mt-2 font-bold text-slate-900 dark:text-white" />
        )}
        <Localized value={RM.why[advice.reason]} as="p" className={`mt-1 ${small}`} />
        <Link to={`/model-papers?exam=${set.set}`} className={`${btn} mt-3 bg-indigo-600 text-white hover:bg-indigo-500`}><Localized value={RM.openPapers} /> <ArrowRightIcon /></Link>
      </div>
      {set.readiness ? <Readiness readiness={set.readiness} category={category} /> : <Localized value={RM.readinessNone} as="p" className={`mt-4 ${small}`} />}
      {set.officialNote && (
        <details className="mt-4 text-sm">
          <summary className="min-h-10 cursor-pointer py-2 font-semibold text-indigo-700 dark:text-indigo-300"><Localized value={RM.official} /></summary>
          <Localized value={set.officialNote} as="p" className={small} />
          <Localized value={RM.noCutoff} as="p" className={`mt-1 ${small}`} />
          {set.sourceUrl && <a href={set.sourceUrl} target="_blank" rel="noreferrer" className="mt-1 inline-flex min-h-10 items-center font-semibold text-indigo-700 underline dark:text-indigo-300"><Localized value={RM.source} /></a>}
        </details>
      )}
    </li>
  );
}

/**
 * /roadmap/:examCode: the study order of an exam (backend db/roadmaps) with the student's own
 * progress: the next chapter, revision, weak chapters, the steps, and which full paper to take
 * when. Open to everyone; the progress needs a signed-in student. Today's Study on the home page
 * names the same next chapter.
 */
export default function RoadmapPage() {
  const { examCode } = useParams();
  const source = useDataSource();
  const auth = useOptionalAuth();
  const location = useLocation();
  const [visit] = useState(() => (visits += 1));
  const known = hasRoadmap(examCode);
  const res = useResource(known ? `roadmap:${examCode}:${auth?.user?.id ?? 'guest'}:${visit}` : null, () => source.getRoadmap(examCode));
  if (!known) return <Navigate to={paths.exams()} replace />;

  const d = res.data;
  const category = d?.exam.category;
  // The step the student is on: the one that holds the next chapter.
  const currentId = d && (d.phases.find((p) => p.chapters.some((c) => c.key === d.next.main?.key)) ?? null)?.id;
  return (
    <PageShell className="max-w-5xl pb-16 pt-6 sm:pt-10">
      <header>
        {d && <p className="text-sm font-bold text-indigo-700 dark:text-indigo-300"><Localized value={d.exam.categoryName} /> · <Localized value={d.exam.name} /></p>}
        <Localized value={RM.title} as="h1" className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white" />
        <Localized value={RM.sub} as="p" className="mt-2 text-slate-600 dark:text-slate-300" />
        <Localized value={RM.ours} as="p" className="mt-1 text-sm text-slate-500 dark:text-slate-400" />
        <nav className="mt-3 flex flex-wrap gap-2">
          {Object.entries(ROADMAP_OF_CATEGORY).map(([name, code]) => (
            <Link key={code} to={roadmapPath(code)} aria-current={code === examCode ? 'page' : undefined} className={`${btn} ring-1 ${code === examCode ? 'bg-indigo-600 text-white ring-indigo-600' : 'bg-white text-slate-700 ring-slate-200 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-200 dark:ring-slate-700'}`}>{name}</Link>
          ))}
        </nav>
      </header>

      {res.status === 'error' ? (
        <div className="mt-6"><LoadError error={res.error} onRetry={res.retry} /></div>
      ) : !d ? (
        <div className="mt-6"><CardGridSkeleton count={4} /></div>
      ) : (
        <div className="mt-6 space-y-8">
          {!d.signedIn && (
            <p className={`${card} flex flex-wrap items-center justify-between gap-3`}>
              <Localized value={RM.signIn} className="font-semibold text-slate-800 dark:text-slate-100" />
              <Link to={loginPath(location)} className={`${btn} bg-indigo-600 text-white hover:bg-indigo-500`}><Localized value={RM.signInBtn} /></Link>
            </p>
          )}

          <div className={`grid gap-4 ${d.next.main && d.next.daily ? 'md:grid-cols-2' : ''}`}>
            {d.next.main && <NextCard main title={RM.nextTitle} chapter={d.next.main} category={category} />}
            {d.next.daily && <NextCard title={RM.dailyTitle} chapter={d.next.daily} category={category} />}
            {!d.next.main && !d.next.daily && <Localized value={RM.allReady} as="p" className={`${card} font-semibold text-slate-900 dark:text-white`} />}
          </div>

          {d.signedIn && (
            <div className="grid items-start gap-4 md:grid-cols-2">
              <section className={card} aria-labelledby="road-due">
                <h2 id="road-due" className="font-bold text-slate-900 dark:text-white">🔁 <Localized value={RM.dueTitle} /></h2>
                <Localized value={d.revisionDue ? RM.due(d.revisionDue) : RM.dueNone} as="p" className={`mt-1 ${small}`} />
                {d.revisionDue > 0 && <Link to="/revise" className={`${btn} mt-3 bg-indigo-600 text-white hover:bg-indigo-500`}><Localized value={RM.dueBtn} /></Link>}
              </section>
              <section className={card} aria-labelledby="road-weak">
                <h2 id="road-weak" className="font-bold text-slate-900 dark:text-white">🎯 <Localized value={RM.weakTitle} /></h2>
                {d.weak.length ? (
                  <ul className="mt-2 space-y-1">
                    {d.weak.map((c) => (
                      <li key={c.key}>
                        <Link to={practicePath(category, c)} className="flex min-h-11 items-center justify-between gap-3 rounded-xl px-2 text-sm hover:bg-slate-50 dark:hover:bg-slate-800/60">
                          <Localized value={c.name} className="font-semibold text-slate-900 dark:text-white" />
                          <Localized value={RM.accuracy(c.accuracy)} className="shrink-0 font-bold tabular-nums text-rose-700 dark:text-rose-300" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : <Localized value={RM.weakNone} as="p" className={`mt-1 ${small}`} />}
              </section>
            </div>
          )}

          <section aria-labelledby="road-steps">
            <h2 id="road-steps" className={h2}><Localized value={RM.steps} /></h2>
            <Localized value={RM.readyMeans} as="p" className={`mt-1 ${small}`} />
            <ol className="mt-4 space-y-3">
              {d.phases.map((p, i) => <Phase key={p.id} phase={p} label={RM.step(i + 1)} category={category} signedIn={d.signedIn} current={p.id === currentId} nextKey={d.next.main?.key} />)}
              {d.daily && <Phase phase={d.daily} label={RM.daily} category={category} signedIn={d.signedIn} current={false} nextKey={d.next.daily?.key} />}
            </ol>
          </section>

          <section aria-labelledby="road-mocks">
            <h2 id="road-mocks" className={h2}><Localized value={RM.mocks} /></h2>
            <ul className={`mt-4 grid items-start gap-4 ${d.papers.length > 1 ? 'md:grid-cols-2' : ''}`}>
              {d.papers.map((p) => <PaperSet key={p.set} set={p} category={category} signedIn={d.signedIn} />)}
            </ul>
          </section>
        </div>
      )}
    </PageShell>
  );
}
