import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useDataSource } from '../../app/DataSourceContext';
import PageShell from '../../components/navigation/PageShell';
import { Localized } from '../../components/topic-hub/Localized';
import { CardGridSkeleton, LoadError } from '../funnel/FunnelLayout';
import { ProgressBar } from '../learn/BookHomePage';
import { useResource } from '../../hooks/useResource';
import useEnglishProgress from '../../hooks/useEnglishProgress';
import { EN, englishPaths } from '../../lib/englishCopy';
import useParagraphProgress from '../../hooks/useParagraphProgress';
import { paragraphStatus, recordCheck, resetParagraph } from '../../lib/englishParagraphs';
import { btnPrimary, btnSecondary, card, chip, levelTone } from './shared';
import { WriteResult } from './EnglishWritePage';

const P_ID = /^P-[EMHXT]\d{2}$/;
const field = 'mt-1 block w-full rounded-xl border-0 bg-white p-3 text-base text-slate-900 ring-1 ring-slate-300 focus:ring-2 focus:ring-indigo-500 dark:bg-slate-800 dark:text-white dark:ring-slate-700';
const verdictTone = {
  correct: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200',
  close: 'bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-100',
  wrong: 'bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-200',
  shown: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200',
};

/**
 * One practice paragraph (/english/write/p/:id), open to everyone: 1) read the whole Bengali paragraph with word
 * help; 2) translate it sentence by sentence — each answer is checked on the server WITHOUT AI and explained in
 * Bengali (word diff, mistakes, the correct answer, a lesson to read); signed-in students may ask the AI for a deeper
 * check; 3) the result: first-try score, the whole paragraph in English, redo the wrong ones. Progress stays in the
 * browser (lib/englishParagraphs.js).
 */
export default function EnglishParagraphPage() {
  const { id } = useParams();
  const source = useDataSource();
  const valid = P_ID.test(id || '');
  const res = useResource(valid ? `english:paragraph:${id}` : null, () => source.getEnglishParagraph(id));
  const p = res.status === 'ready' ? res.data : null;
  const [all, setAll] = useParagraphProgress();
  const entry = all[id];
  const status = p ? paragraphStatus(entry, p.count) : null;
  const [reading, setReading] = useState(true);
  const [round, setRound] = useState(0);

  // A paragraph already started opens straight at the practice.
  useEffect(() => {
    if (p && status?.answered) setReading(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p?.id, Boolean(status?.answered)]);
  useEffect(() => {
    if (typeof window.scrollTo === 'function') window.scrollTo({ top: 0 });
  }, [id]);

  const percent = p ? Math.round(((status.answered || 0) / p.count) * 100) : 0;

  return (
    <PageShell className="max-w-3xl pb-24 pt-4 sm:pt-8">
      <nav aria-label="Breadcrumb" className="text-sm">
        <Link to={`${englishPaths.write()}#paragraphs`} className="font-semibold text-indigo-700 hover:underline dark:text-indigo-300">← <Localized value={EN.para.back} /></Link>
      </nav>
      {(!valid || res.error?.status === 404) && <p role="alert" className={`${card} mt-6`}><Localized value={EN.para.notFound} /></p>}
      {valid && res.status === 'error' && res.error?.status !== 404 && <div className="mt-6"><LoadError error={res.error} onRetry={res.retry} /></div>}
      {valid && res.status === 'loading' && <div className="mt-6"><CardGridSkeleton count={2} height="h-40" /></div>}

      {p && (
        <>
          <header className="mt-3">
            <p className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wide text-indigo-700 dark:text-indigo-300">
              <Localized value={EN.para.levels[p.level]} className={`${chip} normal-case ${levelTone[p.level]}`} />
              <Localized value={p.topic} className="normal-case" />
              <span aria-hidden="true">·</span>
              <Localized value={EN.para.sentences(p.count)} className="normal-case" />
            </p>
            <Localized value={p.title} as="h1" className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white" />
            <div className="mt-3">
              <Localized value={EN.para.progress(status.answered, p.count)} className="text-sm font-semibold text-slate-600 dark:text-slate-300" />
              <div className="mt-1"><ProgressBar percent={percent} label={`${percent}%`} /></div>
            </div>
          </header>

          <p className="mt-4 text-sm"><Link to={englishPaths.writingTask(p.id)} className="font-semibold text-indigo-700 hover:underline dark:text-indigo-300">📝 <Localized value={EN.para.whole} /> →</Link></p>

          <ReadStep p={p} open={reading} onStart={() => setReading(false)} onReopen={() => setReading(true)} />

          {!reading && (
            <section className="mt-6" aria-labelledby="para-write">
              <Localized value={EN.para.stepWrite} as="h2" id="para-write" className="text-xl font-bold text-slate-900 dark:text-white" />
              <Localized value={EN.para.aiNote} as="p" className="mt-1 text-sm text-slate-600 dark:text-slate-300" />
              <ol className="mt-4 space-y-4">
                {p.sentences.map((s) => (
                  <li key={`${p.id}-${s.index}-${round}`}>
                    <SentenceCard paragraph={p} sentence={s} result={entry?.results?.[s.index]} onChecked={(verdict) => setAll((a) => recordCheck(a, p.id, p.count, s.index, verdict))} />
                  </li>
                ))}
              </ol>
            </section>
          )}

          {status.finished && (
            <ResultStep
              p={p}
              status={status}
              onRedo={() => {
                setAll((a) => resetParagraph(a, p.id, status.wrong));
                setRound((r) => r + 1);
              }}
              onRestart={() => {
                setAll((a) => resetParagraph(a, p.id));
                setRound((r) => r + 1);
                setReading(true);
              }}
            />
          )}
        </>
      )}
    </PageShell>
  );
}

function ReadStep({ p, open, onStart, onReopen }) {
  if (!open) {
    return (
      <button type="button" onClick={onReopen} className={`${card} mt-6 flex w-full min-h-12 items-center justify-between text-left font-semibold text-slate-900 dark:text-white`}>
        <Localized value={EN.para.stepRead} /> <span aria-hidden="true">▾</span>
      </button>
    );
  }
  return (
    <section className={`${card} mt-6`} aria-labelledby="para-read">
      <Localized value={EN.para.stepRead} as="h2" id="para-read" className="text-xl font-bold text-slate-900 dark:text-white" />
      <Localized value={EN.para.stepReadHint} as="p" className="mt-1 text-sm text-slate-600 dark:text-slate-300" />
      <p lang="bn" className="mt-4 rounded-xl bg-amber-50/70 p-4 text-lg leading-loose text-slate-900 ring-1 ring-amber-200 dark:bg-amber-500/10 dark:text-slate-100 dark:ring-amber-500/30">
        {p.sentences.map((s) => s.bn).join(' ')}
      </p>
      {p.words.length > 0 && (
        <div className="mt-4">
          <Localized value={EN.para.wordHelp} as="h3" className="text-sm font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400" />
          <ul className="mt-2 flex flex-wrap gap-2">
            {p.words.map((w) => (
              <li key={w.bn} className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-800 dark:bg-slate-800 dark:text-slate-100">
                <span lang="bn">{w.bn}</span> <span aria-hidden="true">→</span> <span lang="en" className="font-semibold">{w.en}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      <button type="button" className={`${btnPrimary} mt-5`} onClick={onStart}><Localized value={EN.para.startPractice} /></button>
    </section>
  );
}

/** One Bengali sentence to translate: check (no AI), hint, show answer, and an optional AI check when signed in. */
function SentenceCard({ paragraph, sentence, result, onChecked }) {
  const source = useDataSource();
  const { signedIn } = useEnglishProgress();
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [check, setCheck] = useState(null);
  const [attempts, setAttempts] = useState(0);
  const [hint, setHint] = useState(false);
  const [ai, setAi] = useState({ busy: false, result: null, error: null });
  const resultRef = useRef(null);

  async function submit(e) {
    e.preventDefault();
    if (busy || !text.trim()) return;
    setBusy(true);
    setError(null);
    setAi({ busy: false, result: null, error: null });
    try {
      const r = await source.checkEnglishParagraph(paragraph.id, { index: sentence.index, text: text.trim() });
      setCheck(r);
      setAttempts((n) => n + 1);
      onChecked(r.verdict);
      setTimeout(() => resultRef.current?.focus(), 0);
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  }

  async function reveal() {
    if (busy) return;
    setBusy(true);
    try {
      const r = await source.checkEnglishParagraph(paragraph.id, { index: sentence.index, text: '' });
      setCheck({ ...r, verdict: 'shown', mistakes: [], diff: [] });
      onChecked('shown');
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  }

  async function askAi() {
    setAi({ busy: true, result: null, error: null });
    try {
      setAi({ busy: false, result: await source.analyzeEnglishWriting({ mode: 'translate', task: sentence.bn, text: text.trim(), deep: true }), error: null });
    } catch (err) {
      setAi({ busy: false, result: null, error: err });
    }
  }

  const doneBefore = !check && result;
  const tone = result?.right ? 'ring-emerald-300 dark:ring-emerald-500/40' : '';
  return (
    <div className={`${card} ${tone}`}>
      <div className="flex items-start gap-3">
        <span aria-hidden="true" className={`grid size-8 shrink-0 place-items-center rounded-full text-sm font-bold ${result?.right ? 'bg-emerald-600 text-white' : 'bg-indigo-100 text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-200'}`}>
          {result?.right ? '✓' : sentence.index + 1}
        </span>
        <p lang="bn" className="text-lg font-semibold leading-relaxed text-slate-900 dark:text-white">{sentence.bn}</p>
      </div>

      {doneBefore && result.first && (
        <p className="mt-2 text-sm"><Localized value={EN.para.verdict[result.right ? 'correct' : result.first]} className={`${chip} ${verdictTone[result.right ? 'correct' : result.first]}`} /></p>
      )}

      <form onSubmit={submit} className="mt-3">
        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
          <Localized value={EN.para.yourEnglish} />
          <textarea lang="en" rows={2} maxLength={500} value={text} onChange={(e) => setText(e.target.value)} placeholder={EN.para.placeholder.en} spellCheck={false} className={field} />
        </label>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="submit" className={btnPrimary} disabled={busy || !text.trim()}><Localized value={busy ? EN.para.checking : EN.para.check} /></button>
          <button type="button" className={btnSecondary} aria-expanded={hint} onClick={() => setHint((h) => !h)}>💡 <Localized value={EN.para.hint} /></button>
          {attempts > 0 && check?.verdict !== 'correct' && check?.verdict !== 'shown' && (
            <button type="button" className={btnSecondary} onClick={reveal} disabled={busy}><Localized value={EN.para.showAnswer} /></button>
          )}
        </div>
        {hint && <p lang="bn" className="mt-2 rounded-lg bg-sky-50 p-2 text-sm text-sky-900 ring-1 ring-sky-200 dark:bg-sky-500/10 dark:text-sky-100 dark:ring-sky-500/30">{sentence.hint_bn}</p>}
      </form>

      {error && <div className="mt-3"><LoadError error={error} onRetry={() => setError(null)} /></div>}

      {check && (
        <div ref={resultRef} tabIndex={-1} className="mt-4 space-y-3 outline-none" aria-live="polite">
          <div className="flex flex-wrap items-center gap-2">
            <Localized value={EN.para.verdict[check.verdict]} className={`${chip} text-sm ${verdictTone[check.verdict]}`} />
            {attempts > 1 && <Localized value={EN.para.attempts(attempts)} className="text-xs text-slate-500 dark:text-slate-400" />}
          </div>

          {check.diff?.length > 0 && check.verdict !== 'correct' && (
            <div>
              <p className="text-sm font-semibold text-slate-600 dark:text-slate-300"><Localized value={EN.para.diffTitle} /> <Localized value={EN.para.diffLegend} className="font-normal text-slate-500" /></p>
              <p lang="en" className="mt-1 flex flex-wrap gap-x-1.5 gap-y-1 text-lg">
                {check.diff.map((d, i) => (
                  d.op === 'same' ? <span key={i} className="text-slate-800 dark:text-slate-100">{d.word}</span>
                    : d.op === 'missing' ? <ins key={i} className="rounded bg-emerald-100 px-1 font-semibold text-emerald-800 no-underline dark:bg-emerald-500/25 dark:text-emerald-100">+{d.word}</ins>
                      : <del key={i} className="rounded bg-rose-100 px-1 text-rose-800 dark:bg-rose-500/25 dark:text-rose-100">{d.word}</del>
                ))}
              </p>
            </div>
          )}

          {check.mistakes?.length > 0 && (
            <div>
              <Localized value={EN.para.mistakes} as="h3" className="text-sm font-bold text-slate-900 dark:text-white" />
              <ol className="mt-1 list-decimal space-y-1.5 pl-5 text-slate-800 dark:text-slate-100">
                {check.mistakes.map((m, i) => (
                  <li key={i} lang="bn">
                    {(m.wrong || m.right) && (
                      <span lang="en" className="mr-1 font-semibold">
                        {m.wrong && <del className="text-rose-700 dark:text-rose-300">{m.wrong}</del>}
                        {m.wrong && m.right && ' → '}
                        {m.right && <span className="text-emerald-700 dark:text-emerald-300">{m.right}</span>}
                      </span>
                    )}
                    {m.explain_bn}
                  </li>
                ))}
              </ol>
            </div>
          )}

          {check.tips?.length > 0 && (
            <div>
              <Localized value={EN.para.tips} as="h3" className="text-sm font-bold text-slate-900 dark:text-white" />
              <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-slate-700 dark:text-slate-200">
                {check.tips.map((t, i) => <li key={i} lang="bn">{t.explain_bn}</li>)}
              </ul>
            </div>
          )}

          {(check.verdict !== 'wrong' || attempts >= 2) && (
            <div className="rounded-xl bg-emerald-50 p-3 ring-1 ring-emerald-200 dark:bg-emerald-500/10 dark:ring-emerald-500/30">
              <Localized value={EN.para.correctWay} as="p" className="text-xs font-bold uppercase tracking-wide text-emerald-800 dark:text-emerald-200" />
              <p lang="en" className="text-lg font-semibold text-emerald-950 dark:text-emerald-50">{check.verdict === 'correct' ? check.answer : check.model}</p>
              {check.alternatives?.length > 0 && (
                <>
                  <Localized value={EN.para.otherWays} as="p" className="mt-2 text-xs font-bold uppercase tracking-wide text-emerald-800 dark:text-emerald-200" />
                  <ul lang="en" className="list-disc pl-5 text-emerald-950 dark:text-emerald-50">
                    {[check.model, ...check.alternatives].filter((a) => a !== (check.verdict === 'correct' ? check.answer : check.model)).map((a) => <li key={a}>{a}</li>)}
                  </ul>
                </>
              )}
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            {check.verdict !== 'correct' && check.verdict !== 'shown' && (
              <button type="button" className={btnSecondary} onClick={() => { setCheck(null); }}><Localized value={EN.para.tryAgain} /></button>
            )}
            {check.lesson && check.verdict !== 'correct' && (
              <Link to={englishPaths.part(check.lesson.partId)} className={btnSecondary}>📖 <Localized value={EN.para.readLesson} /></Link>
            )}
            {signedIn && text.trim() && check.verdict !== 'correct' && check.verdict !== 'shown' && !ai.result && (
              <button type="button" className={btnSecondary} onClick={askAi} disabled={ai.busy} title={EN.write.deepHint.en}>
                ✨ <Localized value={ai.busy ? EN.write.checking : EN.write.deepCheck} />
              </button>
            )}
          </div>
          {ai.error && <LoadError error={ai.error} onRetry={askAi} />}
          {ai.result && <WriteResult result={ai.result} />}
        </div>
      )}
    </div>
  );
}

function ResultStep({ p, status, onRedo, onRestart }) {
  const source = useDataSource();
  const model = useResource(`english:paragraph-model:${p.id}`, () => source.getEnglishParagraphModel(p.id));
  const percent = useMemo(() => Math.round((status.firstRight / p.count) * 100), [status.firstRight, p.count]);
  return (
    <section className={`${card} mt-8 ring-2 ring-indigo-200 dark:ring-indigo-500/40`} aria-labelledby="para-result">
      <Localized value={EN.para.stepDone} as="h2" id="para-result" className="text-xl font-bold text-slate-900 dark:text-white" />
      <p className="mt-2 text-3xl font-extrabold text-indigo-700 dark:text-indigo-300">{percent}%</p>
      <Localized value={EN.para.score(status.firstRight, p.count)} as="p" className="text-slate-700 dark:text-slate-200" />
      {model.data && (
        <div className="mt-4">
          <Localized value={EN.para.fullParagraph} as="h3" className="text-sm font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400" />
          <p lang="en" className="mt-1 rounded-xl bg-slate-50 p-4 text-lg leading-relaxed text-slate-900 ring-1 ring-slate-200 dark:bg-slate-800/60 dark:text-slate-100 dark:ring-slate-700">{model.data.en}</p>
        </div>
      )}
      <div className="mt-4 flex flex-wrap gap-2">
        {status.wrong.length > 0 && <button type="button" className={btnPrimary} onClick={onRedo}><Localized value={EN.para.redoWrong} /></button>}
        <button type="button" className={btnSecondary} onClick={onRestart}><Localized value={EN.para.restart} /></button>
        {p.next && <Link to={englishPaths.paragraph(p.next.id)} className={status.wrong.length ? btnSecondary : btnPrimary}><Localized value={EN.para.nextParagraph} />: <Localized value={p.next.title} /> →</Link>}
      </div>
    </section>
  );
}
