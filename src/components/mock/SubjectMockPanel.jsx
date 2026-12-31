import { useMemo, useState } from 'react';
import { SUBJECT_MOCK as C } from '../../lib/i18n';
import { band, chapterFacts } from '../../lib/ladder';
import { lessonProgress } from '../../lib/learnProgress';
import { useLearnStatus } from '../learn/useLearnStatus';
import { Localized } from '../topic-hub/Localized';
import GkMockDialog from '../gk/GkMockDialog';

/** A chapter counts as studied after its lesson, a cleared quiz, or enough recent answers. */
function isStudied(subject, topic, mastery) {
  const { cleared } = chapterFacts(subject, topic);
  return lessonProgress(subject, topic).completed || Object.values(cleared).some(Boolean) || band(mastery) != null;
}

const button = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500';
const quiet = 'min-h-10 rounded-lg px-3 text-sm font-semibold text-indigo-700 ring-1 ring-indigo-200 hover:bg-indigo-50 dark:text-indigo-300 dark:ring-indigo-500/30 dark:hover:bg-indigo-500/10';

/**
 * Mock test for a subject of an exam (chapter list page): over the whole subject, or over the
 * chapters the student ticks, with a shortcut for the ones already studied.
 * @param {{ category: string, subject: string, subjectName: {en,bn}, topics: { code, name, questionCount }[] }} props
 */
export default function SubjectMockPanel({ category, subject, subjectName, topics }) {
  const status = useLearnStatus(subject);
  const usable = useMemo(() => topics.filter((t) => t.questionCount > 0), [topics]);
  const topicNames = useMemo(() => Object.fromEntries(topics.map((t) => [t.code, t.name])), [topics]);
  const [choosing, setChoosing] = useState(false);
  const [picked, setPicked] = useState(() => new Set());
  const [test, setTest] = useState(null); // null, or { topics, name } for the setup dialog
  if (!usable.length) return null;

  const studied = usable.filter((t) => isStudied(subject, t.code, status.mastery[t.code])).map((t) => t.code);
  const chosen = usable.filter((t) => picked.has(t.code));
  const toggle = (code) =>
    setPicked((prev) => {
      const next = new Set(prev);
      if (!next.delete(code)) next.add(code);
      return next;
    });

  return (
    <section aria-labelledby="subject-mock-title" className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-indigo-200 sm:p-5 dark:bg-slate-900 dark:ring-indigo-500/30">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          <h2 id="subject-mock-title" className="text-lg font-bold text-slate-900 dark:text-white">
            <span aria-hidden="true">⏱️ </span>
            <Localized value={C.title} />
          </h2>
          <Localized value={C.hint} as="p" className="mt-0.5 text-sm text-slate-600 dark:text-slate-300" />
        </div>
        <div className="grid shrink-0 gap-2 sm:grid-cols-2">
          <button type="button" onClick={() => setTest({ topics: [], name: undefined })} className={`${button} bg-indigo-600 text-white hover:bg-indigo-500`}>
            <Localized value={C.whole} />
          </button>
          <button
            type="button"
            aria-expanded={choosing}
            onClick={() => setChoosing((v) => !v)}
            className={`${button} text-indigo-700 ring-1 ring-indigo-300 hover:bg-indigo-50 dark:text-indigo-300 dark:ring-indigo-500/40 dark:hover:bg-indigo-500/10`}
          >
            <Localized value={C.choose} />
            <span aria-hidden="true">{choosing ? '▲' : '▼'}</span>
          </button>
        </div>
      </div>

      {choosing && (
        <div className="mt-4 border-t border-slate-200 pt-4 dark:border-slate-800">
          <div className="flex flex-wrap gap-2">
            {studied.length > 0 && (
              <button type="button" onClick={() => setPicked(new Set(studied))} className={quiet}>
                <Localized value={C.studied(studied.length)} />
              </button>
            )}
            <button type="button" onClick={() => setPicked(new Set(usable.map((t) => t.code)))} className={quiet}>
              <Localized value={C.all} />
            </button>
            {chosen.length > 0 && (
              <button type="button" onClick={() => setPicked(new Set())} className={quiet}>
                <Localized value={C.clear} />
              </button>
            )}
          </div>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {usable.map((t) => (
              <li key={t.code}>
                <label
                  className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-sm ring-1 ${
                    picked.has(t.code) ? 'bg-indigo-50 ring-2 ring-indigo-500 dark:bg-indigo-500/15' : 'ring-slate-200 hover:bg-slate-50 dark:ring-slate-700 dark:hover:bg-slate-800'
                  }`}
                >
                  <input type="checkbox" checked={picked.has(t.code)} onChange={() => toggle(t.code)} className="size-5 shrink-0 accent-indigo-600" />
                  <Localized value={t.name} className="min-w-0 flex-1 font-semibold text-slate-900 dark:text-white" />
                  {studied.includes(t.code) && <Localized value={C.studiedTag} className="shrink-0 text-xs font-semibold text-emerald-700 dark:text-emerald-300" />}
                </label>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={!chosen.length}
              onClick={() => setTest({ topics: chosen.map((t) => t.code), name: chosen.length === 1 ? chosen[0].name : C.nChapters(chosen.length) })}
              className={`${button} w-full bg-indigo-600 text-white hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto`}
            >
              <Localized value={chosen.length ? C.start(chosen.length) : C.pickFirst} />
            </button>
            {chosen.length > 1 && <Localized value={C.evenly} as="p" className="text-xs text-slate-500 dark:text-slate-400" />}
          </div>
        </div>
      )}

      {test && (
        <GkMockDialog
          open
          onClose={() => setTest(null)}
          category={category}
          subject={subject}
          subjectName={subjectName}
          topics={test.topics}
          name={test.name}
          topicNames={topicNames}
          chooseScope={false}
        />
      )}
    </section>
  );
}
