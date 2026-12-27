import { Link, useParams } from 'react-router-dom';
import { chapterTestSize, isOpenedNotDone } from '../../lib/englishProgress';
import { useDataSource } from '../../app/DataSourceContext';
import PageShell from '../../components/navigation/PageShell';
import { Localized } from '../../components/topic-hub/Localized';
import { CardGridSkeleton, LoadError } from '../funnel/FunnelLayout';
import { ProgressBar } from '../learn/BookHomePage';
import { useResource } from '../../hooks/useResource';
import useEnglishProgress from '../../hooks/useEnglishProgress';
import { learnPaths } from '../../lib/routes';
import { EN, englishPaths } from '../../lib/englishCopy';
import { btnPrimary, btnSecondary, card, chip } from './shared';

const CHAPTER_ID = /^L[0-6]-\d{2}$/;

/** One chapter: what it is, what to read first (a suggestion), its lessons, and links to exam practice. */
export default function EnglishChapterPage() {
  const { chapterId } = useParams();
  const source = useDataSource();
  const valid = CHAPTER_ID.test(chapterId || '');
  const res = useResource(valid ? `english:chapter:${chapterId}` : null, () => source.getEnglishChapter(chapterId));
  const { progress } = useEnglishProgress();
  const ch = res.data;

  return (
    <PageShell className="max-w-3xl pb-16 pt-6 sm:pt-10">
      <nav aria-label="Breadcrumb" className="text-sm">
        <Link to={englishPaths.book()} className="font-semibold text-indigo-700 hover:underline dark:text-indigo-300">
          ← <Localized value={EN.backToBook} />
        </Link>
      </nav>

      {(!valid || res.error?.status === 404) && <p role="alert" className={`${card} mt-6`}><Localized value={EN.notFound} /></p>}
      {valid && res.status === 'error' && res.error?.status !== 404 && <div className="mt-6"><LoadError error={res.error} onRetry={res.retry} /></div>}
      {valid && res.status === 'loading' && <div className="mt-6"><CardGridSkeleton count={2} height="h-24" /></div>}

      {ch && res.status === 'ready' && <ChapterBody ch={ch} progress={progress} />}
    </PageShell>
  );
}

function ChapterBody({ ch, progress }) {
  const done = ch.parts.filter((p) => progress.parts[p.id]?.completedAt).length;
  const nextPart = ch.parts.find((p) => !progress.parts[p.id]?.completedAt);
  const started = ch.parts.some((p) => progress.parts[p.id]?.completedAt || progress.parts[p.id]?.lastSeenAt);
  const percent = ch.parts.length ? Math.round((done / ch.parts.length) * 100) : 0;

  return (
    <>
      <header className="mt-3">
        <p className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wide text-indigo-700 dark:text-indigo-300">
          <Localized value={EN.level(ch.level)} />
          <span aria-hidden="true">·</span>
          <span className="font-mono">{ch.id}</span>
          {ch.exam && <Localized value={EN.examBadge} className={`${chip} bg-violet-100 normal-case text-violet-800 dark:bg-violet-500/20 dark:text-violet-200`} />}
          {ch.draft && <Localized value={EN.draftBadge} className={`${chip} bg-amber-100 normal-case text-amber-800`} />}
        </p>
        <Localized value={ch.title} as="h1" className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white" />
        {ch.summary && <Localized value={ch.summary} as="p" className="mt-2 text-slate-600 dark:text-slate-300" />}
      </header>

      {!ch.available && <Localized value={EN.chapterSoon} as="p" className={`${card} mt-6 border-l-4 border-amber-400 text-slate-700 dark:text-slate-200`} />}

      {ch.available && (
        <section className={`${card} mt-6`}>
          <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
            <Localized value={EN.partsDone(done, ch.parts.length)} className="font-semibold text-slate-700 dark:text-slate-200" />
            <Localized value={EN.minutes(ch.minutes)} className="text-slate-500 dark:text-slate-400" />
          </div>
          <div className="mt-2"><ProgressBar percent={percent} label={EN.percentDone(percent).en} /></div>
          <Link to={englishPaths.part((nextPart || ch.parts[0]).id)} className={`${btnPrimary} mt-4`}>
            <Localized value={!started ? EN.startChapter : nextPart ? EN.continueChapter : EN.reviewChapter} />
          </Link>
        </section>
      )}

      {ch.prerequisites.length > 0 && (
        <section className="mt-6 rounded-xl bg-sky-50 p-4 ring-1 ring-sky-200 dark:bg-sky-500/10 dark:ring-sky-500/30">
          <Localized value={EN.readFirst} as="h2" className="font-bold text-sky-950 dark:text-sky-100" />
          <Localized value={EN.readFirstHint} as="p" className="text-sm text-sky-900 dark:text-sky-200" />
          <ul className="mt-2 flex flex-wrap gap-2">
            {ch.prerequisites.map((p) => (
              <li key={p.id}>
                <Link to={englishPaths.chapter(p.id)} className={`${btnSecondary} min-h-9`}>
                  <span className="font-mono text-xs text-slate-400">{p.id}</span> <Localized value={p.title} />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {ch.available && (
        <section className="mt-6" aria-labelledby="en-parts">
          <h2 id="en-parts" className="text-xl font-bold text-slate-900 dark:text-white"><Localized value={EN.partsTitle} /></h2>
          <ol className={`${card} mt-3 divide-y divide-slate-100 p-0 sm:p-0 dark:divide-slate-800`}>
            {ch.parts.map((p, i) => {
              const isDone = Boolean(progress.parts[p.id]?.completedAt);
              return (
                <li key={p.id}>
                  <Link to={englishPaths.part(p.id)} className="flex min-h-14 items-center gap-3 px-5 py-3 hover:bg-indigo-50/60 dark:hover:bg-slate-800/60">
                    <span aria-hidden="true" className={`grid size-8 shrink-0 place-items-center rounded-full text-sm font-bold ${isDone ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'}`}>
                      {isDone ? '✓' : i + 1}
                    </span>
                    <span className="min-w-0 flex-1">
                      <Localized value={p.title} className="block font-semibold text-slate-900 dark:text-white" />
                      <Localized value={EN.minutes(p.minutes)} className="text-xs text-slate-500 dark:text-slate-400" />
                    </span>
                    {isDone && <Localized value={EN.status.done} className={`${chip} bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200`} />}
                    {isOpenedNotDone(progress.parts[p.id]) && <Localized value={EN.openedNotDone} className={`${chip} bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300`} />}
                  </Link>
                </li>
              );
            })}
          </ol>
        </section>
      )}

      {ch.available && (
        <section className={`${card} mt-6`} aria-labelledby="en-chapter-test">
          <h2 id="en-chapter-test" className="text-lg font-bold text-slate-900 dark:text-white"><Localized value={EN.chapterTest.title} /></h2>
          <Localized value={EN.chapterTest.sub(chapterTestSize(progress, ch.id))} as="p" className="mt-1 text-slate-800 dark:text-slate-100" />
          <Localized value={EN.chapterTest.grows} as="p" className="mt-1 text-sm text-slate-600 dark:text-slate-300" />
          <div className="mt-4 flex flex-wrap gap-3">
            <Link to={englishPaths.chapterTest(ch.id)} className={btnPrimary}><Localized value={EN.chapterTest.start} /></Link>
            <Link to={englishPaths.chapterTest(ch.id, 'practice')} className={btnSecondary}><Localized value={EN.chapterTest.practice} /></Link>
          </div>
        </section>
      )}

      {ch.examTopics.length > 0 && (
        <section className="mt-6">
          <Localized value={EN.examPractice} as="h2" className="text-lg font-bold text-slate-900 dark:text-white" />
          <Localized value={EN.examPracticeHint} as="p" className="text-sm text-slate-600 dark:text-slate-300" />
          <ul className="mt-2 flex flex-wrap gap-2">
            {ch.examTopics.map((t) => (
              <li key={t.code}>
                <Link to={learnPaths.chapter('english', t.code)} className={`${btnSecondary} min-h-9`}><Localized value={t.title} /></Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <nav className="mt-8 flex flex-wrap justify-between gap-3" aria-label="Chapters">
        {ch.previous ? (
          <Link to={englishPaths.chapter(ch.previous.id)} className={btnSecondary}>← <Localized value={ch.previous.title} /></Link>
        ) : <span />}
        {ch.next && <Link to={englishPaths.chapter(ch.next.id)} className={btnSecondary}><Localized value={ch.next.title} /> →</Link>}
      </nav>
    </>
  );
}
