import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDataSource } from '../../app/DataSourceContext';
import PageShell from '../../components/navigation/PageShell';
import { Localized } from '../../components/topic-hub/Localized';
import { LoadError } from '../funnel/FunnelLayout';
import useEnglishProgress from '../../hooks/useEnglishProgress';
import { useResource } from '../../hooks/useResource';
import useParagraphProgress from '../../hooks/useParagraphProgress';
import { paragraphStatus } from '../../lib/englishParagraphs';
import { EN, englishPaths } from '../../lib/englishCopy';
import { btnPrimary, btnSecondary, card, chip, levelTone } from './shared';

const MODES = ['sentence', 'translate', 'paragraph'];
const MAX = { sentence: 1500, translate: 1500, paragraph: 3000 };
const label = 'block text-sm font-semibold text-slate-700 dark:text-slate-200';
const field = 'mt-1 block w-full rounded-xl border-0 bg-white p-3 text-base text-slate-900 ring-1 ring-slate-300 focus:ring-2 focus:ring-indigo-500 dark:bg-slate-800 dark:text-white dark:ring-slate-700';

/**
 * Sentence Builder (/english/write, signed in). The student writes a sentence, a translation of a Bengali sentence,
 * or a short answer; the server checks it (AI on the free quota, else the basic rules check) and the page shows the
 * mistakes in place, the corrected text, a Bengali explanation for each mistake, how to build the sentence, other
 * correct ways, practice and lessons to read. Below: progress and recent writing.
 */
export default function EnglishWritePage() {
  const source = useDataSource();
  const { signedIn, ready } = useEnglishProgress();
  const [mode, setMode] = useState('sentence');
  const [task, setTask] = useState('');
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const [progress, setProgress] = useState({ stats: null, history: null, error: null });
  const resultRef = useRef(null);

  const loadProgress = useCallback(() => {
    Promise.all([source.getEnglishWriteStats(), source.getEnglishWriteHistory()])
      .then(([stats, history]) => setProgress({ stats, history, error: null }))
      .catch((e) => setProgress((p) => ({ ...p, error: e })));
  }, [source]);

  useEffect(() => {
    if (ready && signedIn) loadProgress();
  }, [ready, signedIn, loadProgress]);

  useEffect(() => {
    if (result) resultRef.current?.focus();
  }, [result]);

  const tooLong = text.trim().length > MAX[mode];
  const canCheck = !busy && text.trim().length >= 2 && !tooLong && (mode !== 'translate' || task.trim().length > 0);

  // First the free rules check (no AI); the AI is called only when the student asks for a deeper check.
  async function run(deep) {
    setBusy(true);
    setError(null);
    try {
      const body = { mode, text: text.trim(), deep, ...(task.trim() && mode !== 'sentence' && { task: task.trim() }) };
      setResult(await source.analyzeEnglishWriting(body));
      loadProgress();
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  }

  function check(e) {
    e.preventDefault();
    if (canCheck) run(false);
  }

  async function open(id) {
    setError(null);
    try {
      const r = await source.getEnglishWriting(id);
      if (MODES.includes(r.mode)) { // a writing-path text is only shown, not put in the box
        setMode(r.mode);
        setTask(r.task || '');
        setText(r.text);
      }
      setResult(r);
    } catch (err) {
      setError(err);
    }
  }

  return (
    <PageShell className="max-w-3xl pb-24 pt-4 sm:pt-8">
      <nav aria-label="Breadcrumb" className="text-sm">
        <Link to={englishPaths.home()} className="font-semibold text-indigo-700 hover:underline dark:text-indigo-300">
          ← <Localized value={EN.nav} />
        </Link>
      </nav>
      <header className="mt-3">
        <Localized value={EN.write.title} as="h1" className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white" />
        <Localized value={EN.write.sub} as="p" className="mt-1 text-slate-600 dark:text-slate-300" />
        <a href="#paragraphs" className="mt-3 inline-flex min-h-10 items-center gap-1 rounded-full bg-indigo-50 px-4 text-sm font-semibold text-indigo-800 ring-1 ring-indigo-200 hover:bg-indigo-100 dark:bg-indigo-500/10 dark:text-indigo-200 dark:ring-indigo-500/30">
          📖 <Localized value={EN.para.sectionTitle} /> ↓
        </a>{' '}
        <Link to={englishPaths.writingPath()} className="mt-3 inline-flex min-h-10 items-center gap-1 rounded-full bg-sky-50 px-4 text-sm font-semibold text-sky-900 ring-1 ring-sky-200 hover:bg-sky-100 dark:bg-sky-500/10 dark:text-sky-100 dark:ring-sky-500/30">
          📝 <Localized value={EN.path.title} /> →
        </Link>
      </header>

      {ready && !signedIn && (
        <div className={`${card} mt-6`}>
          <Localized value={EN.write.signIn} as="p" className="text-slate-800 dark:text-slate-100" />
          <Link to={`/login?next=${encodeURIComponent(englishPaths.write())}`} className={`${btnPrimary} mt-4`}><Localized value={EN.quiz.logIn} /></Link>
        </div>
      )}

      {signedIn && (
        <>
          <form onSubmit={check} className={`${card} mt-6 space-y-4`}>
            <div role="group" aria-label="Mode" className="flex flex-wrap gap-2">
              {MODES.map((m) => (
                <button
                  key={m}
                  type="button"
                  aria-pressed={mode === m}
                  onClick={() => setMode(m)}
                  className={`${chip} min-h-9 px-3 text-sm ring-1 ${mode === m ? 'bg-indigo-600 text-white ring-indigo-600' : 'bg-white text-slate-700 ring-slate-300 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-200 dark:ring-slate-700'}`}
                >
                  <Localized value={EN.write.modes[m]} />
                </button>
              ))}
            </div>
            {mode !== 'sentence' && (
              <label className={label}>
                <Localized value={mode === 'translate' ? EN.write.taskLabel : EN.write.questionLabel} />
                <textarea lang="bn" rows={2} maxLength={1000} value={task} onChange={(e) => setTask(e.target.value)} placeholder={mode === 'translate' ? EN.write.taskPlaceholder.bn : ''} className={field} />
              </label>
            )}
            <label className={label}>
              <Localized value={EN.write.textLabel} />
              <textarea lang="en" rows={mode === 'paragraph' ? 8 : 3} value={text} onChange={(e) => setText(e.target.value)} placeholder={EN.write.placeholder.en} spellCheck={false} className={field} />
            </label>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <Localized value={EN.write.privacy} as="p" className="text-slate-500 dark:text-slate-400" />
              <Localized value={EN.write.chars(text.trim().length, MAX[mode])} className={tooLong ? 'font-semibold text-rose-700 dark:text-rose-300' : 'text-slate-500 dark:text-slate-400'} />
            </div>
            {tooLong && <p role="alert" className="text-sm text-rose-700 dark:text-rose-300"><Localized value={EN.write.tooLong} /></p>}
            <button type="submit" className={btnPrimary} disabled={!canCheck}>
              <Localized value={busy ? EN.write.checking : EN.write.check} />
            </button>
          </form>

          {error && <div className="mt-4"><LoadError error={error} onRetry={() => setError(null)} /></div>}
          {result && (
            <div ref={resultRef} tabIndex={-1} className="mt-6 space-y-3 outline-none">
              <WriteResult result={result} />
              {result.source === 'rules' && result.reason === 'basic_first' && (
                <div className={`${card} flex flex-wrap items-center justify-between gap-3`}>
                  <Localized value={EN.write.deepHint} as="p" className="text-sm text-slate-600 dark:text-slate-300" />
                  <button type="button" className={btnPrimary} disabled={busy} onClick={() => run(true)}>
                    ✨ <Localized value={busy ? EN.write.checking : EN.write.deepCheck} />
                  </button>
                </div>
              )}
            </div>
          )}

          <ProgressPanel {...progress} onOpen={open} />
        </>
      )}

      <ParagraphLibrary />
    </PageShell>
  );
}

/** The student's text with each located mistake marked; a missing end mark shows as an inserted symbol. */
export function markedSegments(text, errors) {
  const spans = errors
    .map((e, i) => ({ ...e, n: i + 1 }))
    .filter((e) => Number.isInteger(e.start) && Number.isInteger(e.end))
    .sort((a, b) => a.start - b.start || a.end - b.end);
  const out = [];
  let at = 0;
  for (const e of spans) {
    if (e.start < at) continue;
    if (e.start > at) out.push({ text: text.slice(at, e.start) });
    out.push({ text: text.slice(e.start, e.end), error: e });
    at = e.end;
  }
  if (at < text.length) out.push({ text: text.slice(at) });
  return out;
}

const reasonText = (reason) => EN.write.reasons[reason] || EN.write.reasons.other;

export function WriteResult({ result }) {
  const { analysis: a, source, reason, lessons = [], usage } = result;
  const verdictTone = a.verdict === 'correct' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200' : a.verdict === 'errors' ? 'bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-200' : 'bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-100';
  return (
    <div className="space-y-4">
      <section className={card} aria-labelledby="write-result-h">
        <div className="flex flex-wrap items-center gap-2">
          <h2 id="write-result-h" className="sr-only">{EN.write.yourText.en}</h2>
          <Localized value={EN.write.verdict[a.verdict] || EN.write.verdict.errors} className={`${chip} text-sm ${verdictTone}`} />
          <Localized
            value={source === 'ai' ? EN.write.sourceAi : EN.write.sourceRules}
            className={`${chip} ${source === 'ai' ? 'bg-indigo-50 text-indigo-800 dark:bg-indigo-500/15 dark:text-indigo-200' : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'}`}
          />
        </div>
        {source === 'rules' && (
          <div className="mt-2 space-y-1 text-sm text-slate-600 dark:text-slate-300">
            {reason && <Localized value={reasonText(reason)} as="p" />}
            <Localized value={EN.write.rulesNote} as="p" />
          </div>
        )}
        {a.uncertain && <p role="note" className="mt-2 rounded-lg bg-amber-50 p-2 text-sm text-amber-900 dark:bg-amber-500/10 dark:text-amber-100"><Localized value={EN.write.uncertain} /></p>}

        <p className="mt-4 text-sm font-semibold text-slate-500 dark:text-slate-400"><Localized value={EN.write.yourText} /></p>
        <p lang="en" className="mt-1 whitespace-pre-wrap text-lg text-slate-900 dark:text-white">
          {markedSegments(a.original, a.errors).map((s, i) =>
            s.error ? (
              s.text ? (
                <mark key={i} className="rounded bg-rose-100 px-0.5 text-rose-900 underline decoration-rose-500 decoration-wavy dark:bg-rose-500/25 dark:text-rose-100">
                  {s.text}<sup className="ml-0.5 text-xs font-bold">{s.error.n}</sup>
                </mark>
              ) : (
                <ins key={i} className="rounded bg-emerald-100 px-1 font-bold text-emerald-800 no-underline dark:bg-emerald-500/25 dark:text-emerald-100" title={EN.write.addMark.en}>
                  {s.error.right}<sup className="ml-0.5 text-xs">{s.error.n}</sup>
                </ins>
              )
            ) : (
              <span key={i}>{s.text}</span>
            ),
          )}
        </p>
        {a.corrected !== a.original && (
          <>
            <p className="mt-4 text-sm font-semibold text-slate-500 dark:text-slate-400"><Localized value={EN.write.corrected} /></p>
            <p lang="en" className="mt-1 whitespace-pre-wrap text-lg font-semibold text-emerald-800 dark:text-emerald-200">{a.corrected}</p>
          </>
        )}
        {a.encouragement_bn && <p lang="bn" className="mt-4 text-slate-700 dark:text-slate-200">{a.encouragement_bn}</p>}
        {usage && <Localized value={EN.write.left(usage.left, usage.limit)} as="p" className="mt-3 text-xs text-slate-500 dark:text-slate-400" />}
      </section>

      {a.errors.length > 0 && (
        <section className={card} aria-labelledby="write-mistakes-h">
          <h2 id="write-mistakes-h" className="text-lg font-bold text-slate-900 dark:text-white"><Localized value={EN.write.mistakes} /></h2>
          <ol className="mt-3 space-y-3">
            {a.errors.map((e, i) => (
              <li key={i} className="rounded-xl bg-slate-50 p-4 ring-1 ring-slate-200 dark:bg-slate-800/50 dark:ring-slate-700">
                <p className="flex flex-wrap items-center gap-2" lang="en">
                  <span className="font-bold text-slate-500">{i + 1}.</span>
                  {e.wrong ? <span className="text-rose-700 line-through decoration-rose-400 dark:text-rose-300">{e.wrong}</span> : <Localized value={EN.write.addMark} className="text-slate-500" />}
                  <span aria-hidden="true">→</span>
                  <span className="font-semibold text-emerald-700 dark:text-emerald-300">{e.right}</span>
                  {e.severity === 'style' && <Localized value={EN.write.style} className={`${chip} bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-100`} />}
                </p>
                <dl className="mt-2 space-y-1 text-sm">
                  {e.rule_bn && <Explain term={EN.write.rule} text={e.rule_bn} />}
                  {e.explain_bn && <Explain term={EN.write.why} text={e.explain_bn} />}
                  {e.avoid_bn && <Explain term={EN.write.avoid} text={e.avoid_bn} />}
                </dl>
              </li>
            ))}
          </ol>
        </section>
      )}

      {a.steps_bn?.length > 0 && (
        <section className={card} aria-labelledby="write-steps-h">
          <h2 id="write-steps-h" className="text-lg font-bold text-slate-900 dark:text-white"><Localized value={EN.write.steps} /></h2>
          <ol lang="bn" className="mt-3 list-decimal space-y-1 pl-6 text-slate-800 dark:text-slate-100">
            {a.steps_bn.map((s, i) => <li key={i}>{s}</li>)}
          </ol>
        </section>
      )}

      {(a.alternatives?.length > 0 || a.literal_note_bn) && (
        <section className={card} aria-labelledby="write-alt-h">
          <h2 id="write-alt-h" className="text-lg font-bold text-slate-900 dark:text-white"><Localized value={a.alternatives?.length ? EN.write.alternatives : EN.write.literal} /></h2>
          <ul className="mt-3 space-y-2">
            {(a.alternatives || []).map((alt, i) => (
              <li key={i}>
                <span lang="en" className="font-semibold text-slate-900 dark:text-white">{alt.en}</span>
                {alt.note_bn && <span lang="bn" className="block text-sm text-slate-600 dark:text-slate-300">{alt.note_bn}</span>}
              </li>
            ))}
          </ul>
          {a.literal_note_bn && (
            <div className="mt-3">
              {a.alternatives?.length > 0 && <Localized value={EN.write.literal} as="h3" className="text-sm font-bold text-slate-700 dark:text-slate-200" />}
              <p lang="bn" className="mt-1 text-slate-800 dark:text-slate-100">{a.literal_note_bn}</p>
            </div>
          )}
        </section>
      )}

      {a.practice?.length > 0 && (
        <section className={card} aria-labelledby="write-practice-h">
          <h2 id="write-practice-h" className="text-lg font-bold text-slate-900 dark:text-white"><Localized value={EN.write.practice} /></h2>
          <ul className="mt-3 space-y-2">
            {a.practice.map((p, i) => (
              <li key={i} className="rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200 dark:bg-slate-800/50 dark:ring-slate-700">
                <p lang="bn" className="text-slate-900 dark:text-white">{p.prompt_bn}</p>
                <details className="mt-1 text-sm">
                  <summary className="cursor-pointer font-semibold text-indigo-700 dark:text-indigo-300"><Localized value={EN.write.showAnswer} /></summary>
                  <p lang="en" className="mt-1 text-emerald-800 dark:text-emerald-200">{p.answer_en}</p>
                </details>
              </li>
            ))}
          </ul>
        </section>
      )}

      {lessons.some((l) => l.lesson) && (
        <section className={card} aria-labelledby="write-lessons-h">
          <h2 id="write-lessons-h" className="text-lg font-bold text-slate-900 dark:text-white"><Localized value={EN.write.lessons} /></h2>
          <ul className="mt-3 space-y-2">
            {lessons.filter((l) => l.lesson).map((l) => (
              <li key={l.id} className="flex flex-wrap items-center justify-between gap-2">
                <Localized value={l.title || { en: l.id, bn: l.id }} className="text-slate-900 dark:text-white" />
                <Link to={englishPaths.part(l.lesson.partId)} className="text-sm font-bold text-indigo-700 hover:underline dark:text-indigo-300"><Localized value={EN.quiz.readAgain} /> →</Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

/**
 * The paragraph library under the Sentence Builder (open to guests): filter by level; each card shows this
 * browser's progress on it (lib/englishParagraphs.js).
 */
function ParagraphLibrary() {
  const source = useDataSource();
  const res = useResource('english:paragraphs', () => source.getEnglishParagraphs());
  const [level, setLevel] = useState('all');
  const progress = useParagraphProgress()[0];
  const list = res.data?.paragraphs || [];
  const shown = level === 'all' ? list : list.filter((p) => p.level === level);
  return (
    <section id="paragraphs" className="mt-10 scroll-mt-20" aria-labelledby="para-lib-h">
      <h2 id="para-lib-h" className="text-xl font-bold text-slate-900 dark:text-white"><Localized value={EN.para.sectionTitle} /></h2>
      <Localized value={EN.para.sectionSub} as="p" className="mt-1 text-slate-600 dark:text-slate-300" />
      {res.status === 'error' && <div className="mt-4"><LoadError error={res.error} onRetry={res.retry} /></div>}
      {res.status === 'ready' && (
        <>
          <div role="group" aria-label="Level" className="mt-4 flex flex-wrap gap-2">
            {['all', ...(res.data.levels || [])].map((l) => (
              <button
                key={l}
                type="button"
                aria-pressed={level === l}
                onClick={() => setLevel(l)}
                className={`${chip} min-h-9 px-3 text-sm ring-1 ${level === l ? 'bg-indigo-600 text-white ring-indigo-600' : 'bg-white text-slate-700 ring-slate-300 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-200 dark:ring-slate-700'}`}
              >
                <Localized value={l === 'all' ? EN.para.all : EN.para.levels[l]} />
              </button>
            ))}
          </div>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {shown.map((p) => {
              const st = paragraphStatus(progress[p.id], p.count);
              return (
                <li key={p.id}>
                  <Link to={englishPaths.paragraph(p.id)} className={`${card} flex h-full flex-col gap-2 p-4 transition hover:-translate-y-0.5 hover:ring-indigo-300 sm:p-4`}>
                    <span className="flex flex-wrap items-center gap-2 text-xs">
                      <Localized value={EN.para.levels[p.level]} className={`${chip} ${levelTone[p.level]}`} />
                      <Localized value={p.topic} className="text-slate-500 dark:text-slate-400" />
                      {st.finished && <Localized value={EN.para.doneBadge} className={`${chip} bg-emerald-600 text-white`} />}
                    </span>
                    <Localized value={p.title} className="text-lg font-bold text-slate-900 dark:text-white" />
                    <span className="mt-auto text-xs text-slate-500 dark:text-slate-400">
                      <Localized value={EN.para.sentences(p.count)} />
                      {st.best !== null ? <> · <Localized value={EN.para.best(st.best, p.count)} /></> : st.answered > 0 ? <> · <Localized value={EN.para.inProgress(st.firstRight, p.count)} /></> : null}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </section>
  );
}

function Explain({ term, text }) {
  return (
    <div className="sm:flex sm:gap-2">
      <dt className="shrink-0 font-semibold text-slate-500 dark:text-slate-400"><Localized value={term} />:</dt>
      <dd lang="bn" className="text-slate-800 dark:text-slate-100">{text}</dd>
    </div>
  );
}

function ProgressPanel({ stats, history, error, onOpen }) {
  if (error) return null;
  if (!stats || !history) return null;
  const { earlier, latest } = stats.errorsPer100Words || {};
  return (
    <section className={`${card} mt-8`} aria-labelledby="write-progress-h">
      <h2 id="write-progress-h" className="text-lg font-bold text-slate-900 dark:text-white"><Localized value={EN.write.progress} /></h2>
      <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-700 dark:text-slate-200">
        <li><Localized value={EN.write.total(stats.total)} /></li>
        {stats.errorFree !== null && <li><Localized value={EN.write.errorFree(stats.errorFree)} /></li>}
        {earlier !== null && latest !== null && <li><Localized value={EN.write.per100(earlier, latest)} /></li>}
        {stats.usage && <li><Localized value={EN.write.left(stats.usage.left, stats.usage.limit)} /></li>}
      </ul>
      {stats.frequent?.length > 0 && (
        <>
          <Localized value={EN.write.frequent} as="h3" className="mt-4 text-sm font-bold text-slate-700 dark:text-slate-200" />
          <ul className="mt-2 flex flex-wrap gap-2">
            {stats.frequent.map((k) => (
              <li key={k.id}>
                {k.lesson ? (
                  <Link to={englishPaths.part(k.lesson.partId)} className={`${chip} bg-rose-50 text-rose-800 ring-1 ring-rose-200 hover:bg-rose-100 dark:bg-rose-500/10 dark:text-rose-200 dark:ring-rose-500/30`}>
                    <Localized value={k.title || { en: k.id, bn: k.id }} /> · <Localized value={EN.write.times(k.count)} />
                  </Link>
                ) : (
                  <span className={`${chip} bg-rose-50 text-rose-800 dark:bg-rose-500/10 dark:text-rose-200`}>
                    <Localized value={k.title || { en: k.id, bn: k.id }} /> · <Localized value={EN.write.times(k.count)} />
                  </span>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
      <Localized value={EN.write.history} as="h3" className="mt-5 text-sm font-bold text-slate-700 dark:text-slate-200" />
      {history.length === 0 ? (
        <Localized value={EN.write.noHistory} as="p" className="mt-1 text-sm text-slate-500 dark:text-slate-400" />
      ) : (
        <ul className="mt-2 divide-y divide-slate-200 dark:divide-slate-800">
          {history.map((h) => (
            <li key={h.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
              <span className="min-w-0 flex-1">
                <span lang="en" className="block truncate text-slate-900 dark:text-white">{h.text}</span>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  <Localized value={EN.write.modes[h.mode] || EN.write.taskMode} /> · <Localized value={EN.write.errorsCount(h.errorCount)} />
                </span>
              </span>
              <button type="button" className={btnSecondary} onClick={() => onOpen(h.id)}><Localized value={EN.write.open} /></button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
