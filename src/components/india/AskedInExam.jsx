import { useState } from 'react';
import { Localized } from '../topic-hub/Localized';
import { IN } from '../../lib/indiaCopy';

const SHOW_FIRST = 5;

/**
 * "Asked in WBCS": official prelims questions on this page's topic (backend db/india/pyq_links.json). The student
 * taps an option; it is checked against the official answer key, then our explanation and the paper and key links
 * are shown. Answers are kept only while the page is open.
 */
export default function AskedInExam({ questions = [] }) {
  const [picked, setPicked] = useState({});
  const [all, setAll] = useState(false);
  if (!questions.length) return null;
  const shown = all ? questions : questions.slice(0, SHOW_FIRST);
  const done = Object.keys(picked).length;
  const right = questions.filter((q) => picked[q.id] === q.answer).length;
  return (
    <section aria-labelledby="india-asked" className="mt-6 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-violet-200 dark:bg-slate-900 dark:ring-violet-500/30">
      <h2 id="india-asked" className="text-lg font-bold text-slate-900 dark:text-white">
        <span aria-hidden="true">📝 </span><Localized value={IN.askedTitle} />
      </h2>
      <Localized value={IN.askedSub} as="p" className="mt-0.5 text-sm text-slate-500 dark:text-slate-400" />
      {done > 0 && (
        <p role="status" className="mt-2 text-sm font-semibold text-violet-700 dark:text-violet-300">
          <Localized value={IN.askedScore(right, done, questions.length)} />
        </p>
      )}
      <ol className="mt-4 space-y-4">
        {shown.map((q) => {
          const choice = picked[q.id];
          const answered = choice != null;
          const correct = q.options.find((o) => o.id === q.answer);
          return (
            <li key={q.id} className="rounded-xl bg-slate-50 p-4 ring-1 ring-slate-200 dark:bg-slate-800/60 dark:ring-slate-700">
              <span className="inline-block rounded-full bg-violet-100 px-2.5 py-0.5 text-xs font-bold text-violet-800 dark:bg-violet-500/20 dark:text-violet-200">
                <Localized value={IN.askedTag(q.year, q.no)} />
              </span>
              <p className="mt-2 font-semibold text-slate-900 dark:text-white">
                <Localized value={q.question} markdown inline highlight={[]} />
              </p>
              <div role="group" aria-label={q.id} className="mt-3 grid gap-2 sm:grid-cols-2">
                {q.options.map((o) => {
                  const isAnswer = o.id === q.answer;
                  const tone = !answered
                    ? 'bg-white ring-slate-300 hover:bg-violet-50 dark:bg-slate-900 dark:ring-slate-600 dark:hover:bg-violet-500/10'
                    : isAnswer
                      ? 'bg-emerald-50 ring-emerald-400 text-emerald-900 dark:bg-emerald-500/15 dark:text-emerald-100'
                      : o.id === choice
                        ? 'bg-rose-50 ring-rose-400 text-rose-900 dark:bg-rose-500/15 dark:text-rose-100'
                        : 'bg-white ring-slate-200 opacity-70 dark:bg-slate-900 dark:ring-slate-700';
                  return (
                    <button
                      key={o.id}
                      type="button"
                      disabled={answered}
                      aria-pressed={o.id === choice}
                      onClick={() => setPicked((p) => ({ ...p, [q.id]: o.id }))}
                      className={`flex min-h-11 items-start gap-2 rounded-lg px-3 py-2 text-left text-sm ring-1 ${tone}`}
                    >
                      <span className="font-bold">{o.id}.</span>
                      <Localized value={o.text} markdown inline highlight={[]} />
                    </button>
                  );
                })}
              </div>
              {answered && (
                <div className="mt-3 text-sm">
                  <p className={choice === q.answer ? 'font-bold text-emerald-700 dark:text-emerald-300' : 'font-bold text-rose-700 dark:text-rose-300'}>
                    {choice === q.answer ? (
                      <>✓ <Localized value={IN.askedRight} /></>
                    ) : (
                      <>✗ <Localized value={IN.askedWrong} />: {q.answer}. {correct && <Localized value={correct.text} markdown inline highlight={[]} />}</>
                    )}
                  </p>
                  {q.explanation && (
                    <p className="mt-1 text-slate-700 dark:text-slate-300">
                      <Localized value={IN.askedWhy} className="font-semibold" />: <Localized value={q.explanation} markdown inline highlight={[]} />
                    </p>
                  )}
                  <p className="mt-2 flex flex-wrap gap-3 text-xs">
                    {q.paperUrl && (
                      <a href={q.paperUrl} target="_blank" rel="noreferrer" className="font-semibold text-indigo-700 underline dark:text-indigo-300">
                        <Localized value={IN.askedPaper} /> ↗
                      </a>
                    )}
                    {q.answerKeyUrl && (
                      <a href={q.answerKeyUrl} target="_blank" rel="noreferrer" className="font-semibold text-indigo-700 underline dark:text-indigo-300">
                        <Localized value={IN.askedKey} /> ↗
                      </a>
                    )}
                  </p>
                </div>
              )}
            </li>
          );
        })}
      </ol>
      {!all && questions.length > SHOW_FIRST && (
        <button type="button" onClick={() => setAll(true)} className="mt-4 min-h-11 rounded-xl px-4 text-sm font-bold text-violet-700 ring-1 ring-violet-300 hover:bg-violet-50 dark:text-violet-300 dark:ring-violet-500/40 dark:hover:bg-violet-500/10">
          <Localized value={IN.askedMore(questions.length)} />
        </button>
      )}
    </section>
  );
}
