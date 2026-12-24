import { useMemo, useState } from 'react';
import { Localized } from '../topic-hub/Localized';
import { IN } from '../../lib/indiaCopy';
import { useLanguagePreference } from '../../hooks/useLanguagePreference';

const ROUND = 10;
// Too small to tap on a phone-sized map; left out of the quiz.
const TOO_SMALL = new Set(['lakshadweep', 'puducherry', 'chandigarh', 'dnh_dd', 'andaman_nicobar', 'delhi', 'goa']);

const shuffle = (list) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

/**
 * Map quiz (WBCS asks map questions): the map without names; "Tap Odisha" or "Tap the state whose capital is
 * Bhubaneswar". A wrong tap shows both states. Ten questions a round; names and capitals come from the hub's own
 * state pages. `order` (ids) fixes the questions for tests.
 */
export default function MapQuiz({ map, entities, order = null }) {
  const { lang } = useLanguagePreference();
  const byId = useMemo(() => new Map(entities.map((e) => [e.id, e])), [entities]);
  const pool = useMemo(() => map.states.filter((s) => byId.has(s.id) && !TOO_SMALL.has(s.id)).map((s) => s.id), [map, byId]);
  const [mode, setMode] = useState('name');
  const [round, setRound] = useState(() => (order || shuffle(pool)).slice(0, ROUND));
  const [at, setAt] = useState(0);
  const [tapped, setTapped] = useState(null);
  const [score, setScore] = useState(0);

  const ask = round[at];
  const done = at >= round.length;
  const restart = (nextMode = mode) => {
    setMode(nextMode);
    setRound((order || shuffle(pool)).slice(0, ROUND));
    setAt(0);
    setTapped(null);
    setScore(0);
  };
  const tap = (id) => {
    if (done || tapped || !pool.includes(id)) return;
    setTapped(id);
    if (id === ask) setScore((s) => s + 1);
  };
  const nameOf = (id) => map.states.find((s) => s.id === id)?.name || { bn: id };
  const capitalMode = mode === 'capital';
  const target = ask && (capitalMode ? byId.get(ask)?.capital : nameOf(ask));

  const fill = (id) => {
    if (tapped && id === ask) return '#10b981';
    if (tapped && id === tapped) return '#f43f5e';
    return pool.includes(id) ? '#e2e8f0' : '#f1f5f9';
  };

  return (
    <section aria-labelledby="india-map-quiz" className="mt-8 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 sm:p-5 dark:bg-slate-900 dark:ring-slate-800">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="india-map-quiz" className="text-lg font-bold text-slate-900 dark:text-white">
          <span aria-hidden="true">🎯 </span><Localized value={IN.quizTitle} />
        </h2>
        <div role="group" aria-label="Quiz type" className="flex gap-2">
          {['name', 'capital'].map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={mode === m}
              onClick={() => restart(m)}
              className={`min-h-10 rounded-lg px-3 text-sm font-bold ring-1 ${mode === m ? 'bg-indigo-600 text-white ring-indigo-600' : 'text-indigo-700 ring-indigo-200 hover:bg-indigo-50 dark:text-indigo-300 dark:ring-indigo-500/40'}`}
            >
              <Localized value={m === 'name' ? IN.quizByName : IN.quizByCapital} />
            </button>
          ))}
        </div>
      </div>

      <div className="mt-3 min-h-16 rounded-xl bg-indigo-50 p-3 dark:bg-indigo-500/10" role="status">
        {done ? (
          <p className="font-bold text-slate-900 dark:text-white">
            <Localized value={IN.quizDone(score, round.length)} />{' '}
            <button type="button" onClick={() => restart()} className="ml-2 min-h-10 rounded-lg bg-indigo-600 px-3 text-sm font-bold text-white hover:bg-indigo-500">
              <Localized value={IN.quizAgain} />
            </button>
          </p>
        ) : (
          <>
            <p className="text-xs font-semibold text-indigo-700 dark:text-indigo-300"><Localized value={IN.quizProgress(at + 1, round.length, score)} /></p>
            <p className="text-lg font-extrabold text-slate-900 dark:text-white">
              <Localized value={capitalMode ? IN.quizAskCapital : IN.quizAskName} />{' '}
              <span className="text-indigo-700 dark:text-indigo-300">{target && <Localized value={target} />}</span>
            </p>
            {tapped && (
              <p className={`mt-1 text-sm font-bold ${tapped === ask ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'}`}>
                {tapped === ask ? <>✓ <Localized value={IN.askedRight} /></> : (
                  <>✗ <Localized value={IN.quizYouTapped} /> <Localized value={nameOf(tapped)} />. <Localized value={IN.quizRightIs} /> <Localized value={nameOf(ask)} />.</>
                )}
                <button type="button" onClick={() => { setAt((n) => n + 1); setTapped(null); }} className="ml-3 min-h-9 rounded-lg bg-indigo-600 px-3 text-sm font-bold text-white hover:bg-indigo-500">
                  <Localized value={IN.quizNext} /> →
                </button>
              </p>
            )}
          </>
        )}
      </div>

      <div className="mx-auto mt-3 max-w-xl overflow-hidden rounded-xl bg-sky-50 ring-1 ring-slate-200 dark:bg-slate-950 dark:ring-slate-700">
        <svg viewBox={`0 0 ${map.width} ${map.height}`} className="block h-auto max-h-[70vh] w-full" role="group" aria-label={IN.quizTitle.en}>
          <path d={map.land} className="fill-stone-100 dark:fill-slate-800" />
          {map.states.map((s) => (
            <path
              key={s.id}
              d={s.d}
              data-state={s.id}
              role={pool.includes(s.id) ? 'button' : undefined}
              aria-label={pool.includes(s.id) ? `${IN.quizMapState.en} ${map.states.indexOf(s) + 1}` : undefined}
              tabIndex={pool.includes(s.id) && !tapped && !done ? 0 : -1}
              onClick={() => tap(s.id)}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(s.id); } }}
              fill={fill(s.id)}
              stroke="#475569"
              strokeWidth="1"
              strokeLinejoin="round"
              className={pool.includes(s.id) && !tapped ? 'cursor-pointer hover:opacity-80 focus:outline-none' : ''}
            />
          ))}
          {tapped && [ask, tapped].filter((id, i, a) => a.indexOf(id) === i).map((id) => {
            const s = map.states.find((x) => x.id === id);
            return (
              <text key={id} x={s.label[0]} y={s.label[1]} textAnchor="middle" className="pointer-events-none fill-slate-900 stroke-white text-[13px] font-extrabold" strokeWidth="3" paintOrder="stroke">
                {s.name?.[lang] || s.name?.bn || id}
              </text>
            );
          })}
        </svg>
      </div>
    </section>
  );
}
