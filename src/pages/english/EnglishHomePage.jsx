import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import PageShell from '../../components/navigation/PageShell';
import { Localized } from '../../components/topic-hub/Localized';
import { CardGridSkeleton, LoadError } from '../funnel/FunnelLayout';
import { ProgressBar } from '../learn/BookHomePage';
import useEnglishProgress from '../../hooks/useEnglishProgress';
import { englishSummary } from '../../lib/englishProgress';
import { EN, englishPaths } from '../../lib/englishCopy';
import { bnNum } from '../../lib/bookCopy';
import { useOptionalAuth } from '../../app/AuthContext';
import { useDataSource } from '../../app/DataSourceContext';
import { useResource } from '../../hooks/useResource';
import TodayPanel from '../../components/english/TodayPanel';
import LevelPath from '../../components/english/LevelPath';
import { btnPrimary, card, chip, useEnglishCourse } from './shared';

/** One of the three destinations. Sections not built yet say so and are not links. */
function Destination({ to, icon, tone = 'from-indigo-500 to-violet-500', title, sub, extra, soon = false }) {
  const body = (
    <>
      <span aria-hidden="true" className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${tone} text-2xl shadow-md`}>{icon}</span>
      <span className="mt-3 flex flex-wrap items-center gap-2">
        <Localized value={title} className="text-lg font-bold text-slate-900 dark:text-white" />
        {soon && <Localized value={EN.comingSoon} className={`${chip} bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300`} />}
      </span>
      <Localized value={sub} as="span" className="mt-1 block text-sm text-slate-600 dark:text-slate-300" />
      {extra}
    </>
  );
  if (soon) return <div className={`${card} flex flex-col opacity-80`}>{body}</div>;
  return (
    <Link to={to} className={`${card} flex flex-col transition hover:-translate-y-0.5 hover:shadow-md motion-reduce:transition-none`}>
      {body}
    </Link>
  );
}

export default function EnglishHomePage() {
  const course = useEnglishCourse();
  const source = useDataSource();
  const userId = useOptionalAuth()?.user?.id || null;
  const { progress, signedIn, ready } = useEnglishProgress();
  const summary = useMemo(() => (course.data ? englishSummary(course.data, progress) : null), [course.data, progress]);
  // Plan and sentence of the day for everyone; the week for a signed-in student.
  const today = useResource(ready ? `english:today:${signedIn ? 'me' : 'guest'}` : null, () => source.getEnglishToday());
  const current = summary && (summary.last || summary.suggested)?.chapter?.level;

  return (
    <PageShell className="max-w-6xl pb-16 pt-6 sm:pt-8">
      <header className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-950 via-violet-900 to-fuchsia-900 p-6 text-white shadow-xl shadow-indigo-900/20 sm:p-8">
        <span aria-hidden="true" className="pointer-events-none absolute hidden -right-6 -top-8 select-none text-[9rem] font-black leading-none text-white/5 sm:block">Aa</span>
        <Localized value={EN.homeTagline} as="p" className="text-sm font-semibold tracking-wide text-fuchsia-200" />
        <Localized value={EN.homeTitle} as="h1" className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl" />
        <Localized value={EN.homeSub} as="p" className="mt-2 max-w-3xl leading-relaxed text-indigo-100" />
        {summary && summary.total > 0 && <HeroContinue summary={summary} />}
      </header>

      {course.status === 'error' && <div className="mt-6"><LoadError error={course.error} onRetry={course.retry} /></div>}
      {course.status === 'loading' && <div className="mt-6"><CardGridSkeleton count={3} /></div>}
      {summary && !summary.total && <ContinueCard summary={summary} />}

      {today.status === 'ready' && <TodayPanel key={userId || 'guest'} today={today.data} userId={userId} />}

      {signedIn && (
        <Link to={englishPaths.readiness()} className={`${card} mt-6 flex items-center gap-4 transition hover:shadow-md motion-reduce:transition-none`}>
          <span aria-hidden="true" className="text-3xl">📊</span>
          <span className="min-w-0 flex-1">
            <Localized value={EN.ready.title} as="span" className="block text-lg font-bold text-slate-900 dark:text-white" />
            <Localized value={EN.ready.link} as="span" className="block text-sm text-slate-600 dark:text-slate-300" />
          </span>
          <span aria-hidden="true" className="text-xl text-indigo-700 dark:text-indigo-300">→</span>
        </Link>
      )}

      {course.data && summary?.total > 0 && (
        <section aria-labelledby="en-journey" className="mt-8">
          <Localized value={EN.today.journeyTitle} as="h2" id="en-journey" className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white" />
          <Localized value={EN.today.journeySub} as="p" className="mt-1 text-sm text-slate-600 dark:text-slate-300" />
          <div className="mt-4"><LevelPath levels={course.data.levels} progress={progress} current={current} /></div>
        </section>
      )}

      {summary && (
        <section aria-labelledby="en-tools" className="mt-8">
          <Localized value={EN.today.toolsTitle} as="h2" id="en-tools" className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white" />
          <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            <Destination
              to={englishPaths.book()}
              icon="📖"
              title={EN.bookCard}
              sub={EN.bookCardSub}
              extra={
                summary.total > 0 && (
                  <span className="mt-4 block">
                    <ProgressBar percent={summary.percent} label={EN.percentDone(summary.percent).en} />
                    <Localized value={EN.partsDone(summary.completed, summary.total)} className="mt-1 block text-xs font-semibold text-slate-500 dark:text-slate-400" />
                  </span>
                )
              }
            />
            <Destination to={englishPaths.write()} icon="✍️" tone="from-amber-400 to-orange-500" title={EN.writeCard} sub={EN.writeCardSub} />
            <Destination to={englishPaths.writingPath()} icon="📝" tone="from-sky-400 to-indigo-500" title={EN.path.title} sub={EN.path.cardSub} />
            <Destination to={englishPaths.games()} icon="🎯" tone="from-rose-400 to-pink-500" title={EN.gamesCard} sub={EN.gamesCardSub} />
            <Destination to={englishPaths.reading()} icon="⏱️" tone="from-violet-400 to-indigo-500" title={EN.reading.title} sub={EN.reading.cardSub} />
            <Destination to={englishPaths.speak()} icon="🗣️" tone="from-emerald-400 to-teal-500" title={EN.speakCard} sub={EN.speakCardSub} />
          </div>
          {ready && !signedIn && summary.completed > 0 && <Localized value={EN.signInToSave} as="p" className="mt-4 text-sm text-slate-500 dark:text-slate-400" />}
        </section>
      )}
    </PageShell>
  );
}

/** Inside the hero: where to go next (continue or start), with lessons done so far. */
function HeroContinue({ summary }) {
  const target = summary.last || summary.suggested || summary.first;
  const resuming = Boolean(summary.last);
  return (
    <div className="mt-6 flex flex-col gap-4 rounded-2xl bg-white/10 p-4 ring-1 ring-white/15 backdrop-blur sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <Localized value={resuming ? EN.continueTitle : EN.startTitle} as="p" className="text-xs font-bold uppercase tracking-wide text-fuchsia-200" />
        <p className="mt-1 font-semibold">
          <Localized value={target.chapter.title} /> · <Localized value={target.title} />
        </p>
        <p className="mt-1 text-xs text-indigo-100">
          <Localized value={EN.partsDone(summary.completed, summary.total)} /> · <Localized value={{ en: `${summary.percent}%`, bn: `${bnNum(summary.percent)}%` }} />
        </p>
      </div>
      <Link to={englishPaths.part(target.id)} className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl bg-white px-5 font-bold text-indigo-900 shadow hover:bg-fuchsia-50">
        <Localized value={resuming ? EN.continueCta : EN.startCta} /> →
      </Link>
    </div>
  );
}

/** "Continue learning" when the student has opened a lesson; otherwise "Start here". */
function ContinueCard({ summary }) {
  const target = summary.last || summary.suggested || summary.first;
  if (!summary.total) {
    return (
      <section className={`${card} mt-6 border-l-4 border-amber-400`}>
        <Localized value={EN.noContentYet} as="p" className="text-slate-700 dark:text-slate-200" />
        <Link to={englishPaths.book()} className={`${btnPrimary} mt-4`}><Localized value={EN.openBook} /></Link>
      </section>
    );
  }
  const resuming = Boolean(summary.last);
  return (
    <section className={`${card} mt-6 border-l-4 border-indigo-500`} aria-labelledby="en-continue">
      <Localized value={resuming ? EN.continueTitle : EN.startTitle} as="h2" className="text-lg font-bold text-slate-900 dark:text-white" />
      <p id="en-continue" className="mt-1 text-slate-800 dark:text-slate-100">
        <Localized value={target.chapter.title} className="font-semibold" /> · <Localized value={target.title} />
      </p>
      {!resuming && <Localized value={EN.startHint} as="p" className="mt-1 text-sm text-slate-600 dark:text-slate-300" />}
      <Link to={englishPaths.part(target.id)} className={`${btnPrimary} mt-4`}>
        <Localized value={resuming ? EN.continueCta : EN.startCta} />
      </Link>
    </section>
  );
}
