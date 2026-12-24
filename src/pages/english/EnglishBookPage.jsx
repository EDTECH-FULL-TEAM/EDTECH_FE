import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import PageShell from '../../components/navigation/PageShell';
import { Localized } from '../../components/topic-hub/Localized';
import { CardGridSkeleton, LoadError } from '../funnel/FunnelLayout';
import { ProgressBar } from '../learn/BookHomePage';
import useEnglishProgress from '../../hooks/useEnglishProgress';
import { useLanguagePreference } from '../../hooks/useLanguagePreference';
import { chapterStatus, englishSummary } from '../../lib/englishProgress';
import { EN, englishPaths } from '../../lib/englishCopy';
import { btnPrimary, card, chip, StatusChip, useEnglishCourse } from './shared';
import { LEVEL_TONE, levelStats } from '../../components/english/LevelPath';

/**
 * The English Book's table of contents: 7 levels, every chapter always open (no locks, no schedule). Chapters not
 * written yet are listed as "coming soon" so the student sees the whole road from the start.
 */
export default function EnglishBookPage() {
  const course = useEnglishCourse();
  const { progress } = useEnglishProgress();
  const { lang } = useLanguagePreference();
  const { hash } = useLocation();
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

          <LevelJump levels={course.data.levels} progress={progress} />

          <label className="mt-4 block">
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
              <LevelSection key={l.level} level={l} progress={progress} suggestedChapter={summary.suggested?.chapter.id} forceOpen={Boolean(q)} target={hash === `#level-${l.level}`} />
            ))}
          </div>
        </>
      )}
    </PageShell>
  );
}

/** A row of level chips (colour, number, percent) that jump to that level below. */
function LevelJump({ levels, progress }) {
  return (
    <nav aria-label={EN.bookNav.jump.en} className="-mx-4 mt-6 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
      <ol className="flex min-w-max gap-2 sm:grid sm:min-w-0 sm:grid-cols-7">
        {levels.map((l) => {
          const tone = LEVEL_TONE[l.level % LEVEL_TONE.length];
          const s = levelStats(l, progress);
          return (
            <li key={l.level}>
              <Link to={`#level-${l.level}`} className={`flex items-center gap-2 rounded-xl bg-gradient-to-b ${tone.soft} to-white px-3 py-2 ring-1 ring-slate-200 hover:shadow-sm dark:to-slate-900 dark:ring-slate-800`}>
                <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold text-white ${tone.bar}`}>{s.percent === 100 ? '✓' : l.level}</span>
                <span className="min-w-0">
                  <Localized value={EN.level(l.level)} className={`block text-[11px] font-extrabold uppercase ${tone.text}`} />
                  <span className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400">{s.percent}%</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function LevelSection({ level, progress, suggestedChapter, forceOpen, target }) {
  const ready = level.chapters.filter((c) => c.available).length;
  const tone = LEVEL_TONE[level.level % LEVEL_TONE.length];
  const s = levelStats(level, progress);
  const hasNext = level.chapters.some((c) => c.id === suggestedChapter);
  const started = level.chapters.some((c) => chapterStatus(c, progress) === 'reading');
  // Open only where the student is working (the next lesson, a chapter half read, or the level a link points to);
  // the other levels stay folded with their progress showing, one tap away. A finished level folds itself.
  const open = forceOpen || target || ((hasNext || started) && s.percent < 100);
  useEffect(() => {
    if (!target) return;
    const el = document.getElementById(`level-${level.level}`);
    if (el) { el.open = true; el.scrollIntoView?.({ block: 'start' }); }
  }, [target, level.level]);
  return (
    <details id={`level-${level.level}`} open={open} className="group scroll-mt-24 overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
      <summary className={`flex min-h-14 cursor-pointer list-none items-center gap-4 border-l-4 bg-gradient-to-r ${tone.soft} to-transparent px-5 py-4 sm:px-6 [&::-webkit-details-marker]:hidden ${tone.border}`}>
        <span aria-hidden="true" className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-lg font-extrabold text-white shadow-sm ${tone.bar}`}>
          {s.percent === 100 ? '✓' : level.level}
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-baseline gap-x-2">
            <Localized value={EN.level(level.level)} className={`text-xs font-bold uppercase tracking-wide ${tone.text}`} />
            <Localized value={level.title} as="h2" className="text-lg font-bold text-slate-900 dark:text-white" />
            {hasNext && <Localized value={EN.bookNav.nextHere} className={`${chip} bg-indigo-600 text-white`} />}
            {s.percent === 100 && <Localized value={EN.bookNav.levelComplete} className={`${chip} bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200`} />}
          </span>
          <Localized value={level.summary} as="span" className="block text-sm text-slate-600 dark:text-slate-300" />
          <span className="mt-2 flex items-center gap-3">
            <span className="h-1.5 max-w-xs flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700" aria-hidden="true">
              <span className={`block h-full rounded-full ${tone.bar}`} style={{ width: `${s.percent}%` }} />
            </span>
            <Localized value={EN.bookNav.levelDone(s.done, s.total)} className="text-xs font-semibold text-slate-500 dark:text-slate-400" />
            {ready < level.chapters.length && <Localized value={EN.chaptersReady(ready, level.chapters.length)} className="hidden text-xs text-slate-400 sm:inline" />}
          </span>
        </span>
        <span aria-hidden="true" className="shrink-0 text-slate-400 transition-transform group-open:rotate-180 motion-reduce:transition-none">▾</span>
      </summary>
      <ol className="divide-y divide-slate-100 border-t border-slate-100 dark:divide-slate-800 dark:border-slate-800">
        {level.chapters.map((c) => (
          <li key={c.id}>
            <ChapterRow chapter={c} status={chapterStatus(c, progress)} progress={progress} suggested={c.id === suggestedChapter} tone={tone} />
          </li>
        ))}
      </ol>
    </details>
  );
}

/** Done: green tick. In progress: a ring filled to the share read. Not started: the chapter number. Soon: dashed. */
function StatusDot({ chapter, status, done, tone }) {
  const num = Number(chapter.id.split('-')[1]) || '';
  if (status === 'done') return <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-sm font-bold text-white">✓</span>;
  if (status === 'soon') return <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-dashed border-slate-300 text-xs text-slate-400 dark:border-slate-600">{num}</span>;
  if (status === 'reading') {
    const pct = Math.round((done / chapter.partCount) * 100);
    return (
      <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-slate-700 dark:text-slate-200" style={{ background: `conic-gradient(rgb(99 102 241) ${pct}%, rgb(226 232 240) 0)` }}>
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white dark:bg-slate-900">{num}</span>
      </span>
    );
  }
  return <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-sm font-bold ring-2 dark:bg-slate-900 ${tone.ring} ${tone.text}`}>{num}</span>;
}

function ChapterRow({ chapter, status, progress, suggested, tone }) {
  const done = chapter.parts.filter((p) => progress.parts[p.id]?.completedAt).length;
  return (
    <Link
      to={englishPaths.chapter(chapter.id)}
      className={`flex min-h-14 items-center gap-3 px-5 py-3 transition-colors hover:bg-indigo-50/60 sm:px-6 dark:hover:bg-slate-800/60 ${suggested ? 'bg-indigo-50/70 dark:bg-indigo-500/10' : ''}`}
    >
      <StatusDot chapter={chapter} status={status} done={done} tone={tone} />
      <span className="min-w-0 flex-1">
        <Localized value={chapter.title} className={`block font-semibold ${chapter.available ? 'text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400'}`} />
        <span className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span className="font-mono text-slate-400">{chapter.id}</span>
          {chapter.available && <Localized value={EN.lessons(chapter.partCount)} />}
          {chapter.minutes ? <Localized value={EN.minutes(chapter.minutes)} /> : null}
          {chapter.available && done > 0 && status !== 'done' && <span>{done}/{chapter.partCount}</span>}
          {chapter.exam && <Localized value={EN.examBadge} className={`${chip} bg-violet-100 text-violet-800 dark:bg-violet-500/20 dark:text-violet-200`} />}
          {chapter.draft && <Localized value={EN.draftBadge} className={`${chip} bg-amber-100 text-amber-800`} />}
        </span>
      </span>
      {suggested && <span aria-hidden="true" className="hidden text-indigo-600 sm:inline dark:text-indigo-300">→</span>}
      {status !== 'not_started' && <StatusChip status={status} />}
    </Link>
  );
}
