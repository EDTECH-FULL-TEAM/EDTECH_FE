import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useDataSource } from '../../app/DataSourceContext';
import PageShell from '../../components/navigation/PageShell';
import { Localized, MathMarkdown } from '../../components/topic-hub/Localized';
import { CardGridSkeleton, LoadError } from '../funnel/FunnelLayout';
import { ProgressBar } from '../learn/BookHomePage';
import { useResource } from '../../hooks/useResource';
import { lessonQuizSize } from '../../lib/englishProgress';
import useEnglishProgress from '../../hooks/useEnglishProgress';
import { EN, englishPaths } from '../../lib/englishCopy';
import { canSpeak, speak } from '../../lib/pronounce';
import { btnPrimary, btnSecondary, card, chip } from './shared';

const PART_ID = /^L[0-6]-\d{2}-p\d{2}$/;

// The 12 teaching steps, in page order: section id and its title in EN.sections.
const STEPS = [
  ['learn', 'learn'], ['why', 'why'], ['concept', 'concept'], ['explain', 'explain'], ['rules', 'rules'], ['examples', 'examples'],
  ['translate', 'translate'], ['right-wrong', 'rightWrong'], ['mistakes', 'mistakes'], ['real-life', 'realLife'], ['revision', 'revision'], ['practice', 'practice'],
];

/** 🔊 for one English sentence (browser speech); nothing where the browser cannot speak. */
function Listen({ text }) {
  if (!text || !canSpeak()) return null;
  return (
    <button
      type="button"
      onClick={() => speak(text)}
      aria-label={`${EN.reader.listen.en}: ${text}`}
      className="ml-1 inline-grid size-8 shrink-0 place-items-center rounded-full bg-indigo-100 align-middle text-sm hover:bg-indigo-200 dark:bg-indigo-500/20 dark:hover:bg-indigo-500/30"
    >
      <span aria-hidden="true">🔊</span>
    </button>
  );
}

/**
 * The 12 steps as a sticky row of numbered chips; the step on screen is highlighted (where the browser can tell).
 */
function StepBar() {
  const [active, setActive] = useState(STEPS[0][0]);
  const bar = useRef(null);
  // Keep the highlighted chip visible in the sideways-scrolling bar (without moving the page).
  useEffect(() => {
    const nav = bar.current;
    const chip = nav?.querySelector('[aria-current="location"]');
    if (!nav || !chip) return;
    const left = chip.offsetLeft - nav.clientWidth / 2 + chip.clientWidth / 2;
    if (typeof nav.scrollTo === 'function') nav.scrollTo({ left: Math.max(0, left), behavior: 'smooth' });
  }, [active]);
  useEffect(() => {
    if (typeof window.IntersectionObserver !== 'function') return undefined;
    const seen = new Map();
    const io = new window.IntersectionObserver((entries) => {
      entries.forEach((e) => seen.set(e.target.id, e.isIntersecting));
      const first = STEPS.find(([id]) => seen.get(id));
      if (first) setActive(first[0]);
    }, { rootMargin: '-80px 0px -55% 0px' });
    STEPS.forEach(([id]) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, []);
  return (
    <nav ref={bar} aria-label={EN.reader.steps.en} className="sticky top-16 z-10 md:top-14 -mx-4 mt-4 overflow-x-auto border-y border-slate-200/70 bg-white/90 px-4 py-2 backdrop-blur sm:mx-0 sm:rounded-xl sm:border dark:border-slate-800 dark:bg-slate-950/90">
      <ol className="flex min-w-max gap-1.5">
        {STEPS.map(([id, key], i) => {
          const on = id === active;
          return (
            <li key={id}>
              <a
                href={`#${id}`}
                aria-current={on ? 'location' : undefined}
                className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold transition-colors ${on ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-indigo-50 dark:bg-slate-800 dark:text-slate-200'}`}
              >
                <span aria-hidden="true" className={`grid size-5 place-items-center rounded-full text-[10px] ${on ? 'bg-white/25' : 'bg-white dark:bg-slate-900'}`}>{i + 1}</span>
                <Localized value={EN.sections[key]} />
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** Bengali lesson text (Markdown), comfortable to read. */
function Bn({ children, className = '' }) {
  if (!children) return null;
  return (
    <div lang="bn" className={`text-[1.05rem] text-slate-800 dark:text-slate-100 ${className}`}>
      <MathMarkdown source={children} />
    </div>
  );
}

function Block({ id, title, step, children, className = card }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className={`${className} scroll-mt-32`}>
      <h2 id={`${id}-h`} className="flex items-baseline gap-2 text-lg font-bold text-slate-900 dark:text-white">
        <span aria-hidden="true" className="grid size-7 shrink-0 place-items-center rounded-full bg-indigo-100 text-sm text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-200">{step}</span>
        <Localized value={title} />
      </h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}

/**
 * One lesson part (/english/book/:chapterId/:partId): the 12-step teaching structure in order, the chapter's
 * other lessons beside it, and Previous · Done · Next. Opening a lesson only records it as the place to continue
 * from; a lesson counts as complete (status, progress bars) only when the student presses Done. Nothing is locked.
 */
export default function EnglishPartPage() {
  const { chapterId, partId } = useParams();
  const source = useDataSource();
  const valid = PART_ID.test(partId || '') && partId.startsWith(`${chapterId}-`);
  const part = useResource(valid ? `english:part:${partId}` : null, () => source.getEnglishPart(partId));
  const chapter = useResource(valid ? `english:chapter:${chapterId}` : null, () => source.getEnglishChapter(chapterId));
  const { progress, update } = useEnglishProgress();
  const p = part.status === 'ready' ? part.data : null;

  // Record "seen" and "continue from here" once per lesson opened.
  const recorded = useRef(null);
  useEffect(() => {
    if (!p || recorded.current === p.id) return;
    recorded.current = p.id;
    update({ id: p.id, seen: true, last: p.id });
  }, [p, update]);

  // A new lesson starts at the top.
  useEffect(() => {
    if (p?.id && typeof window.scrollTo === 'function') window.scrollTo({ top: 0 });
  }, [p?.id]);

  const state = p ? progress.parts[p.id] || {} : {};
  const done = Boolean(state.completedAt);

  return (
    <PageShell className="max-w-6xl pb-24 pt-4 sm:pt-8">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-sm">
        <Link to={englishPaths.book()} className="font-semibold text-indigo-700 hover:underline dark:text-indigo-300"><Localized value={EN.backToBook} /></Link>
        {chapter.data && (
          <>
            <span aria-hidden="true" className="text-slate-400">/</span>
            <Link to={englishPaths.chapter(chapterId)} className="font-semibold text-indigo-700 hover:underline dark:text-indigo-300"><Localized value={chapter.data.title} /></Link>
          </>
        )}
      </nav>

      {(!valid || part.error?.status === 404) && <p role="alert" className={`${card} mt-6`}><Localized value={EN.partNotFound} /></p>}
      {valid && part.status === 'error' && part.error?.status !== 404 && <div className="mt-6"><LoadError error={part.error} onRetry={part.retry} /></div>}
      {valid && part.status === 'loading' && <div className="mt-6"><CardGridSkeleton count={3} height="h-40" /></div>}

      {p && (
        <div className="mt-4 lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-8">
          <PartSidebar chapter={chapter.data} currentId={p.id} progress={progress} />

          <article className="min-w-0 max-w-3xl" lang="bn">
            <header>
              <p className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wide text-indigo-700 dark:text-indigo-300">
                <Localized value={EN.partOf(p.number, p.of)} />
                <span aria-hidden="true">·</span>
                <Localized value={EN.minutes(p.minutes)} />
                {p.chapter.draft && <Localized value={EN.draftBadge} className={`${chip} bg-amber-100 normal-case text-amber-800`} />}
              </p>
              <div className="mt-1 flex flex-wrap items-start justify-between gap-3">
                <Localized value={p.title} as="h1" className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white" />
                <button
                  type="button"
                  aria-pressed={Boolean(state.bookmarked)}
                  onClick={() => update({ id: p.id, bookmarked: !state.bookmarked })}
                  className={`${btnSecondary} min-h-10 ${state.bookmarked ? 'bg-indigo-50 dark:bg-slate-800' : ''}`}
                >
                  <span aria-hidden="true">{state.bookmarked ? '★' : '☆'}</span>
                  <Localized value={state.bookmarked ? EN.bookmarked : EN.bookmark} />
                </button>
              </div>
              {p.chapter.draft && <Localized value={EN.draftNotice} as="p" className="mt-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-900 ring-1 ring-amber-200" />}
              <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Concepts">
                {p.concepts.map((k) => k.title && <li key={k.id}><Localized value={k.title} className={`${chip} bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200`} /></li>)}
              </ul>
              <a href="#revision" className="mt-3 inline-block text-sm font-semibold text-indigo-700 hover:underline dark:text-indigo-300">↓ <Localized value={EN.jumpToRevision} /></a>
            </header>

            <StepBar />

            <div className="mt-6 space-y-5">
              <Block id="learn" step={1} title={EN.sections.learn}><Bn>{p.learn}</Bn></Block>
              <Block id="why" step={2} title={EN.sections.why}><Bn>{p.why}</Bn></Block>
              <Block id="concept" step={3} title={EN.sections.concept}><Bn>{p.concept}</Bn></Block>
              <Block id="explain" step={4} title={EN.sections.explain}><Bn>{p.explain}</Bn></Block>
              <Block id="rules" step={5} title={EN.sections.rules}><Rules rules={p.rules} /></Block>
              <Block id="examples" step={6} title={EN.sections.examples}><Examples examples={p.examples} /></Block>
              <Block id="translate" step={7} title={EN.sections.translate}><Translations rows={p.translate} /></Block>
              <Block id="right-wrong" step={8} title={EN.sections.rightWrong}><RightWrong rows={p.rightWrong} /></Block>
              <Block id="mistakes" step={9} title={EN.sections.mistakes}><Mistakes rows={p.mistakes} /></Block>
              <Block id="real-life" step={10} title={EN.sections.realLife}><Bn>{p.realLife}</Bn></Block>
              <Block id="revision" step={11} title={EN.sections.revision} className={`${card} ring-violet-200 dark:ring-violet-500/30`}>
                <ul className="list-disc space-y-1 pl-5 text-slate-800 dark:text-slate-100">
                  {p.revision.map((r) => <li key={r}><MathMarkdown source={r} inline /></li>)}
                </ul>
              </Block>
              <Block id="practice" step={12} title={EN.sections.practice}>
                <Localized value={EN.practiceCount(p.itemCount)} as="p" className="font-semibold text-slate-800 dark:text-slate-100" />
                {p.itemCount > 0 && <Localized value={EN.practiceSize(lessonQuizSize(p.itemCount, progress, p.id))} as="p" className="mt-1 text-slate-800 dark:text-slate-100" />}
                {p.itemCount > 0 && <Localized value={EN.practiceGrows} as="p" className="mt-1 text-sm text-slate-600 dark:text-slate-300" />}
                <Localized value={EN.practiceHint} as="p" className="mt-1 text-sm text-slate-600 dark:text-slate-300" />
                {p.itemCount > 0 && (
                  <div className="mt-4 flex flex-wrap gap-3">
                    <Link to={englishPaths.practice(p.id)} className={btnPrimary}><Localized value={EN.startPractice} /></Link>
                    <Link to={englishPaths.practice(p.id, 'test')} className={btnSecondary}><Localized value={EN.startTest} /></Link>
                    <Link to={englishPaths.shortPractice(p.id)} className={btnSecondary}><Localized value={EN.shortPractice} /></Link>
                  </div>
                )}
              </Block>
            </div>

            <DonePanel part={p} chapter={chapter.data} progress={progress} done={done} />

            <nav aria-label="Lessons" className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
              {p.previous ? (
                <Link to={englishPaths.part(p.previous.id)} className={`${btnSecondary} justify-start`}>
                  ← <span className="min-w-0 truncate"><Localized value={EN.previous} /></span>
                </Link>
              ) : <span />}
              <button
                type="button"
                aria-pressed={done}
                onClick={() => update({ id: p.id, completed: !done })}
                className={done ? 'inline-flex min-h-11 items-center justify-center rounded-xl bg-emerald-600 px-5 font-semibold text-white hover:bg-emerald-500' : btnPrimary}
              >
                <Localized value={done ? EN.markedDone : EN.markDone} />
              </button>
              {p.next ? (
                <Link to={englishPaths.part(p.next.id)} className={`${btnSecondary} justify-end text-right`}>
                  <span className="min-w-0 truncate"><Localized value={EN.next} />: <Localized value={p.next.title} /></span> →
                </Link>
              ) : <span />}
            </nav>
          </article>
        </div>
      )}
    </PageShell>
  );
}

/**
 * Above the Done button: before Done, what Done means (only Done lessons count); after Done, how much of the
 * chapter is complete, 3 questions to recall the lesson, and a button to the next one. Nothing here marks anything by itself.
 */
function DonePanel({ part, chapter, progress, done }) {
  if (!done) {
    return <Localized value={EN.markDoneHint} as="p" className="mt-8 rounded-xl bg-slate-50 p-3 text-sm text-slate-700 ring-1 ring-slate-200 dark:bg-slate-800/60 dark:text-slate-200 dark:ring-slate-700" />;
  }
  const parts = chapter?.parts || [];
  const count = parts.filter((x) => progress.parts[x.id]?.completedAt).length;
  const complete = parts.length > 0 && count === parts.length;
  return (
    <div role="status" className="mt-8 rounded-xl bg-emerald-50 p-4 ring-1 ring-emerald-200 dark:bg-emerald-500/10 dark:ring-emerald-500/30">
      <Localized value={complete ? EN.chapterComplete : EN.doneCelebrate(count, parts.length)} as="p" className="font-semibold text-emerald-900 dark:text-emerald-100" />
      {part.itemCount > 0 && <Localized value={EN.recallHint} as="p" className="mt-1 text-sm text-emerald-900 dark:text-emerald-100" />}
      <div className="mt-3 flex flex-wrap gap-3">
        {part.itemCount > 0 && (
          <Link to={englishPaths.practice(part.id, 'recall')} className={btnPrimary}><Localized value={EN.recallStart} /></Link>
        )}
        {complete && <Link to={englishPaths.chapterTest(chapter.id)} className={btnSecondary}><Localized value={EN.chapterTest.start} /></Link>}
        {part.next && (
          <Link to={englishPaths.part(part.next.id)} className={part.itemCount > 0 ? btnSecondary : btnPrimary}>
            <Localized value={EN.goNext} /> →
          </Link>
        )}
      </div>
    </div>
  );
}

/** The chapter's lessons: a sticky side list on wide screens, a fold-out list on phones. */
function PartSidebar({ chapter, currentId, progress }) {
  if (!chapter?.parts?.length) return <div className="hidden lg:block" />;
  const done = chapter.parts.filter((x) => progress.parts[x.id]?.completedAt).length;
  const percent = Math.round((done / chapter.parts.length) * 100);
  const list = (
    <ol className="space-y-1">
      {chapter.parts.map((x, i) => {
        const current = x.id === currentId;
        const isDone = Boolean(progress.parts[x.id]?.completedAt);
        return (
          <li key={x.id}>
            <Link
              to={englishPaths.part(x.id)}
              aria-current={current ? 'page' : undefined}
              className={`flex min-h-10 items-center gap-2 rounded-lg px-2 py-1.5 text-sm ${current ? 'bg-indigo-600 font-semibold text-white' : 'text-slate-700 hover:bg-indigo-50 dark:text-slate-200 dark:hover:bg-slate-800'}`}
            >
              <span aria-hidden="true" className={`grid size-6 shrink-0 place-items-center rounded-full text-xs ${isDone ? 'bg-emerald-500 text-white' : current ? 'bg-white/20' : 'bg-slate-100 dark:bg-slate-800'}`}>{isDone ? '✓' : i + 1}</span>
              <Localized value={x.title} className="min-w-0" />
            </Link>
          </li>
        );
      })}
    </ol>
  );
  const head = (
    <div className="mb-3">
      <Localized value={EN.contents} className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400" />
      <div className="mt-2"><ProgressBar percent={percent} label={EN.percentDone(percent).en} /></div>
    </div>
  );
  return (
    <>
      <details className={`${card} mb-4 p-4 sm:p-4 lg:hidden`}>
        <summary className="flex min-h-10 cursor-pointer items-center justify-between font-semibold text-slate-900 dark:text-white">
          <Localized value={EN.contents} /> <span className="text-sm font-normal text-slate-500">{done}/{chapter.parts.length}</span>
        </summary>
        <div className="mt-3">{list}</div>
      </details>
      <aside className="hidden lg:block">
        <div className={`${card} sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto p-4 sm:p-4`}>
          {head}
          {list}
        </div>
      </aside>
    </>
  );
}

function Rules({ rules }) {
  return (
    <ul className="space-y-3">
      {rules.map((r) => (
        <li key={r.formula} className="rounded-xl bg-indigo-50 p-4 ring-1 ring-indigo-200 dark:bg-indigo-500/10 dark:ring-indigo-500/30">
          <p lang="en" className="font-mono text-base font-bold text-indigo-950 dark:text-indigo-100">{r.formula}</p>
          <Bn className="mt-1 text-[1rem]">{r.note}</Bn>
        </li>
      ))}
    </ul>
  );
}

function Examples({ examples }) {
  const [hide, setHide] = useState(false);
  const [shown, setShown] = useState(() => new Set());
  const reveal = (i) => setShown((s) => new Set(s).add(i));
  const toggle = () => { setHide((h) => !h); setShown(new Set()); };
  return (
    <>
      <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl bg-indigo-50/70 px-3 py-2 dark:bg-indigo-500/10">
        <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-indigo-900 dark:text-indigo-100">
          <input type="checkbox" checked={hide} onChange={toggle} className="size-4 accent-indigo-600" />
          <Localized value={EN.reader.selfTest} />
        </label>
        {hide && <Localized value={EN.reader.selfTestHint} as="span" className="text-xs text-slate-600 dark:text-slate-300" />}
      </div>
      <ol className="space-y-3">
        {examples.map((e, i) => {
          const covered = hide && !shown.has(i);
          return (
            <li key={`${e.en}-${i}`} className="rounded-xl bg-slate-50 p-4 ring-1 ring-slate-200 dark:bg-slate-800/50 dark:ring-slate-700">
              <p className="text-slate-700 dark:text-slate-200">{e.bn}</p>
              {covered ? (
                <button type="button" onClick={() => reveal(i)} className="mt-2 w-full rounded-lg border-2 border-dashed border-indigo-300 px-3 py-2 text-left text-sm font-semibold text-indigo-700 hover:bg-indigo-50 dark:border-indigo-500/40 dark:text-indigo-200 dark:hover:bg-indigo-500/10">
                  👁 <Localized value={EN.reader.tapToShow} />
                </button>
              ) : (
                <>
                  <p lang="en" className="mt-1 text-lg font-semibold text-slate-900 dark:text-white">→ {e.en}<Listen text={e.en} /></p>
                  {e.breakdown && (
                    <ul className="mt-2 flex flex-wrap gap-2" aria-label="Breakdown">
                      {e.breakdown.map(([bn, en, role]) => (
                        <li key={`${bn}-${en}`} className="rounded-lg bg-white px-2 py-1 text-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-700">
                          <span>{bn}</span> = <span lang="en" className="font-semibold">{en}</span>
                          <span lang="en" className="ml-1 text-xs text-indigo-700 dark:text-indigo-300">({role})</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  {e.note && <Bn className="mt-2 text-sm text-slate-600 dark:text-slate-300">{e.note}</Bn>}
                </>
              )}
            </li>
          );
        })}
      </ol>
    </>
  );
}

function Translations({ rows }) {
  return (
    <ol className="space-y-3">
      {rows.map((r, i) => (
        <li key={`${r.en}-${i}`} className="rounded-xl bg-slate-50 p-4 ring-1 ring-slate-200 dark:bg-slate-800/50 dark:ring-slate-700">
          <p className="font-semibold text-slate-900 dark:text-white">{r.bn}</p>
          {r.literal && (
            <p className="mt-1 text-sm text-rose-700 dark:text-rose-300">
              ✗ <Localized value={EN.literal} />: <span lang="en" className="line-through">{r.literal}</span>
            </p>
          )}
          <p className="mt-1 text-emerald-800 dark:text-emerald-300">
            ✓ <Localized value={EN.natural} />: <span lang="en" className="text-lg font-semibold">{r.en}</span><Listen text={r.en} />
          </p>
          {r.note && <Bn className="mt-1 text-sm text-slate-600 dark:text-slate-300">{r.note}</Bn>}
        </li>
      ))}
    </ol>
  );
}

function RightWrong({ rows }) {
  return (
    <ul className="space-y-3">
      {rows.map((r) => (
        <li key={r.wrong} className="rounded-xl p-4 ring-1 ring-slate-200 dark:ring-slate-700">
          <p className="text-rose-700 dark:text-rose-300">
            <span className="font-bold">✗ <Localized value={EN.wrongLabel} />:</span> <span lang="en" className="line-through decoration-rose-400">{r.wrong}</span>
          </p>
          <p className="mt-1 text-emerald-800 dark:text-emerald-300">
            <span className="font-bold">✓ <Localized value={EN.rightLabel} />:</span> <span lang="en" className="font-semibold">{r.right}</span><Listen text={r.right} />
          </p>
          <Bn className="mt-1 text-sm text-slate-700 dark:text-slate-200">{r.why}</Bn>
        </li>
      ))}
    </ul>
  );
}

function Mistakes({ rows }) {
  return (
    <ul className="space-y-3">
      {rows.map((m) => (
        <li key={m.title} className="rounded-xl bg-amber-50 p-4 ring-1 ring-amber-200 dark:bg-amber-500/10 dark:ring-amber-500/30">
          <p className="font-bold text-amber-950 dark:text-amber-100">⚠ {m.title}</p>
          <Bn className="mt-1 text-amber-950 dark:text-amber-100">{m.body}</Bn>
        </li>
      ))}
    </ul>
  );
}
