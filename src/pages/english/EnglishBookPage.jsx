import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import PageShell from '../../components/navigation/PageShell';
import { Localized } from '../../components/topic-hub/Localized';
import { CardGridSkeleton, LoadError } from '../funnel/FunnelLayout';
import { ProgressBar } from '../learn/BookHomePage';
import useEnglishProgress from '../../hooks/useEnglishProgress';
import { useLanguagePreference } from '../../hooks/useLanguagePreference';
import { chapterStatus, englishSummary } from '../../lib/englishProgress';
import { EN, englishPaths } from '../../lib/englishCopy';
import { btnPrimary, card, chip, StatusChip, useEnglishCourse } from './shared';

/**
 * The English Book's table of contents: 7 levels, every chapter always open (no locks, no schedule). Chapters not
 * written yet are listed as "coming soon" so the student sees the whole road from the start.
 */
export default function EnglishBookPage() {
  const course = useEnglishCourse();
  const { progress } = useEnglishProgress();
  const { lang } = useLanguagePreference();
  const [query, setQuery] = useState('');
  const summary = useMemo(() => (course.data ? englishSummary(course.data, progress) : null), [course.data, progress]);

  const q = query.trim().toLowerCase();
  const levels = useMemo(() => {
    if (!course.data) return [];
    return course.data.levels
      .map((l) => ({ ...l, chapters: q ? l.chapters.filter((c) => `${c.title.en} ${c.title.bn} ${c.id}`.toLowerCase().includes(q)) : l.chapters }))
      .filter((l) => l.chapters.length);
  }, [course.data, q]);

  return (
    <PageShell className="max-w-4xl pb-16 pt-6 sm:pt-10">
      <nav aria-label="Breadcrumb" className="text-sm">
        <Link to={englishPaths.home()} className="font-semibold text-indigo-700 hover:underline dark:text-indigo-300">
          <Localized value={EN.homeTitle} />
        </Link>
      </nav>
      <header className="mt-2">
        <Localized value={EN.bookTitle} as="h1" className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white" />
        <Localized value={EN.bookSub} as="p" className="mt-2 text-slate-600 dark:text-slate-300" />
      </header>

      {course.status === 'error' && <div className="mt-6"><LoadError error={course.error} onRetry={course.retry} /></div>}
      {course.status === 'loading' && <div className="mt-6"><CardGridSkeleton count={4} height="h-20" /></div>}

      {summary && (
        <>
          <section className={`${card} mt-6`} aria-label={EN.suggestedNext.en}>
            {summary.total > 0 && (
              <div className="mb-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
                  <Localized value={EN.partsDone(summary.completed, summary.total)} className="font-semibold text-slate-700 dark:text-slate-200" />
                  <Localized value={EN.chaptersReady(course.data.totals.available, course.data.totals.chapters)} className="text-slate-500 dark:text-slate-400" />
                </div>
                <div className="mt-2"><ProgressBar percent={summary.percent} label={EN.percentDone(summary.percent).en} /></div>
              </div>
            )}
            {summary.suggested ? (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <Localized value={EN.suggestedNext} as="p" className="text-xs font-bold uppercase tracking-wide text-indigo-700 dark:text-indigo-300" />
                  <p className="mt-0.5 text-slate-900 dark:text-white">
                    <Localized value={summary.suggested.chapter.title} className="font-semibold" /> · <Localized value={summary.suggested.title} />
                  </p>
                </div>
                <Link to={englishPaths.part(summary.suggested.id)} className={btnPrimary}><Localized value={EN.continueCta} /></Link>
              </div>
            ) : (
              <Localized value={summary.total ? EN.allDone : EN.noContentYet} as="p" className="text-slate-700 dark:text-slate-200" />
            )}
          </section>

          <label className="mt-6 block">
            <span className="sr-only">{EN.search[lang] ?? EN.search.en}</span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={EN.search[lang] ?? EN.search.en}
              className="min-h-11 w-full rounded-xl border-0 bg-white px-4 text-slate-900 shadow-sm ring-1 ring-slate-200 placeholder:text-slate-400 focus:ring-2 focus:ring-indigo-500 dark:bg-slate-900 dark:text-white dark:ring-slate-700"
            />
          </label>

          {q && !levels.length && <Localized value={EN.searchEmpty} as="p" className="mt-4 text-slate-500" />}

          <div className="mt-4 space-y-4">
            {levels.map((l) => (
              <LevelSection key={l.level} level={l} progress={progress} suggestedChapter={summary.suggested?.chapter.id} forceOpen={Boolean(q)} />
            ))}
          </div>
        </>
      )}
    </PageShell>
  );
}

function LevelSection({ level, progress, suggestedChapter, forceOpen }) {
  const ready = level.chapters.filter((c) => c.available).length;
  // Open the levels that have something to read; the rest stay folded but one tap away.
  const open = forceOpen || ready > 0;
  return (
    <details open={open} className={`${card} group p-0 sm:p-0`}>
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 sm:px-6 [&::-webkit-details-marker]:hidden">
        <span className="min-w-0">
          <span className="flex flex-wrap items-baseline gap-x-2">
            <Localized value={EN.level(level.level)} className="text-xs font-bold uppercase tracking-wide text-indigo-700 dark:text-indigo-300" />
            <Localized value={level.title} as="h2" className="text-lg font-bold text-slate-900 dark:text-white" />
          </span>
          <Localized value={level.summary} as="span" className="block text-sm text-slate-600 dark:text-slate-300" />
        </span>
        <span className="flex shrink-0 items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <Localized value={EN.chaptersReady(ready, level.chapters.length)} className="hidden sm:inline" />
          <span aria-hidden="true" className="transition-transform group-open:rotate-180 motion-reduce:transition-none">▾</span>
        </span>
      </summary>
      <ol className="divide-y divide-slate-100 border-t border-slate-100 dark:divide-slate-800 dark:border-slate-800">
        {level.chapters.map((c) => (
          <li key={c.id}>
            <ChapterRow chapter={c} status={chapterStatus(c, progress)} progress={progress} suggested={c.id === suggestedChapter} />
          </li>
        ))}
      </ol>
    </details>
  );
}

function ChapterRow({ chapter, status, progress, suggested }) {
  const done = chapter.parts.filter((p) => progress.parts[p.id]?.completedAt).length;
  return (
    <Link
      to={englishPaths.chapter(chapter.id)}
      className={`flex min-h-14 items-center gap-3 px-5 py-3 hover:bg-indigo-50/60 sm:px-6 dark:hover:bg-slate-800/60 ${suggested ? 'bg-indigo-50/50 dark:bg-indigo-500/5' : ''}`}
    >
      <span className="w-12 shrink-0 font-mono text-xs text-slate-400">{chapter.id}</span>
      <span className="min-w-0 flex-1">
        <Localized value={chapter.title} className={`block font-semibold ${chapter.available ? 'text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400'}`} />
        <span className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          {chapter.available && <Localized value={EN.lessons(chapter.partCount)} />}
          {chapter.minutes ? <Localized value={EN.minutes(chapter.minutes)} /> : null}
          {chapter.available && done > 0 && status !== 'done' && <span>{done}/{chapter.partCount}</span>}
          {chapter.exam && <Localized value={EN.examBadge} className={`${chip} bg-violet-100 text-violet-800 dark:bg-violet-500/20 dark:text-violet-200`} />}
          {chapter.draft && <Localized value={EN.draftBadge} className={`${chip} bg-amber-100 text-amber-800`} />}
        </span>
      </span>
      <StatusChip status={status} />
    </Link>
  );
}
