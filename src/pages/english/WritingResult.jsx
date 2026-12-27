import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Localized } from '../../components/topic-hub/Localized';
import { LoadError } from '../funnel/FunnelLayout';
import { EN, englishPaths } from '../../lib/englishCopy';
import { btnPrimary, btnSecondary, card, chip } from './shared';
import { markedSegments, WriteResult } from './EnglishWritePage';
import { Model } from './EnglishWritingTaskPage';

const P = EN.path;
const h2 = 'text-lg font-bold text-slate-900 dark:text-white';
const link = 'text-sm font-bold text-indigo-700 hover:underline dark:text-indigo-300';
const green = 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200';
const amber = 'bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-100';
const rose = 'bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-200';
const levelTone = { good: green, fair: amber, weak: rose };
const verdictTone = { correct: green, maybe: green, close: amber, wrong: rose, missing: rose };

/**
 * What came back after handing in. Mistakes show where and why first; the correction opens only when asked for. The
 * page never says a text is correct: it says what was checked.
 */
export default function WritingResult({ task, result: r, source, onImprove, onAgain }) {
  const [ai, setAi] = useState({ busy: false, result: null, error: null });
  const sentences = r.result.sentences;
  const text = task.kind === 'structure' ? r.answers.lead : r.answers.text;
  const own = task.stage >= 6 || Boolean(task.stage === 5 && r.compare); // the student's own second version comes before the model

  async function askAi() {
    setAi({ busy: true, result: null, error: null });
    try {
      setAi({ busy: false, error: null, result: await source.analyzeEnglishWriting({ mode: 'paragraph', text: text.trim().slice(0, 3000), deep: true }) });
    } catch (error) {
      setAi({ busy: false, result: null, error });
    }
  }

  return (
    <div className="mt-6 space-y-4">
      <section className={card} aria-labelledby="writing-result">
        <Localized value={P.resultTitle} as="h2" id="writing-result" className="text-xl font-bold text-slate-900 dark:text-white" />
        {sentences ? <Localized value={P.sentenceScore(r.done, r.total)} as="p" className="mt-1 text-2xl font-extrabold text-indigo-700 dark:text-indigo-300" /> : <Skills rows={r.result.skills} ideas={task.kind === 'precis'} />}
        <Localized value={P.estimate} as="p" className="mt-3 text-sm text-slate-600 dark:text-slate-300" />
        {task.stage === 5 && r.recorded && r.seenModel && <Localized value={P.afterModel} as="p" className="mt-2 text-sm text-slate-600 dark:text-slate-300" />}
        {r.suggestedHelp > (task.suggestedHelp || 1) && <Localized value={P.helpLess} as="p" className="mt-2 font-semibold text-emerald-800 dark:text-emerald-200" />}
      </section>

      {r.compare && <Compare c={r.compare} points={r.result.points} ideas={task.kind === 'precis'} />}

      {sentences ? <Sentences list={sentences} extra={r.result.extra} /> : (
        <>
          <Structure checks={r.result.checks} text={text} />
          <Points points={r.result.points} w5h1={r.result.w5h1} ideas={task.kind === 'precis'} />
          <Mistakes text={task.kind === 'structure' ? r.answers.lead.trim() : r.answers.text.trim()} errors={r.result.errors} lessons={r.result.lessons} recorded={r.recorded} />
          <section className={card} aria-labelledby="writing-self">
            <Localized value={P.selfTitle} as="h2" id="writing-self" className={h2} />
            <ul className="mt-2 list-disc space-y-1 pl-5 text-slate-800 dark:text-slate-100">{(task.kind === 'precis' ? P.selfPrecis : P.self).map((x) => <li key={x.en}><Localized value={x} /></li>)}</ul>
          </section>
        </>
      )}

      {r.model && (own ? (
        <details className={card}>
          <summary className="min-h-9 cursor-pointer font-bold text-indigo-700 dark:text-indigo-300"><Localized value={P.showModel} /></summary>
          <Localized value={P.modelLater} as="p" className="text-sm text-slate-600 dark:text-slate-300" />
          <Model model={r.model} />
        </details>
      ) : <Model model={r.model} />)}

      {r.recorded && text && (
        <div>
          {!ai.result && <button type="button" className={btnSecondary} onClick={askAi} disabled={ai.busy}>✨ <Localized value={ai.busy ? EN.write.checking : EN.write.deepCheck} /></button>}
          {!ai.result && <Localized value={EN.write.deepHint} as="p" className="mt-1 text-xs text-slate-500 dark:text-slate-400" />}
          {ai.error && <LoadError error={ai.error} onRetry={askAi} />}
          {ai.result && <WriteResult result={ai.result} />}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {task.next && <Link to={englishPaths.writingTask(task.next.id)} className={btnPrimary}><Localized value={P.nextTask} />: <Localized value={task.next.title} /> →</Link>}
        {onImprove && <button type="button" className={btnSecondary} onClick={onImprove}><Localized value={P.improve} /></button>}
        {onAgain && <button type="button" className={btnSecondary} onClick={onAgain}><Localized value={P.startOver} /></button>}
      </div>
    </div>
  );
}

function Skills({ rows, ideas }) {
  const value = (s) => (s.id === 'language' ? P.count(s.done) : s.id === 'length' ? P.wordsUsed(s.done) : s.id === 'time' ? P.minutesOf(s.done, s.total) : P.of(s.done, s.total));
  return (
    <table className="mt-3 w-full text-left">
      <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
        {rows.map((s) => (
          <tr key={s.id}>
            <th scope="row" className="py-2 pr-3 font-semibold text-slate-900 dark:text-white"><Localized value={ideas && s.id === 'points' ? P.skills.ideas : P.skills[s.id]} /></th>
            <td className="py-2 pr-3 text-slate-700 dark:text-slate-200"><Localized value={value(s)} /></td>
            <td className="py-2 text-right"><Localized value={P.levels[s.level]} className={`${chip} ${levelTone[s.level]}`} /></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Structure({ checks, text }) {
  const bad = checks.filter((c) => !c.ok);
  if (!bad.length) return null;
  return (
    <section className={card} aria-labelledby="writing-structure">
      <Localized value={P.structure} as="h2" id="writing-structure" className={h2} />
      <ul className="mt-2 space-y-3">
        {bad.map((c) => (
          <li key={c.id} lang="bn" className="border-l-4 border-amber-400 pl-3">
            <p className="font-semibold text-slate-900 dark:text-white">{c.label_bn}</p>
            <p className="text-slate-800 dark:text-slate-100">{c.note_bn}</p>
            {c.where && text && <p lang="en" className="italic text-slate-700 dark:text-slate-200">“{text.trim().slice(c.where.start, c.where.end)}”</p>}
            {c.hint_bn && <p className="text-sm text-slate-600 dark:text-slate-300">💡 {c.hint_bn}</p>}
            {c.lesson && <Link to={englishPaths.part(c.lesson)} className={link}>📖 <Localized value={P.lesson} /> →</Link>}
          </li>
        ))}
      </ul>
    </section>
  );
}

/** First and second version side by side; only what the checker can find is compared. */
function Compare({ c, points, ideas }) {
  const rows = [
    [ideas ? P.skills.ideas : P.skills.points, P.of(c.before.points, c.before.of), P.of(c.after.points, c.after.of)],
    [P.skills.language, P.count(c.before.mistakes), P.count(c.after.mistakes)],
    [P.per100, P.count(c.before.per100), P.count(c.after.per100)],
    [P.skills.length, P.wordsUsed(c.before.words), P.wordsUsed(c.after.words)],
  ];
  return (
    <section className={card} aria-labelledby="writing-compare">
      <Localized value={P.compareTitle} as="h2" id="writing-compare" className={h2} />
      <table className="mt-2 w-full text-left">
        <thead><tr><td /><th scope="col" className="py-1 pr-3 text-sm text-slate-500 dark:text-slate-400"><Localized value={P.firstTry} /></th><th scope="col" className="py-1 text-sm text-slate-500 dark:text-slate-400"><Localized value={P.thisTry} /></th></tr></thead>
        <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
          {rows.map(([name, a, b]) => (
            <tr key={name.en}><th scope="row" className="py-2 pr-3 font-semibold text-slate-900 dark:text-white"><Localized value={name} /></th><td className="py-2 pr-3 text-slate-700 dark:text-slate-200"><Localized value={a} /></td><td className="py-2 font-semibold text-slate-900 dark:text-white"><Localized value={b} /></td></tr>
          ))}
        </tbody>
      </table>
      {c.pointsAdded.length > 0 && <ul className="mt-3 space-y-1">{c.pointsAdded.map((i) => <li key={i} className="text-emerald-800 dark:text-emerald-200">✓ <span lang="bn">{points[i]?.bn}</span></li>)}</ul>}
      {[['gone', c.gone, green], ['again', c.again, rose], ['fresh', c.fresh, amber]].map(([id, list, tone]) => list.length > 0 && (
        <div key={id} className="mt-3">
          <Localized value={P[id]} as="h3" className="text-sm font-bold text-slate-700 dark:text-slate-200" />
          <ul className="mt-1 flex flex-wrap gap-2">{list.map((e, i) => <li key={i} lang="en" className={`${chip} ${tone}`}>{e.wrong || `+ ${e.right}`}</li>)}</ul>
        </div>
      ))}
    </section>
  );
}

function Points({ points, w5h1, ideas }) {
  return (
    <section className={card} aria-labelledby="writing-points">
      <Localized value={ideas ? P.ideasTitle : P.pointsTitle} as="h2" id="writing-points" className={h2} />
      <ul className="mt-2 space-y-1.5">
        {points.map((p) => (
          <li key={p.index} className="flex items-start gap-2 text-slate-800 dark:text-slate-100">
            <span aria-hidden="true" className={p.ok ? 'text-emerald-600' : 'text-rose-600'}>{p.ok ? '✓' : '✗'}</span>
            <span><span lang="bn">{p.bn}</span>{!p.ok && <> <Localized value={P.pointMissing} className={`${chip} ${rose}`} /></>}<span className="sr-only">{p.ok && <Localized value={P.pointUsed} />}</span></span>
          </li>
        ))}
      </ul>
      {points.some((p) => !p.ok) && <Localized value={P.pointNote} as="p" className="mt-2 text-sm text-slate-600 dark:text-slate-300" />}
      {w5h1.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-2">
          {w5h1.map((x) => <li key={x.w} className={`${chip} ${x.ok ? green : rose}`}>{x.ok ? '✓' : '✗'}&nbsp;<Localized value={P.w[x.w]} /></li>)}
        </ul>
      )}
    </section>
  );
}

function Mistakes({ text, errors, lessons, recorded }) {
  const lessonOf = new Map(lessons.filter((l) => l.lesson).map((l) => [l.id, l.lesson]));
  return (
    <section className={card} aria-labelledby="writing-mistakes">
      <Localized value={P.mistakes} as="h2" id="writing-mistakes" className={h2} />
      {errors.length === 0 ? <Localized value={P.noMistakes} as="p" className="mt-2 text-slate-700 dark:text-slate-200" /> : (
        <>
          <Localized value={P.mistakesHint} as="p" className="mt-1 text-sm text-slate-600 dark:text-slate-300" />
          <p lang="en" className="mt-3 whitespace-pre-wrap text-lg leading-relaxed text-slate-900 dark:text-white">
            {markedSegments(text, errors).map((s, i) => (s.error ? <mark key={i} className="rounded bg-rose-100 px-0.5 text-rose-900 dark:bg-rose-500/25 dark:text-rose-100">{s.text}<sup className="ml-0.5 text-xs font-bold">{s.error.n}</sup></mark> : <span key={i}>{s.text}</span>))}
          </p>
          <ol className="mt-4 space-y-4">
            {errors.map((e, i) => (
              <li key={i} className="border-t border-slate-200 pt-3 dark:border-slate-800">
                <p><span className="font-bold text-slate-500">{i + 1}.</span> <span lang="en" className="font-semibold text-slate-900 dark:text-white">{e.wrong || '…'}</span></p>
                <p lang="bn" className="text-slate-800 dark:text-slate-100">{e.rule_bn}</p>
                <details>
                  <summary className="min-h-9 cursor-pointer font-semibold text-indigo-700 dark:text-indigo-300"><Localized value={P.showRight} /></summary>
                  <p lang="en" className="text-lg font-semibold text-emerald-800 dark:text-emerald-200">{e.right}</p>
                  <p lang="bn" className="text-sm text-slate-700 dark:text-slate-200">{e.explain_bn}</p>
                </details>
                {lessonOf.has(e.concept) && <Link to={englishPaths.part(lessonOf.get(e.concept).partId)} className={link}>📖 <Localized value={P.lesson} /> →</Link>}
              </li>
            ))}
          </ol>
          {recorded && <Localized value={P.notebook} as="p" className="mt-3 text-sm text-slate-600 dark:text-slate-300" />}
        </>
      )}
    </section>
  );
}

/** Sentence by sentence: what was asked, what the student wrote, and an accepted way. */
function Sentences({ list, extra = [] }) {
  return (
    <section className={card}>
      <ol className="space-y-5">
        {list.map((s) => {
          const verdict = s.maybe ? 'maybe' : s.verdict;
          return (
            <li key={s.index} className="border-b border-slate-200 pb-4 last:border-0 last:pb-0 dark:border-slate-800">
              <p lang="bn" className="font-semibold text-slate-900 dark:text-white">{s.bn}</p>
              {s.why_bn && s.en && <p lang="en" className="text-slate-800 dark:text-slate-100">{s.en}</p>}
              <p className="mt-1 flex flex-wrap items-center gap-2"><Localized value={P.verdict[verdict]} className={`${chip} ${verdictTone[verdict]}`} />{s.given && <span lang="en" className="text-lg text-slate-900 dark:text-white">{s.given}</span>}</p>
              {verdict !== 'correct' && P[`${verdict}Note`] && <Localized value={P[`${verdict}Note`]} as="p" className="mt-1 text-sm text-slate-600 dark:text-slate-300" />}
              {verdict === 'close' && s.mistakes.length > 0 && (
                <ul lang="bn" className="mt-1 list-disc space-y-1 pl-5 text-slate-800 dark:text-slate-100">{s.mistakes.map((m, i) => <li key={i}>{m.explain_bn}</li>)}</ul>
              )}
              {verdict !== 'correct' && <p lang="en" className="mt-1 font-semibold text-emerald-800 dark:text-emerald-200">{verdict === 'close' ? s.answer : s.model}</p>}
              {s.why_bn && verdict !== 'correct' && <p lang="bn" className="mt-1 text-slate-800 dark:text-slate-100">{s.why_bn}</p>}
              {s.alternatives.length > 0 && (
                <details className="mt-1 text-sm">
                  <summary className="min-h-9 cursor-pointer font-semibold text-indigo-700 dark:text-indigo-300"><Localized value={EN.para.otherWays} /></summary>
                  <ul lang="en" className="list-disc pl-5 text-slate-800 dark:text-slate-100">{[s.model, ...s.alternatives].map((a) => <li key={a}>{a}</li>)}</ul>
                </details>
              )}
              {['close', 'wrong'].includes(verdict) && s.lesson && <Link to={englishPaths.part(s.lesson.partId)} className={link}>📖 <Localized value={P.lesson} /> →</Link>}
            </li>
          );
        })}
      </ol>
      {extra.length > 0 && <div className="mt-4"><Localized value={P.extra} as="h3" className="text-sm font-bold text-slate-700 dark:text-slate-200" /><ul lang="en" className="mt-1 list-disc pl-5 text-slate-800 dark:text-slate-100">{extra.map((x) => <li key={x}>{x}</li>)}</ul></div>}
    </section>
  );
}
