import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useOptionalAuth } from '../../app/AuthContext';
import { useDataSource } from '../../app/DataSourceContext';
import PageShell from '../../components/navigation/PageShell';
import { Localized } from '../../components/topic-hub/Localized';
import { CardGridSkeleton, LoadError } from '../funnel/FunnelLayout';
import useWritingDraft from '../../hooks/useWritingDraft';
import { EN, englishPaths } from '../../lib/englishCopy';
import { countWords, hasText } from '../../lib/englishWriting';
import { btnPrimary, btnSecondary, card, chip } from './shared';
import { Boxes, emptyAnswers, Prompt } from './EnglishWritingTaskPage';
import WritingResult from './WritingResult';

const P = EN.path;
const ID = /^X-[CMP]\d$/;
const h2 = 'text-lg font-bold text-slate-900 dark:text-white';

// The clock and the chosen question stay in this browser; the answers themselves are saved as drafts.
const keyOf = (userId, id) => `edtech:english:paper:${userId || 'guest'}:${id}`;
function readRun(userId, id) {
  try { return JSON.parse(localStorage.getItem(keyOf(userId, id))) || null; } catch { return null; }
}
function writeRun(userId, id, run) {
  try {
    if (run) localStorage.setItem(keyOf(userId, id), JSON.stringify(run));
    else localStorage.removeItem(keyOf(userId, id));
  } catch { /* private mode: only for this visit */ }
}

/** A full practice paper (/english/write/paper/:id): all questions with one clock, handed in together. */
export default function EnglishWritingPaperPage() {
  const { id } = useParams();
  const source = useDataSource();
  const auth = useOptionalAuth();
  const userId = auth?.user?.id || null;
  const authReady = !auth || auth.status === 'ready';
  const valid = ID.test(id || '');
  const [res, setRes] = useState({ paper: null, error: null });
  const [round, setRound] = useState(0);

  useEffect(() => {
    if (!valid || !authReady) return undefined;
    let live = true;
    setRes({ paper: null, error: null });
    if (typeof window.scrollTo === 'function') window.scrollTo({ top: 0 });
    source.getEnglishWritingPaper(id).then((paper) => live && setRes({ paper, error: null })).catch((error) => live && setRes({ paper: null, error }));
    return () => { live = false; };
  }, [source, id, valid, authReady, userId, round]);

  const missing = !valid || res.error?.status === 404;
  return (
    <PageShell className="max-w-3xl pb-24 pt-4 sm:pt-8">
      <nav aria-label="Breadcrumb" className="text-sm">
        <Link to={englishPaths.writingPath()} className="font-semibold text-indigo-700 hover:underline dark:text-indigo-300">← <Localized value={P.back} /></Link>
      </nav>
      {missing && <p role="alert" className={`${card} mt-6`}><Localized value={P.paperNotFound} /></p>}
      {!missing && res.error && <div className="mt-6"><LoadError error={res.error} onRetry={() => setRound((r) => r + 1)} /></div>}
      {!missing && !res.error && !res.paper && <div className="mt-6"><CardGridSkeleton count={2} height="h-40" /></div>}
      {res.paper && res.paper.id === id && <Paper key={`${id}:${userId}:${round}`} paper={res.paper} userId={userId} source={source} onAgain={() => setRound((r) => r + 1)} />}
    </PageShell>
  );
}

function Paper({ paper, userId, source, onAgain }) {
  const [run, setRun] = useState(() => readRun(userId, paper.id));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [results, setResults] = useState({}); // task id → result, kept while a failed hand-in is tried again
  const [taken, setTaken] = useState(null);
  const drafts = useRef(new Map());
  const topRef = useRef(null);
  const [written, setWritten] = useState({});
  const chosen = (i) => paper.sections[i].tasks[run?.choice?.[i] || 0];

  const save = (next) => { setRun(next); writeRun(userId, paper.id, next); };
  const register = useCallback((id, d) => {
    drafts.current.set(id, d);
    const has = hasText(d.answers);
    setWritten((w) => (w[id] === has ? w : { ...w, [id]: has }));
  }, []);

  useEffect(() => { if (taken !== null) topRef.current?.focus(); }, [taken]);

  async function handIn() {
    if (busy) return;
    setBusy(true);
    setError(null);
    const minutes = Math.max(1, Math.round((Date.now() - run.at) / 60000));
    const got = { ...results };
    try {
      for (let i = 0; i < paper.sections.length; i += 1) {
        const task = chosen(i);
        const d = drafts.current.get(task.id);
        if (got[task.id] || !d || !hasText(d.answers)) continue;
        // One after another: a slow connection must not lose an answer.
        got[task.id] = { ...(await source.submitEnglishWriting({ id: task.id, answers: d.answers, help: 4, ms: Math.round(d.ms) })), answers: d.answers };
        d.finish();
        setResults({ ...got });
      }
      writeRun(userId, paper.id, null);
      setTaken(minutes);
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  }

  const header = (
    <header className="mt-3">
      <Localized value={paper.title} as="h1" className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white" />
      <Localized value={P.paperFacts({ ...paper, sections: paper.sections.length })} as="p" className="mt-1 text-sm font-semibold text-slate-600 dark:text-slate-300" />
    </header>
  );

  if (taken !== null) {
    return (
      <>
        {header}
        <div ref={topRef} tabIndex={-1} className="mt-6 space-y-4 outline-none">
          <section className={card} aria-labelledby="paper-result">
            <Localized value={P.paperResult} as="h2" id="paper-result" className={h2} />
            <Localized value={P.paperTime(taken, paper.minutes)} as="p" className="mt-1 text-slate-800 dark:text-slate-100" />
            <ul className="mt-3 divide-y divide-slate-200 dark:divide-slate-800">
              {paper.sections.map((s, i) => {
                const r = results[chosen(i).id];
                return (
                  <li key={i} className="flex flex-wrap items-center justify-between gap-2 py-2">
                    <span className="font-semibold text-slate-900 dark:text-white"><Localized value={P.question(i + 1)} />: <Localized value={P.kinds[chosen(i).kind]} /> <span className="font-normal text-slate-500 dark:text-slate-400">(<Localized value={P.marks(s.marks)} />)</span></span>
                    <Localized value={r ? P.of(r.done, r.total) : P.notAnswered} className={r ? 'font-semibold text-indigo-700 dark:text-indigo-300' : 'text-rose-700 dark:text-rose-300'} />
                  </li>
                );
              })}
            </ul>
            <Localized value={P.paperEstimate} as="p" className="mt-3 text-sm text-slate-600 dark:text-slate-300" />
          </section>
          {paper.sections.map((s, i) => results[chosen(i).id] && (
            <details key={i}>
              <summary className={`${card} min-h-11 cursor-pointer font-bold text-indigo-700 dark:text-indigo-300`}><Localized value={P.question(i + 1)} />: <Localized value={P.see} /></summary>
              <WritingResult task={chosen(i)} result={results[chosen(i).id]} source={source} />
            </details>
          ))}
          <button type="button" className={btnSecondary} onClick={onAgain}><Localized value={P.startOver} /></button>
        </div>
      </>
    );
  }

  if (!run) {
    return (
      <>
        {header}
        <section className={`${card} mt-6 space-y-4`}>
          <ol className="space-y-2">
            {paper.sections.map((s, i) => (
              <li key={i} className="flex flex-wrap justify-between gap-2 text-slate-900 dark:text-slate-100">
                <span className="font-semibold"><Localized value={P.question(i + 1)} />: {s.tasks.map((x, k) => <span key={x.id}>{k > 0 && ' / '}<Localized value={P.kinds[x.kind]} /></span>)}</span>
                <span className="text-sm text-slate-600 dark:text-slate-300"><Localized value={P.marks(s.marks)} /> · <Localized value={P.minutes(s.minutes)} /></span>
              </li>
            ))}
          </ol>
          <p lang="bn" className="text-sm text-slate-600 dark:text-slate-300">{paper.note_bn}</p>
          <Localized value={P.paperRules} as="p" className="text-sm text-slate-600 dark:text-slate-300" />
          <button type="button" className={btnPrimary} onClick={() => save({ at: Date.now(), choice: {} })}><Localized value={P.paperStart} /></button>
        </section>
      </>
    );
  }

  const answered = paper.sections.filter((_, i) => written[chosen(i).id] || results[chosen(i).id]).length;
  return (
    <>
      {header}
      <div className="sticky top-16 z-10 mt-4 flex items-center justify-between gap-3 rounded-xl bg-white/95 px-4 py-2 shadow ring-1 ring-slate-200 dark:bg-slate-900/95 dark:ring-slate-700">
        <Clock at={run.at} minutes={paper.minutes} />
        <Localized value={P.paperDone(answered, paper.sections.length)} className="text-sm text-slate-600 dark:text-slate-300" />
      </div>
      {paper.sections.map((s, i) => (
        <section key={i} className="mt-8" aria-labelledby={`q-${i}`}>
          <p className="flex flex-wrap items-center gap-2">
            <Localized value={P.question(i + 1)} as="span" id={`q-${i}`} className="text-xl font-bold text-slate-900 dark:text-white" />
            <span className={`${chip} bg-indigo-100 text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-200`}><Localized value={P.marks(s.marks)} /></span>
            <span className="text-sm text-slate-500 dark:text-slate-400"><Localized value={P.minutes(s.minutes)} /></span>
          </p>
          {s.tasks.length > 1 && (
            <fieldset className="mt-2" disabled={Boolean(results[chosen(i).id])}>
              <legend className="text-sm font-semibold text-slate-700 dark:text-slate-200"><Localized value={P.chooseOne} /></legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {s.tasks.map((x, k) => (
                  <button key={x.id} type="button" aria-pressed={x === chosen(i)} onClick={() => save({ ...run, choice: { ...run.choice, [i]: k } })} className={`${chip} min-h-9 px-3 text-sm ring-1 ${x === chosen(i) ? 'bg-indigo-600 text-white ring-indigo-600' : 'bg-white text-slate-700 ring-slate-300 dark:bg-slate-900 dark:text-slate-200 dark:ring-slate-700'}`}><Localized value={P.kinds[x.kind]} /></button>
                ))}
              </div>
            </fieldset>
          )}
          <Answer key={chosen(i).id} task={chosen(i)} userId={userId} source={source} onDraft={register} />
        </section>
      ))}
      <div className={`${card} mt-8 space-y-3`}>
        <Localized value={P.paperDone(answered, paper.sections.length)} as="p" className="font-semibold text-slate-900 dark:text-white" />
        <Localized value={EN.write.privacy} as="p" className="text-xs text-slate-500 dark:text-slate-400" />
        <div className="flex flex-wrap gap-2">
          <button type="button" className={btnPrimary} disabled={busy || !answered} onClick={handIn}><Localized value={busy ? P.checking : P.handInPaper} /></button>
          <button type="button" className={btnSecondary} onClick={() => save({ ...run, at: Date.now() })}><Localized value={P.paperRestart} /></button>
        </div>
        {error && <LoadError error={error} onRetry={handIn} />}
      </div>
    </>
  );
}

function Clock({ at, minutes }) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 10_000);
    return () => clearInterval(id);
  }, [at]);
  const left = Math.ceil(minutes - (now - at) / 60000);
  return <span role="timer" className={`text-lg font-bold ${left < 0 ? 'text-rose-700 dark:text-rose-300' : 'text-slate-900 dark:text-white'}`}>⏱ <Localized value={left >= 0 ? P.timeLeft(left) : P.timeOver(-left)} /></span>;
}

/** One question with its own saved draft. */
function Answer({ task: t, userId, source, onDraft }) {
  const d = useWritingDraft({ source, userId, task: t, empty: emptyAnswers(t) });
  useEffect(() => { onDraft(t.id, d); });
  return (
    <>
      {t.kind !== 'usage' && <Prompt task={t} help={4} exam />}
      <div className={`${card} mt-4 space-y-4`}>
        <Boxes task={t} answers={d.answers} onChange={(answers) => d.change({ answers })} />
        <p className="flex flex-wrap justify-between gap-2 text-sm text-slate-600 dark:text-slate-300">
          {t.kind !== 'usage' ? <Localized value={P.wordCount(countWords(d.answers.text), t.words)} /> : <span />}
          <span aria-live="polite" className="text-xs">{d.saved !== 'idle' && <Localized value={P.saved[d.saved]} />}</span>
        </p>
      </div>
    </>
  );
}
