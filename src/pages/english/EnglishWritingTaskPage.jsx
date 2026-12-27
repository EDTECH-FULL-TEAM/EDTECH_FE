import { useEffect, useRef, useState } from 'react';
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
import ReportPuzzle from './ReportPuzzle';
import WritingResult from './WritingResult';

const P = EN.path;
const ID = /^(?:W[1-7]-\d{2}|P-[EMHXT]\d{2})$/;
const field = 'mt-1 block w-full rounded-xl border-0 bg-white p-3 text-base text-slate-900 ring-1 ring-slate-300 focus:ring-2 focus:ring-indigo-500 dark:bg-slate-800 dark:text-white dark:ring-slate-700';
const label = 'block text-sm font-semibold text-slate-700 dark:text-slate-200';
const h2 = 'text-lg font-bold text-slate-900 dark:text-white';
const h3 = 'text-sm font-bold text-slate-700 dark:text-slate-200';

export const emptyAnswers = (t) => (t.prompts || t.items ? { items: (t.prompts || t.items).map(() => '') } : t.kind === 'precis' ? { headline: '', text: '' } : t.kind === 'structure' ? { headline: '', dateline: '', lead: '' } : { text: '' });

/**
 * One writing task (/english/write/t/:id): the task and its help, the writing box with a saved draft, then the result.
 * Open to guests. The model answer is not in the page until the student hands in or gives up.
 */
export default function EnglishWritingTaskPage() {
  const { id } = useParams();
  const source = useDataSource();
  const auth = useOptionalAuth();
  const userId = auth?.user?.id || null;
  const authReady = !auth || auth.status === 'ready';
  const valid = ID.test(id || '');
  const [res, setRes] = useState({ task: null, error: null });
  const [round, setRound] = useState(0);

  // Not cached: the draft may have changed on another device.
  useEffect(() => {
    if (!valid || !authReady) return undefined;
    let live = true;
    setRes({ task: null, error: null });
    if (typeof window.scrollTo === 'function') window.scrollTo({ top: 0 });
    source.getEnglishWritingTask(id).then((task) => live && setRes({ task, error: null })).catch((error) => live && setRes({ task: null, error }));
    return () => { live = false; };
  }, [source, id, valid, authReady, userId, round]);

  const missing = !valid || res.error?.status === 404;
  const t = res.task;
  return (
    <PageShell className="max-w-3xl pb-24 pt-4 sm:pt-8">
      <nav aria-label="Breadcrumb" className="text-sm">
        <Link to={englishPaths.writingPath()} className="font-semibold text-indigo-700 hover:underline dark:text-indigo-300">← <Localized value={P.back} /></Link>
      </nav>
      {missing && <p role="alert" className={`${card} mt-6`}><Localized value={P.notFound} /></p>}
      {!missing && res.error && <div className="mt-6"><LoadError error={res.error} onRetry={() => setRound((r) => r + 1)} /></div>}
      {!missing && !res.error && !t && <div className="mt-6"><CardGridSkeleton count={2} height="h-40" /></div>}
      {t && t.id === id && <Task key={`${t.id}:${userId}:${round}`} task={t} userId={userId} source={source} onAgain={() => setRound((r) => r + 1)} />}
    </PageShell>
  );
}

function Task({ task: t, userId, source, onAgain }) {
  const d = useWritingDraft({ source, userId, task: t, empty: emptyAnswers(t) });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const [model, setModel] = useState(null);
  const [before, setBefore] = useState(null); // a guest's last version, to compare the next one with
  const resultRef = useRef(null);
  const text = t.kind === 'sentences' ? d.answers.items.join(' ') : t.kind === 'structure' ? `${d.answers.headline} ${d.answers.dateline} ${d.answers.lead}` : d.answers.text;

  useEffect(() => {
    if (result) resultRef.current?.focus();
  }, [result]);

  async function submit(e) {
    e.preventDefault();
    if (busy || !hasText(d.answers)) return;
    setBusy(true);
    setError(null);
    try {
      const r = await source.submitEnglishWriting({ id: t.id, answers: d.answers, help: d.help, ms: Math.round(d.ms), ...(before && !userId && { before }) });
      d.finish();
      setResult({ ...r, answers: d.answers });
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  }

  async function giveUp() {
    setError(null);
    try {
      setModel((await source.giveUpEnglishWriting(t.id)).model);
    } catch (err) {
      setError(err);
    }
  }

  return (
    <>
      <header className="mt-3">
        <p className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
          {t.stage && <><Localized value={P.stage(t.stage)} className={`${chip} bg-indigo-100 text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-200`} /><Localized value={t.stageTitle} /></>}
          {P.kinds[t.kind] && !(t.stage && t.kind === 'precis') && <Localized value={P.kinds[t.kind]} />}
          {t.words && <Localized value={P.words(t.words)} />}
          {t.minutes && <Localized value={P.minutes(t.minutes)} />}
        </p>
        <Localized value={t.title} as="h1" className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white" />
      </header>

      {result ? (
        <div ref={resultRef} tabIndex={-1} className="scroll-mt-24 outline-none">
          <WritingResult task={t} result={result} source={source} onImprove={() => { const { text: last, headline } = result.answers; setBefore(last ? { text: last, ...(headline && { headline }) } : null); setResult(null); }} onAgain={onAgain} />
        </div>
      ) : (
        <>
          {t.kind === 'structure' && <ReportPuzzle />}
          <Prompt task={t} help={d.help} />
          {t.stage === 5 && <HelpChoice task={t} help={d.help} onChange={(help) => d.change({ help })} />}
          <form onSubmit={submit} className={`${card} mt-6 space-y-4`}>
            <Boxes task={t} answers={d.answers} onChange={(answers) => d.change({ answers })} />
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600 dark:text-slate-300">
              {t.kind !== 'sentences' && t.kind !== 'structure' ? <Localized value={P.wordCount(countWords(text), t.words)} /> : <span />}
              {t.stage >= 6 && <Localized value={P.writingTime(Math.round(d.ms / 60000), t.minutes)} />}
              <span aria-live="polite" className="text-xs">{d.saved !== 'idle' && <Localized value={P.saved[d.saved]} />}</span>
            </div>
            <Localized value={EN.write.privacy} as="p" className="text-xs text-slate-500 dark:text-slate-400" />
            <div className="flex flex-wrap gap-2">
              <button type="submit" className={btnPrimary} disabled={busy || !hasText(d.answers)}><Localized value={busy ? P.checking : P.submit} /></button>
              {!model && <button type="button" className={btnSecondary} onClick={giveUp}><Localized value={P.giveUp} /></button>}
            </div>
            {error && <LoadError error={error} onRetry={() => setError(null)} />}
          </form>
          {model && <Model model={model} />}
        </>
      )}
    </>
  );
}

/** The task itself with the help that is open at this level. */
export function Prompt({ task: t, help, exam = t.stage === 6 }) {
  const words = t.help?.length > 0 && (t.stage !== 5 || help <= 2);
  return (
    <section className={`${card} mt-6 space-y-5`}>
      {t.kind === 'passage' ? (
        <div>
          <Localized value={P.bnPassage} as="h2" className={h2} />
          <p lang="bn" className="mt-2 text-lg leading-loose text-slate-900 dark:text-slate-100">{t.sentences.join(' ')}</p>
        </div>
      ) : t.situation_bn && (
        <div>
          <Localized value={t.kind === 'precis' ? P.source : P.situation} as="h2" className={h2} />
          <p lang="bn" className="mt-1 text-lg leading-relaxed text-slate-900 dark:text-slate-100">{t.situation_bn}</p>
        </div>
      )}
      {t.source && <div lang="en" className="space-y-3 border-l-4 border-indigo-300 pl-4 text-lg leading-relaxed text-slate-900 dark:border-indigo-500/50 dark:text-slate-100">{t.source.split(/\n\s*\n/).map((x) => <p key={x}>{x}</p>)}</div>}
      {t.reporter && (
        <div>
          <Localized value={P.reporter} as="h3" className={h3} />
          <dl className="mt-1 space-y-1 text-slate-800 dark:text-slate-100">
            {['to', 'from', 'place', 'date'].filter((k) => t.reporter[k]).map((k) => (
              <div key={k} className="flex gap-2"><dt className="shrink-0 font-semibold text-slate-500 dark:text-slate-400"><Localized value={P[k]} />:</dt><dd lang="en">{t.reporter[k]}</dd></div>
            ))}
          </dl>
        </div>
      )}
      {(t.points || t.facts) && (
        <div>
          <Localized value={t.facts ? P.facts : P.points} as="h3" className={h3} />
          <ul className="mt-1 list-disc space-y-1.5 pl-5">
            {(t.points || t.facts).map((p, i) => (
              <li key={i} className="text-slate-900 dark:text-slate-100">
                {t.kind === 'paragraph' ? <span lang="bn">{p.bn}</span> : <><span lang="en" className="font-semibold">{p.en}</span>{!exam && (t.stage !== 5 || help <= 2) && <span lang="bn" className="block text-sm text-slate-600 dark:text-slate-300">{p.bn}</span>}</>}
              </li>
            ))}
          </ul>
        </div>
      )}
      {t.pattern_bn && <div><Localized value={P.pattern} as="h3" className={h3} /><p lang="bn" className="mt-1 text-slate-800 dark:text-slate-100">{t.pattern_bn}</p></div>}
      {t.topicSentence && (
        <details>
          <summary className="min-h-9 cursor-pointer font-semibold text-indigo-700 dark:text-indigo-300"><Localized value={P.topicSentence} /></summary>
          <p lang="en" className="mt-1 text-lg text-slate-900 dark:text-white">{t.topicSentence}</p>
        </details>
      )}
      {t.questions_bn && (t.stage !== 5 || help === 1) && <List title={P.questions} items={t.questions_bn} lang="bn" />}
      {t.outline_bn && help <= 3 && <List title={P.outline} items={t.outline_bn} lang="bn" ordered />}
      {t.starters && help === 1 && <List title={P.starters} items={t.starters} lang="en" />}
      {words && (
        <div>
          <Localized value={P.wordHelp} as="h3" className={h3} />
          <ul className="mt-2 flex flex-wrap gap-2">
            {t.help.map((w) => (
              <li key={w.bn} className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-800 dark:bg-slate-800 dark:text-slate-100"><span lang="bn">{w.bn}</span> → <span lang="en" className="font-semibold">{w.en}</span></li>
            ))}
          </ul>
        </div>
      )}
      {t.sample && <Sample sample={t.sample} />}
    </section>
  );
}

function List({ title, items, lang, ordered = false }) {
  const Tag = ordered ? 'ol' : 'ul';
  return (
    <div>
      <Localized value={title} as="h3" className={h3} />
      <Tag lang={lang} className={`mt-1 space-y-1 pl-5 text-slate-800 dark:text-slate-100 ${ordered ? 'list-decimal' : 'list-disc'}`}>{items.map((x) => <li key={x}>{x}</li>)}</Tag>
    </div>
  );
}

/** A labelled report on a different event: what each part is and why it is there. */
function Sample({ sample }) {
  const parts = [['headline', P.headline], ['byline', P.parts.byline], ['dateline', P.dateline], ['lead', P.lead], ['body', P.parts.body]];
  return (
    <details>
      <summary className="min-h-9 cursor-pointer font-semibold text-indigo-700 dark:text-indigo-300"><Localized value={P.sample} /></summary>
      <dl className="mt-2 space-y-3">
        {parts.map(([k, name]) => sample[k] && (
          <div key={k} className="border-l-2 border-indigo-300 pl-3 dark:border-indigo-500/50">
            <dt className="text-xs font-bold text-indigo-700 dark:text-indigo-300"><Localized value={name} /></dt>
            <dd lang="en" className={`text-slate-900 dark:text-white ${k === 'headline' ? 'font-bold' : ''}`}>{Array.isArray(sample[k]) ? sample[k].map((x) => <p key={x} className="mt-1">{x}</p>) : sample[k]}</dd>
            {sample.notes_bn?.[k] && <dd lang="bn" className="text-sm text-slate-600 dark:text-slate-300">{sample.notes_bn[k]}</dd>}
          </div>
        ))}
      </dl>
    </details>
  );
}

function HelpChoice({ task: t, help, onChange }) {
  return (
    <fieldset className="mt-4">
      <legend className={h3}><Localized value={P.help} /></legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {P.helpLevels.map((name, i) => (
          <button key={name.en} type="button" aria-pressed={help === i + 1} onClick={() => onChange(i + 1)} className={`${chip} min-h-9 px-3 text-sm ring-1 ${help === i + 1 ? 'bg-indigo-600 text-white ring-indigo-600' : 'bg-white text-slate-700 ring-slate-300 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-200 dark:ring-slate-700'}`}>
            <Localized value={name} />
          </button>
        ))}
      </div>
      <Localized value={t.suggestedHelp > help ? P.helpLess : P.helpHint} as="p" className="mt-1 text-sm text-slate-600 dark:text-slate-300" />
    </fieldset>
  );
}

export function Boxes({ task: t, answers, onChange }) {
  const area = { lang: 'en', spellCheck: false, autoCapitalize: 'sentences', placeholder: P.writeHere, className: field };
  if (t.kind === 'sentences') {
    return (
      <ol className="space-y-5">
        {t.prompts.map((p, i) => (
          <li key={i}>
            <label className="block">
              {p.en && <span lang="en" className="block text-lg font-semibold text-slate-900 dark:text-white">{p.en}</span>}
              <span lang="bn" className={p.en ? 'block text-sm text-slate-600 dark:text-slate-300' : 'block text-lg font-semibold text-slate-900 dark:text-white'}>{p.bn}</span>
              {p.en && <Localized value={p.connector ? P.join(p.connector) : P.joinFree} className="mt-1 block text-sm font-semibold text-indigo-700 dark:text-indigo-300" />}
              <textarea {...area} rows={2} maxLength={500} value={answers.items[i] || ''} onChange={(e) => onChange({ items: t.prompts.map((_, n) => (n === i ? e.target.value : answers.items[n] || '')) })} />
            </label>
            <details className="mt-1 text-sm">
              <summary className="min-h-9 cursor-pointer font-semibold text-slate-600 dark:text-slate-300">💡 <Localized value={EN.para.hint} /></summary>
              <p lang="bn" className="text-slate-800 dark:text-slate-100">{p.hint_bn}</p>
            </details>
          </li>
        ))}
      </ol>
    );
  }
  if (t.kind === 'usage') {
    return (
      <ol className="space-y-5">
        {t.items.map((x, i) => (
          <li key={i}>
            <label className="block">
              <span lang="bn" className="block text-slate-700 dark:text-slate-200">{i + 1}. {x.bn}</span>
              {x.en && <span lang="en" className="block text-lg font-semibold text-slate-900 dark:text-white">{x.en}</span>}
              {x.key && <span className="block font-semibold text-indigo-700 dark:text-indigo-300"><Localized value={P.useWord(x.key.split('/')[0].trim())} /></span>}
              <textarea {...area} rows={x.type === 'word' ? 1 : 2} maxLength={500} value={answers.items[i] || ''} onChange={(e) => onChange({ items: t.items.map((_, n) => (n === i ? e.target.value : answers.items[n] || '')) })} />
            </label>
          </li>
        ))}
      </ol>
    );
  }
  if (t.kind === 'precis') {
    return [
      <label key="title" className={label}>
        <Localized value={P.precisTitle} />
        <textarea {...area} rows={1} maxLength={300} value={answers.headline} onChange={(e) => onChange({ headline: e.target.value })} />
      </label>,
      <label key="text" className={label}>
        <Localized value={P.precisText} />
        <textarea {...area} rows={9} maxLength={5000} value={answers.text} onChange={(e) => onChange({ text: e.target.value })} />
      </label>,
    ];
  }
  if (t.kind === 'structure') {
    return ['headline', 'dateline', 'lead'].map((k) => (
      <label key={k} className={label}>
        <Localized value={P[k]} />
        <textarea {...area} rows={k === 'lead' ? 4 : 1} maxLength={{ headline: 300, dateline: 200, lead: 1000 }[k]} value={answers[k]} onChange={(e) => onChange({ [k]: e.target.value })} />
      </label>
    ));
  }
  return (
    <label className={label}>
      <Localized value={P.yourText} />
      <textarea {...area} rows={t.kind === 'paragraph' ? 8 : 16} maxLength={5000} value={answers.text} onChange={(e) => onChange({ text: e.target.value })} />
    </label>
  );
}

export function Model({ model }) {
  return (
    <section className={`${card} mt-6`} aria-labelledby="writing-model">
      <Localized value={P.model} as="h2" id="writing-model" className={h2} />
      <div lang="en" className="mt-2 whitespace-pre-wrap text-lg leading-relaxed text-slate-900 dark:text-slate-100">
        {model.text && model.headline && <p className="font-bold">{model.headline}</p>}
        {model.text || <><p className="font-bold">{model.headline}</p><p>{model.dateline}: {model.lead}</p></>}
      </div>
      {model.notes_bn?.length > 0 && <div className="mt-4"><List title={P.whyGood} items={model.notes_bn} lang="bn" /></div>}
    </section>
  );
}
