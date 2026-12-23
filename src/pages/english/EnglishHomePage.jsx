import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import PageShell from '../../components/navigation/PageShell';
import { Localized } from '../../components/topic-hub/Localized';
import { CardGridSkeleton, LoadError } from '../funnel/FunnelLayout';
import { ProgressBar } from '../learn/BookHomePage';
import useEnglishProgress from '../../hooks/useEnglishProgress';
import { englishSummary } from '../../lib/englishProgress';
import { EN, englishPaths } from '../../lib/englishCopy';
import { btnPrimary, btnSecondary, card, chip, useEnglishCourse } from './shared';

/** One of the three destinations. Sections not built yet say so and are not links. */
function Destination({ to, icon, title, sub, extra, soon = false }) {
  const body = (
    <>
      <span aria-hidden="true" className="text-3xl">{icon}</span>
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
    <Link to={to} className={`${card} flex flex-col border-t-4 border-indigo-500 hover:bg-indigo-50/60 dark:hover:bg-slate-800/60`}>
      {body}
    </Link>
  );
}

export default function EnglishHomePage() {
  const course = useEnglishCourse();
  const { progress, signedIn, ready } = useEnglishProgress();
  const summary = useMemo(() => (course.data ? englishSummary(course.data, progress) : null), [course.data, progress]);

  return (
    <PageShell className="max-w-5xl pb-16 pt-6 sm:pt-10">
      <header>
        <Localized value={EN.homeTitle} as="h1" className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white" />
        <Localized value={EN.homeSub} as="p" className="mt-2 max-w-3xl text-slate-600 dark:text-slate-300" />
      </header>

      {course.status === 'error' && <div className="mt-6"><LoadError error={course.error} onRetry={course.retry} /></div>}
      {course.status === 'loading' && <div className="mt-6"><CardGridSkeleton count={3} /></div>}

      {summary && (
        <>
          <ContinueCard summary={summary} />
          <div className="mt-6 grid gap-4 md:grid-cols-3">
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
            <Destination to={englishPaths.write()} icon="✍️" title={EN.writeCard} sub={EN.writeCardSub} />
            <Destination to={englishPaths.speak()} icon="🗣️" title={EN.speakCard} sub={EN.speakCardSub} />
          </div>
          {signedIn && summary.last && (
            <section className={`${card} mt-6 flex flex-wrap items-center justify-between gap-3`}>
              <span>
                <Localized value={EN.quiz.revisionTitle} as="h2" className="text-lg font-bold text-slate-900 dark:text-white" />
                <Localized value={EN.quiz.revisionSub} as="p" className="mt-1 text-sm text-slate-600 dark:text-slate-300" />
              </span>
              <span className="flex flex-wrap gap-3">
                <Link to={englishPaths.revision()} className={btnSecondary}><Localized value={EN.quiz.revisionTitle} /> →</Link>
                <Link to={englishPaths.mistakes()} className={btnSecondary}><Localized value={EN.mistakes.title} /> →</Link>
              </span>
            </section>
          )}
          {ready && !signedIn && summary.completed > 0 && <Localized value={EN.signInToSave} as="p" className="mt-4 text-sm text-slate-500 dark:text-slate-400" />}
        </>
      )}
    </PageShell>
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
