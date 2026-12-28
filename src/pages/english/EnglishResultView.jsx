import { Link } from 'react-router-dom';
import { Localized } from '../../components/topic-hub/Localized';
import { EN, englishPaths } from '../../lib/englishCopy';
import { btnPrimary, btnSecondary, card, chip } from './shared';
import { ItemFeedback } from './QuizItems';
import { isPos } from './PosItems';
import PosReport from './PosReport';

const tone = (accuracy) =>
  accuracy >= 85 ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200'
    : accuracy >= 60 ? 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-200'
      : 'bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-200';

/**
 * Result of a submitted English quiz (POST /english/quiz/submit): score, topic table, forgotten and weak topics with
 * the lessons to re-read, and every question with the right answer and explanation.
 */
export default function EnglishResultView({ items, result, signedIn, onRetry, backTo, retryLabel = EN.quiz.tryAgain, backLabel = EN.quiz.backToLesson }) {
  const { score, summary } = result;
  const byConcept = new Map((summary?.concepts || []).map((c) => [c.id, c]));
  const titleOf = (id) => byConcept.get(id)?.title || { en: id, bn: id };
  const resultFor = new Map(result.results.map((r) => [r.itemId, r]));

  return (
    <div className="mt-6 space-y-5">
      <section className={card} aria-labelledby="result-h">
        <h2 id="result-h" className="text-lg font-bold text-slate-900 dark:text-white"><Localized value={EN.quiz.resultTitle} /></h2>
        <p className="mt-2 flex items-baseline gap-3">
          <span className="text-4xl font-extrabold text-slate-900 dark:text-white">{score.percent}%</span>
          <Localized value={EN.quiz.score(score.correct, score.total)} className="font-semibold text-slate-700 dark:text-slate-200" />
        </p>
        <Localized value={EN.quiz.counts(score.wrong, score.skipped)} as="p" className="mt-1 text-sm text-slate-600 dark:text-slate-300" />
        {score.unsure > 0 && <Localized value={EN.quiz.unsureCount(score.unsure)} as="p" className="mt-1 text-sm text-amber-800 dark:text-amber-200" />}
        <Localized value={signedIn && result.recorded ? EN.quiz.saved : EN.quiz.guestNote} as="p" className="mt-3 text-sm text-slate-500 dark:text-slate-400" />
        {signedIn && result.recorded && result.score.wrong > 0 && (
          <Link to={englishPaths.mistakes()} className="mt-2 inline-block text-sm font-semibold text-indigo-700 hover:underline dark:text-indigo-300"><Localized value={EN.mistakes.openNotebook} /> →</Link>
        )}
        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button" className={btnPrimary} onClick={onRetry}><Localized value={retryLabel} /></button>
          <Link to={backTo} className={btnSecondary}><Localized value={backLabel} /></Link>
        </div>
      </section>

      {result.pos && <PosReport report={result.pos} />}

      {!result.pos && summary?.recommendations?.length > 0 && (
        <section className={card} aria-labelledby="rec-h">
          <h2 id="rec-h" className="text-lg font-bold text-slate-900 dark:text-white"><Localized value={summary.forgotten.length ? EN.quiz.forgottenTitle : EN.quiz.weakTitle} /></h2>
          <ul className="mt-3 space-y-2">
            {summary.recommendations.map((r) => (
              <li key={r.partId} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200 dark:bg-slate-800/50 dark:ring-slate-700">
                <span className="flex flex-wrap items-center gap-2">
                  <Localized value={EN.quiz.reasons[r.reason]} className={`${chip} ${r.reason === 'forgotten' ? 'bg-violet-100 text-violet-800 dark:bg-violet-500/20 dark:text-violet-200' : 'bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-200'}`} />
                  {r.concepts.map((c) => <Localized key={c} value={titleOf(c)} className="font-semibold text-slate-900 dark:text-white" />)}
                </span>
                <Link to={englishPaths.part(r.partId)} className="text-sm font-bold text-indigo-700 hover:underline dark:text-indigo-300">
                  <Localized value={EN.quiz.readAgain} /> →
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {!result.pos && summary?.concepts?.length > 0 && (
        <section className={card} aria-labelledby="topics-h">
          <h2 id="topics-h" className="text-lg font-bold text-slate-900 dark:text-white"><Localized value={EN.quiz.byTopic} /></h2>
          <ul className="mt-3 divide-y divide-slate-200 dark:divide-slate-800">
            {summary.concepts.map((c) => (
              <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <Localized value={c.title || { en: c.id, bn: c.id }} className="text-slate-900 dark:text-white" />
                <span className="flex items-center gap-2 text-sm">
                  <span className="text-slate-600 dark:text-slate-300">{c.correct}/{c.total}</span>
                  <span className={`${chip} ${tone(c.accuracy)}`}>{c.accuracy}%</span>
                  {EN.memory[c.memory] && <Localized value={EN.memory[c.memory]} className={`${chip} bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300`} />}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="review-h" className="space-y-3">
        <h2 id="review-h" className="text-lg font-bold text-slate-900 dark:text-white"><Localized value={EN.quiz.review} /></h2>
        <ol className="space-y-3">
          {items.map((it, i) => {
            const r = resultFor.get(it.id);
            return (
              <li key={it.id} className={card}>
                <p className="text-sm font-semibold text-slate-500 dark:text-slate-400"><Localized value={EN.quiz.questionOf(i + 1, items.length)} /></p>
                {it.prompt?.bn && <p lang="bn" className="mt-1 font-semibold text-slate-900 dark:text-white">{it.prompt.bn.replaceAll('**', '')}</p>}
                {it.prompt?.en && !isPos(it) && <p lang="en" className="mt-1 text-slate-900 dark:text-white">{it.prompt.en}</p>}
                {(it.type === 'error' || it.type === 'repair') && <p lang="en" className="mt-1 text-slate-900 dark:text-white">{it.segments.join(' ')}</p>}
                <div className="mt-3"><ItemFeedback item={it} result={r} /></div>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
