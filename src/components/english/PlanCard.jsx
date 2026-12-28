import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Localized } from '../topic-hub/Localized';
import { EN, englishPaths } from '../../lib/englishCopy';

const P = EN.plan;
const SIZES = [15, 30, 60];
const SHOWN = 2; // topics named in the recall row
const ICONS = { recall: '🔁', lesson: '📖', vocabulary: '🔤', sentence: '🧩', writing: '✍️', speaking: '🗣️' };
const link = 'font-semibold text-indigo-700 hover:underline dark:text-indigo-300';

// The chosen minutes stay; skipped blocks come back the next day.
const keyOf = (userId) => `edtech:english:plan:${userId || 'guest'}`;
const dayKey = () => new Date().toLocaleDateString('en-CA');
function readChoice(userId) {
  try {
    const c = JSON.parse(localStorage.getItem(keyOf(userId))) || {};
    return { minutes: SIZES.includes(c.minutes) ? c.minutes : null, day: c.day, skipped: c.day === dayKey() && Array.isArray(c.skipped) ? c.skipped : [] };
  } catch {
    return { minutes: null, skipped: [] };
  }
}

function open(block) {
  switch (block.id) {
    case 'recall': return englishPaths.revision({ concepts: block.concepts.map((c) => c.id), mode: 'practice' });
    case 'lesson': return englishPaths.part(block.lesson.partId);
    case 'vocabulary': return '/vocabulary?tab=today';
    case 'sentence': return block.paragraph ? englishPaths.paragraph(block.paragraph.id) : englishPaths.revision({ concepts: block.concepts.map((c) => c.id), mode: 'practice' });
    case 'writing': return englishPaths.writingTask(block.task.id);
    default: return englishPaths.spokenLesson(block.spoken.id);
  }
}

function What({ block }) {
  if (block.lesson) return <><Localized value={block.lesson.chapterTitle} /> · <Localized value={block.lesson.title} /></>;
  const one = block.paragraph || block.task || block.spoken;
  if (one) return <Localized value={one.title} />;
  const concepts = (block.concepts || []).filter((c) => c.title);
  if (!concepts.length) return <Localized value={P.todaysWords} />;
  const more = concepts.length - SHOWN;
  return (
    <>
      {concepts.slice(0, SHOWN).map((c, i) => <span key={c.id}>{i > 0 && ', '}<Localized value={c.title} /></span>)}
      {more > 0 && <> <Localized value={P.moreTopics(more)} /></>}
    </>
  );
}

/** "আজকের পড়া": the student picks 15, 30 or 60 minutes; each part says why it is there, and can be skipped. */
export default function PlanCard({ plan, userId, signedIn }) {
  const [choice, setChoice] = useState(() => readChoice(userId));
  const minutes = plan.comeback && choice.day !== dayKey() ? plan.suggested : choice.minutes || plan.suggested;
  const blocks = plan.sizes[minutes] || [];
  const skipped = new Set(choice.skipped);
  const left = blocks.filter((b) => !b.done && !skipped.has(b.id));

  const save = (change) => {
    const next = { ...choice, day: dayKey(), minutes, ...change };
    setChoice(next);
    try { localStorage.setItem(keyOf(userId), JSON.stringify(next)); } catch { /* private mode: only for this visit */ }
  };
  const toggle = (id) => save({ skipped: skipped.has(id) ? choice.skipped.filter((x) => x !== id) : [...choice.skipped, id] });

  return (
    <section aria-labelledby="en-plan" className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-indigo-200 sm:p-5 dark:bg-slate-900 dark:ring-indigo-500/30">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="en-plan" className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white"><Localized value={P.title} /></h2>
        <div role="group" aria-label={P.pick.en} className="flex gap-1.5">
          {SIZES.map((n) => (
            <button key={n} type="button" aria-pressed={n === minutes} onClick={() => save({ minutes: n })} className={`min-h-9 rounded-full px-3 text-sm font-bold ring-1 ${n === minutes ? 'bg-indigo-600 text-white ring-indigo-600' : 'bg-white text-slate-700 ring-slate-300 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-200 dark:ring-slate-700'}`}>
              <Localized value={P.minutes(n)} />
            </button>
          ))}
        </div>
      </div>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
        <Localized value={plan.comeback ? P.comeback : plan.exam ? P.exam(plan.exam.daysLeft) : P.hint} />
        {plan.exam && <> <Link to={englishPaths.book()} className={link}><Localized value={P.more} /></Link></>}
      </p>
      {blocks.length > 0 && !left.length && <p role="status" className="mt-3 rounded-xl bg-emerald-50 p-3 font-semibold text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-200">🎉 <Localized value={P.all} /></p>}
      <ul className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
        {blocks.map((b) => {
          const off = skipped.has(b.id);
          return (
            <li key={b.id} data-block={b.id} className={`flex items-center gap-3 py-3 ${b.done || off ? 'opacity-60' : ''}`}>
              <span aria-hidden="true" className="text-xl">{b.done ? '✅' : ICONS[b.id]}</span>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400"><Localized value={P.blocks[b.id]} /> · <Localized value={P.minutes(b.minutes)} /></p>
                {!(b.id === 'recall' && !b.concepts.length) && <p className={`font-semibold text-slate-900 dark:text-white ${off ? 'line-through' : ''}`}><What block={b} /></p>}
                {!b.done && !off && <p className="text-sm text-slate-600 dark:text-slate-300"><Localized value={P.reasons[b.reason]} />{b.isNew && ['sentence', 'writing'].includes(b.id) && <> · <Localized value={P.isNew} /></>}</p>}
              </div>
              {b.done ? <Localized value={P.done} className="shrink-0 text-sm font-semibold text-emerald-700 dark:text-emerald-300" /> : (
                <div className="flex shrink-0 flex-col items-center gap-1 sm:flex-row-reverse sm:gap-3">
                  {!off && <Link to={open(b)} aria-label={`${P.start.en}: ${P.blocks[b.id].en}`} className="inline-flex min-h-10 items-center rounded-xl bg-indigo-600 px-4 text-sm font-bold text-white hover:bg-indigo-500"><Localized value={P.start} /></Link>}
                  <button type="button" onClick={() => toggle(b.id)} aria-label={`${(off ? P.undo : P.skip).en}: ${P.blocks[b.id].en}`} className="min-h-9 px-2 text-xs font-semibold text-slate-500 hover:underline dark:text-slate-400"><Localized value={off ? P.undo : P.skip} /></button>
                </div>
              )}
            </li>
          );
        })}
      </ul>
      {!signedIn && <p className="mt-2 text-sm text-slate-600 dark:text-slate-300"><Localized value={P.signIn} /> <Link to="/login" className={link}><Localized value={EN.today.signIn} /></Link></p>}
    </section>
  );
}
