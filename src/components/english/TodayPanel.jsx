import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Localized } from '../topic-hub/Localized';
import { useLanguagePreference } from '../../hooks/useLanguagePreference';
import { canSpeak, speak } from '../../lib/pronounce';
import { bnNum } from '../../lib/bookCopy';
import { EN, englishPaths } from '../../lib/englishCopy';
import PlanCard from './PlanCard';

const T = EN.today;
const MEMORY_SHOWN = ['mastered', 'strong', 'learning', 'weak'];
const DAY = 86400000;
const cardBase = 'flex flex-col rounded-2xl p-5 shadow-sm ring-1';

/** Bengali first; the English stays hidden until the student has tried it, then can be heard. */
function SentenceCard({ sentence }) {
  const [shown, setShown] = useState(false);
  if (!sentence) return null;
  return (
    <section aria-labelledby="en-today-sentence" className={`${cardBase} bg-gradient-to-br from-amber-50 via-white to-orange-50 ring-amber-200 dark:from-amber-500/10 dark:via-slate-900 dark:to-slate-900 dark:ring-amber-500/30`}>
      <h2 id="en-today-sentence" className="text-sm font-bold uppercase tracking-wide text-amber-700 dark:text-amber-300">
        <span aria-hidden="true">☀️ </span><Localized value={T.sentenceTitle} />
      </h2>
      <p lang="bn" className="mt-2 text-xl font-bold leading-snug text-slate-900 dark:text-white">{sentence.bn}</p>
      {!shown ? (
        <>
          <Localized value={T.sentenceHint} as="p" className="mt-1 text-sm text-slate-600 dark:text-slate-300" />
          <button type="button" onClick={() => setShown(true)} className="mt-auto self-start rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-bold text-white hover:bg-amber-400">
            <Localized value={T.show} />
          </button>
        </>
      ) : (
        <>
          <p lang="en" className="mt-2 flex flex-wrap items-center gap-2 text-lg font-semibold text-indigo-800 dark:text-indigo-200">
            {sentence.en}
            {canSpeak() && (
              <button type="button" onClick={() => speak(sentence.en)} aria-label={`${T.listen.en}: ${sentence.en}`} className="rounded-full bg-indigo-100 px-2.5 py-1 text-sm hover:bg-indigo-200 dark:bg-indigo-500/20">
                🔊 <Localized value={T.listen} />
              </button>
            )}
          </p>
          {sentence.breakdown?.length > 0 && (
            <ul className="mt-2 flex flex-wrap gap-1.5 text-xs">
              {sentence.breakdown.map(([bn, en, role], i) => (
                <li key={i} className="rounded-full bg-white px-2 py-0.5 ring-1 ring-amber-200 dark:bg-slate-800 dark:ring-slate-700">
                  <span lang="bn">{bn}</span> = <b lang="en">{en}</b>{role && <span className="text-slate-500"> ({role})</span>}
                </li>
              ))}
            </ul>
          )}
          {sentence.note && <p lang="bn" className="mt-2 text-sm text-slate-700 dark:text-slate-300">{sentence.note}</p>}
          <Link to={englishPaths.part(sentence.lesson.partId)} className="mt-3 text-sm font-semibold text-indigo-700 hover:underline dark:text-indigo-300">
            <Localized value={T.fromLesson} />: <Localized value={sentence.lesson.title} /> →
          </Link>
        </>
      )}
    </section>
  );
}

function WeekCard({ student }) {
  const { lang } = useLanguagePreference();
  if (!student) return null;
  const { week, mistakes, memory } = student;
  const remembered = memory ? MEMORY_SHOWN.filter((k) => memory[k] > 0) : [];
  const now = Date.now();
  const label = (i) => new Date(now - (6 - i) * DAY).toLocaleDateString(lang === 'bn' ? 'bn-IN' : 'en-IN', { weekday: 'narrow' });
  return (
    <section aria-labelledby="en-today-week" className={`${cardBase} bg-white ring-slate-200 dark:bg-slate-900 dark:ring-slate-800`}>
      <h2 id="en-today-week" className="text-sm font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">
        <span aria-hidden="true">🔥 </span><Localized value={T.weekTitle} />
      </h2>
      <ol className="mt-3 flex justify-between gap-1" aria-label={T.weekTitle.en}>
        {week.active.map((on, i) => (
          <li key={i} className="flex flex-col items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
            <span className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${on ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-400 dark:bg-slate-800'} ${i === 6 ? 'ring-2 ring-emerald-300' : ''}`}>
              {on ? '✓' : ''}
            </span>
            {label(i)}
          </li>
        ))}
      </ol>
      <Localized value={week.streak ? T.streak(week.streak) : T.noStreak} as="p" className="mt-3 font-bold text-slate-900 dark:text-white" />
      {remembered.length > 0 && (
        <div className="mt-4 border-t border-slate-100 pt-3 dark:border-slate-800">
          <Localized value={T.memoryTitle} as="h3" className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400" />
          <ul className="mt-1.5 flex flex-wrap gap-1.5 text-xs text-slate-700 dark:text-slate-200">
            {remembered.map((k) => (
              <li key={k} className="rounded-full bg-slate-100 px-2.5 py-1 dark:bg-slate-800"><Localized value={EN.memory[k]} /> <b>{lang === 'bn' ? bnNum(memory[k]) : memory[k]}</b></li>
            ))}
          </ul>
        </div>
      )}
      {mistakes.open > 0 && (
        <Link to={englishPaths.mistakes()} className="mt-auto pt-3 text-sm font-semibold text-rose-700 hover:underline dark:text-rose-300">
          📒 <Localized value={T.mistakesOpen(mistakes.open)} /> →
        </Link>
      )}
    </section>
  );
}

/** The "today" part of the English home: the plan first, then the sentence of the day and the week. */
export default function TodayPanel({ today, userId = null }) {
  if (!today) return null;
  const { sentence, student, plan } = today;
  return (
    <div className={`mt-6 grid gap-4 ${student ? 'lg:grid-cols-2' : ''}`}>
      {plan && <div className={student ? 'lg:col-span-2' : ''}><PlanCard plan={plan} userId={userId} signedIn={Boolean(student)} /></div>}
      <SentenceCard sentence={sentence} />
      <WeekCard student={student} />
    </div>
  );
}
