import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useDataSource } from '../../app/DataSourceContext';
import PageShell from '../../components/navigation/PageShell';
import { Localized } from '../../components/topic-hub/Localized';
import { CardGridSkeleton, LoadError } from '../funnel/FunnelLayout';
import useEnglishProgress from '../../hooks/useEnglishProgress';
import { bnNum } from '../../lib/bookCopy';
import { EN, englishPaths } from '../../lib/englishCopy';
import { LEVELS, nextPassage } from '../../lib/englishReading';
import { btnPrimary, btnSecondary, card, chip, levelTone } from './shared';
import { ItemInput, isAnswered } from './QuizItems';
import EnglishResultView from './EnglishResultView';
import { GrammarAfter, GrammarBefore, GrammarMeter, levelLook, PictureCredit, ReadingPicture } from './ReadingParts';

const T = EN.reading;
const PASSAGE_ID = /^R-\d{2}$/;
const h1 = 'text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white';
const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

/** The timed passages with a signed-in student's results; reloaded after each test. */
function usePassages(reload = 0) {
  const source = useDataSource();
  const { ready, signedIn, progress } = useEnglishProgress();
  const [res, setRes] = useState({ passages: null, error: null });
  useEffect(() => {
    if (!ready) return undefined;
    let live = true;
    source.getEnglishReadingList().then((d) => live && setRes({ passages: d.passages, error: null })).catch((error) => live && setRes({ passages: null, error }));
    return () => { live = false; };
  }, [source, ready, signedIn, reload]);
  return { ...res, signedIn, progress };
}

const Back = ({ to, label }) => (
  <nav aria-label="Breadcrumb" className="text-sm">
    <Link to={to} className="font-semibold text-indigo-700 hover:underline dark:text-indigo-300">← <Localized value={label} /></Link>
  </nav>
);

/** One passage in the list: photo, title, length, how much of its grammar is studied, and earlier results. */
function PassageCard({ passage: p, progress }) {
  return (
    <Link to={englishPaths.readingPassage(p.id)} className={`flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 transition hover:-translate-y-0.5 hover:shadow-md motion-reduce:transition-none dark:bg-slate-900 ${levelLook[p.level].ring}`}>
      <ReadingPicture passage={p} className="h-40" />
      <div className="flex flex-1 flex-col p-4">
        <Localized value={T.levels[p.level]} className={`${chip} self-start ${levelTone[p.level]}`} />
        <Localized value={p.title} as="h3" className="mt-2 flex-1 text-lg font-bold text-slate-900 dark:text-white" />
        <Localized value={T.facts(p)} as="p" className="mt-2 text-sm text-slate-600 dark:text-slate-300" />
        <GrammarMeter passage={p} progress={progress} />
        {p.first && <Localized value={T.first(p.first)} as="p" className="mt-2 text-sm font-semibold text-emerald-800 dark:text-emerald-300" />}
        {p.tries > 1 && <Localized value={T.latest(p.latest)} as="p" className="text-sm text-slate-600 dark:text-slate-300" />}
      </div>
    </Link>
  );
}

/** Timed reading (/english/reading): illustrated passages, easy to exam level. */
export default function EnglishReadingPage() {
  const [reload, setReload] = useState(0);
  const [level, setLevel] = useState(null);
  const { passages, error, progress } = usePassages(reload);
  const next = passages && nextPassage(passages, progress);
  return (
    <PageShell className="max-w-5xl pb-24 pt-4 sm:pt-8">
      <Back to={englishPaths.home()} label={EN.homeTitle} />
      <header className="mt-3 rounded-3xl bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 p-5 text-white shadow-sm sm:p-7">
        <Localized value={T.title} as="h1" className="text-2xl font-extrabold tracking-tight sm:text-3xl" />
        <Localized value={T.sub} as="p" className="mt-1 text-white" />
        {passages && <Localized value={T.doneCount(passages.filter((p) => p.tries).length, passages.length)} as="p" className="mt-3 font-bold" />}
        <Link to={englishPaths.chapter('L6-01')} className="mt-2 inline-block text-sm font-semibold underline underline-offset-4"><Localized value={T.lesson} /> →</Link>
      </header>
      {error && <div className="mt-6"><LoadError error={error} onRetry={() => setReload((n) => n + 1)} /></div>}
      {!error && !passages && <div className="mt-6"><CardGridSkeleton count={6} /></div>}
      {next && !level && (
        <section aria-labelledby="next-story" className="mt-6">
          <h2 id="next-story" className="text-lg font-bold text-slate-900 dark:text-white"><Localized value={T.next} /></h2>
          <div className="mt-3 max-w-md"><PassageCard passage={next} progress={progress} /></div>
        </section>
      )}
      {passages && (
        <>
          <div role="group" aria-label={T.filter.en} className="mt-6 flex flex-wrap gap-2">
            {[null, ...LEVELS].map((l) => (
              <button key={l || 'all'} type="button" aria-pressed={level === l} onClick={() => setLevel(l)} className={`min-h-11 rounded-full px-4 text-sm font-bold ring-1 ${level === l ? 'bg-indigo-600 text-white ring-indigo-600' : 'bg-white text-slate-700 ring-slate-200 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-200 dark:ring-slate-700'}`}>
                <Localized value={l ? T.levels[l] : T.all} />
              </button>
            ))}
          </div>
          {LEVELS.filter((l) => !level || l === level).map((l) => (
            <section key={l} aria-labelledby={`level-${l}`} className="mt-6">
              <h2 id={`level-${l}`} className="text-lg font-bold text-slate-900 dark:text-white"><Localized value={T.levels[l]} /></h2>
              <ul className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {passages.filter((p) => p.level === l).map((p) => <li key={p.id}><PassageCard passage={p} progress={progress} /></li>)}
              </ul>
            </section>
          ))}
        </>
      )}
    </PageShell>
  );
}

/** One passage (/english/reading/:id): Start, read and answer against the clock, then the result with every reason. */
export function EnglishReadingTestPage() {
  const { id } = useParams();
  const source = useDataSource();
  const [reload, setReload] = useState(0);
  const { passages, error: listError, signedIn, progress } = usePassages(reload);
  const [test, setTest] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  useEffect(() => { setTest(null); setError(null); }, [id]);

  const info = passages?.find((p) => p.id === id);
  async function start() {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      setTest(await source.startEnglishReading(id));
      if (typeof window.scrollTo === 'function') window.scrollTo({ top: 0 });
    } catch (e) {
      setError(e);
    } finally {
      setBusy(false);
    }
  }

  return (
    <PageShell className="max-w-6xl pb-24 pt-4 sm:pt-8">
      <Back to={englishPaths.reading()} label={T.title} />
      {(!PASSAGE_ID.test(id || '') || (passages && !info)) && <p role="alert" className={`${card} mt-6`}><Localized value={T.notFound} /></p>}
      {(listError || error) && <div className="mt-6"><LoadError error={error || listError} onRetry={() => (error ? start() : setReload((n) => n + 1))} /></div>}
      {info && <Localized value={info.title} as="h1" className={`mt-3 ${h1}`} />}
      {info && !test && !error && (
        <div className="mt-4 grid items-start gap-6 lg:grid-cols-2">
          <section className={`${card} overflow-hidden`}>
            <ReadingPicture passage={info} eager className="h-52 rounded-xl sm:h-64" />
            <PictureCredit picture={info.picture} />
            <Localized value={T.facts(info)} as="p" className="mt-4 font-semibold text-slate-900 dark:text-white" />
            <Localized value={T.how} as="p" className="mt-2 text-slate-700 dark:text-slate-200" />
            <Localized value={T.ready} as="p" className="mt-1 text-slate-700 dark:text-slate-200" />
            <button type="button" className={`${btnPrimary} mt-4`} disabled={busy} onClick={start}><Localized value={T.start} /></button>
          </section>
          <GrammarBefore passage={info} progress={progress} />
        </div>
      )}
      {info && test && test.id === id && <Test key={test.quizToken} test={test} signedIn={signedIn} progress={progress} onAgain={() => { setTest(null); setReload((n) => n + 1); }} />}
    </PageShell>
  );
}

function Test({ test, signedIn, progress, onAgain }) {
  const source = useDataSource();
  const [startedAt] = useState(() => Date.now());
  const [now, setNow] = useState(startedAt);
  const [answers, setAnswers] = useState({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const topRef = useRef(null);
  const left = Math.max(0, test.minutes * 60 - Math.floor((now - startedAt) / 1000));
  const answered = test.items.filter((it) => isAnswered(it, answers[it.id])).length;

  useEffect(() => {
    if (result) return undefined;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [result]);
  useEffect(() => { if (result) topRef.current?.focus(); }, [result]);

  async function submit() {
    setBusy(true);
    setError(null);
    try {
      const responses = test.items.filter((it) => isAnswered(it, answers[it.id])).map((it) => ({ itemId: it.id, response: answers[it.id] }));
      setResult(await source.submitEnglishQuiz({ quizToken: test.quizToken, responses }));
      if (typeof window.scrollTo === 'function') window.scrollTo({ top: 0 });
    } catch (e) {
      setError(e);
    } finally {
      setBusy(false);
    }
  }

  const passage = (
    <article lang="en" className={`${card} space-y-4 text-lg leading-relaxed text-slate-900 dark:text-slate-100`} aria-label={T.passage.en}>
      <ReadingPicture passage={test} eager className="h-36 rounded-xl sm:h-44" />
      {test.text.map((p) => <p key={p}>{p}</p>)}
    </article>
  );

  if (result) {
    return (
      <div ref={topRef} tabIndex={-1} className="max-w-3xl scroll-mt-24 outline-none">
        <Localized value={T.took(clock(Math.round((result.ms || 0) / 1000)), test.minutes)} as="p" className="mt-3 font-semibold text-slate-700 dark:text-slate-200" />
        <EnglishResultView items={test.items} result={result} signedIn={signedIn} onRetry={onAgain} retryLabel={T.again} backTo={englishPaths.reading()} backLabel={T.others} />
        <GrammarAfter test={test} progress={progress} />
      </div>
    );
  }

  return (
    <>
      <div className="sticky top-16 z-10 mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-xl bg-white/95 px-4 py-2 text-sm font-semibold shadow-sm ring-1 ring-slate-200 dark:bg-slate-900/95 dark:ring-slate-700">
        <span className={left <= 60 ? 'text-rose-700 dark:text-rose-300' : 'text-slate-800 dark:text-slate-100'}>
          <Localized value={T.left} />: <span role="timer" className="tabular-nums"><Localized value={{ en: clock(left), bn: bnNum(clock(left)) }} /></span>
        </span>
        <Localized value={EN.quiz.answered(answered, test.items.length)} className="text-slate-600 dark:text-slate-300" />
        {left === 0 && <Localized value={T.over} as="p" role="status" className="w-full text-amber-800 dark:text-amber-200" />}
      </div>
      <div className="mt-4 grid items-start gap-6 lg:grid-cols-2">
        <div className="lg:sticky lg:top-32 lg:max-h-[calc(100vh-9rem)] lg:overflow-y-auto">{passage}</div>
        <section aria-labelledby="reading-q">
          <h2 id="reading-q" className="text-lg font-bold text-slate-900 dark:text-white"><Localized value={T.questions} /></h2>
          <ol className="mt-3 space-y-4">
            {test.items.map((it, i) => (
              <li key={it.id} className={card}>
                <Localized value={EN.quiz.questionOf(i + 1, test.items.length)} as="p" className="mb-2 text-sm font-semibold text-slate-500 dark:text-slate-400" />
                <ItemInput item={it} value={answers[it.id]} onChange={(v) => setAnswers((a) => ({ ...a, [it.id]: v }))} disabled={busy} />
              </li>
            ))}
          </ol>
          {error && <div className="mt-4"><LoadError error={error} onRetry={submit} /></div>}
          {answered < test.items.length && <Localized value={EN.quiz.unansweredWarn(test.items.length - answered)} as="p" className="mt-4 text-sm text-amber-800 dark:text-amber-200" />}
          <button type="button" className={`${answered < test.items.length ? btnSecondary : btnPrimary} mt-4`} disabled={busy} onClick={submit}><Localized value={busy ? EN.quiz.submitting : EN.quiz.submit} /></button>
        </section>
      </div>
    </>
  );
}
