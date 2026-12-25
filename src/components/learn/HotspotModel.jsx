import { useMemo, useState } from 'react';
import { Localized } from '../topic-hub/Localized';
import { BOOK, bnNum } from '../../lib/bookCopy';

const M = BOOK.model;

function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * An interactive picture (models.json): numbered points on a Commons diagram. Explore: tap a point (or a chip) to
 * read about that part and jump to its section. Test yourself: the name is given, the student taps the point.
 * `view` crops the picture to a band (percent of its height) so a tall diagram shows only the useful part.
 */
export default function HotspotModel({ model, onSection, shuffleFn = shuffle }) {
  const view = model.view || { top: 0, bottom: 100 };
  const band = view.bottom - view.top;
  const [ratio, setRatio] = useState(null); // natural width / height of the whole picture
  const [failed, setFailed] = useState(false);
  const [mode, setMode] = useState('explore');
  const [selected, setSelected] = useState(null);
  const [labels, setLabels] = useState(false);
  const [quiz, setQuiz] = useState(null); // { order, i, right, answer: null | { id, ok } }
  const byId = useMemo(() => Object.fromEntries(model.hotspots.map((h) => [h.id, h])), [model.hotspots]);

  if (failed) return null;

  const startQuiz = () => {
    setMode('quiz');
    setSelected(null);
    setQuiz({ order: shuffleFn(model.hotspots.map((h) => h.id)), i: 0, right: 0, answer: null });
  };
  const target = quiz && quiz.i < quiz.order.length ? byId[quiz.order[quiz.i]] : null;

  const tap = (id) => {
    if (mode === 'explore') { setSelected(id); return; }
    if (!target || quiz.answer) return;
    const ok = id === target.id;
    setQuiz((q) => ({ ...q, right: q.right + (ok ? 1 : 0), answer: { id, ok } }));
  };
  const nextQuestion = () => setQuiz((q) => ({ ...q, i: q.i + 1, answer: null }));

  const current = mode === 'explore' && selected ? byId[selected] : null;
  const index = current ? model.hotspots.indexOf(current) : -1;
  const step = (d) => setSelected(model.hotspots[(index + d + model.hotspots.length) % model.hotspots.length].id);

  const dotTone = (h) => {
    if (mode === 'quiz' && quiz?.answer) {
      if (h.id === target?.id) return 'bg-emerald-500 text-white ring-emerald-200 scale-125';
      if (h.id === quiz.answer.id && !quiz.answer.ok) return 'bg-rose-500 text-white ring-rose-200';
    }
    if (mode === 'explore' && h.id === selected) return 'bg-indigo-600 text-white ring-indigo-200 scale-125';
    return 'bg-white text-indigo-700 ring-indigo-500/70 hover:bg-indigo-50';
  };

  return (
    <section aria-label={model.title} lang="bn" className="overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-50 via-white to-sky-50 ring-1 ring-indigo-200 dark:from-indigo-500/10 dark:via-slate-900 dark:to-slate-900 dark:ring-indigo-500/30">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-indigo-100 px-4 py-3 dark:border-indigo-500/20">
        <div className="min-w-0">
          <Localized value={M.badge} className="text-[11px] font-extrabold uppercase tracking-wide text-indigo-600 dark:text-indigo-300" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">{model.title}</h3>
        </div>
        <div role="radiogroup" aria-label={M.badge.en} className="flex rounded-full bg-white p-1 ring-1 ring-indigo-200 dark:bg-slate-900 dark:ring-slate-700">
          {[['explore', M.explore, () => { setMode('explore'); setQuiz(null); }], ['quiz', M.quiz, startQuiz]].map(([k, label, on]) => (
            <button key={k} type="button" role="radio" aria-checked={mode === k} onClick={on} className={`min-h-9 rounded-full px-3 text-sm font-semibold ${mode === k ? 'bg-indigo-600 text-white' : 'text-slate-700 hover:bg-indigo-50 dark:text-slate-200'}`}>
              <Localized value={label} />
            </button>
          ))}
        </div>
      </header>

      <div className="grid gap-4 p-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div className="relative mx-auto w-full max-w-sm overflow-hidden rounded-xl bg-white/70 dark:bg-white/90" style={{ aspectRatio: ratio ? `${ratio * (100 / band)}` : '3 / 4' }}>
          <div className="absolute inset-x-0" style={{ top: `${(-view.top / band) * 100}%`, height: `${(100 / band) * 100}%` }}>
            <img
              src={model.src}
              alt={model.alt}
              decoding="async"
              onLoad={(e) => { const r = e.currentTarget.naturalWidth / e.currentTarget.naturalHeight; setRatio(Number.isFinite(r) && r > 0 ? r : 0.75); }}
              onError={() => setFailed(true)}
              className="h-full w-full select-none object-fill"
              draggable="false"
            />
            {ratio && model.hotspots.map((h, i) => (
              <button
                key={h.id}
                type="button"
                onClick={() => tap(h.id)}
                aria-label={mode === 'quiz' ? `${bnNum(i + 1)}` : h.name}
                aria-pressed={mode === 'explore' ? h.id === selected : undefined}
                className={`absolute grid size-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-xs font-bold shadow-md ring-4 transition motion-reduce:transition-none ${dotTone(h)}`}
                style={{ left: `${h.x}%`, top: `${h.y}%` }}
              >
                {bnNum(i + 1)}
                {labels && mode === 'explore' && (
                  <span className="pointer-events-none absolute left-full top-1/2 ml-1 -translate-y-1/2 whitespace-nowrap rounded bg-slate-900/80 px-1.5 py-0.5 text-[11px] font-semibold text-white">{h.name}</span>
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="min-w-0">
          {mode === 'explore' ? (
            <>
              {current ? (
                <div className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-700" aria-live="polite">
                  <p className="flex flex-wrap items-baseline gap-2">
                    <span className="grid size-7 place-items-center rounded-full bg-indigo-600 text-xs font-bold text-white">{bnNum(index + 1)}</span>
                    <span className="text-lg font-bold text-slate-900 dark:text-white">{current.name}</span>
                    {current.en && <span lang="en" className="text-sm text-slate-500">({current.en})</span>}
                  </p>
                  <p className="mt-2 leading-relaxed text-slate-800 dark:text-slate-100">{current.body}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {current.section && onSection && (
                      <button type="button" onClick={() => onSection(current.section)} className="min-h-9 rounded-lg bg-indigo-600 px-3 text-sm font-semibold text-white hover:bg-indigo-500">
                        📖 <Localized value={M.readSection} />
                      </button>
                    )}
                    <button type="button" onClick={() => step(-1)} className="min-h-9 rounded-lg px-3 text-sm font-semibold text-indigo-700 ring-1 ring-indigo-200 hover:bg-indigo-50 dark:text-indigo-300 dark:ring-slate-700">← <Localized value={M.prev} /></button>
                    <button type="button" onClick={() => step(1)} className="min-h-9 rounded-lg px-3 text-sm font-semibold text-indigo-700 ring-1 ring-indigo-200 hover:bg-indigo-50 dark:text-indigo-300 dark:ring-slate-700"><Localized value={M.next} /> →</button>
                  </div>
                </div>
              ) : (
                <p className="rounded-xl bg-white/80 p-4 text-slate-700 ring-1 ring-slate-200 dark:bg-slate-900 dark:text-slate-200 dark:ring-slate-700">{model.intro}</p>
              )}
              <div className="mt-3 flex items-center justify-between gap-2">
                <Localized value={M.parts} className="text-xs font-bold uppercase tracking-wide text-slate-500" />
                <label className="flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                  <input type="checkbox" checked={labels} onChange={(e) => setLabels(e.target.checked)} className="size-4 accent-indigo-600" />
                  <Localized value={M.labels} />
                </label>
              </div>
              <ul className="mt-2 flex flex-wrap gap-1.5">
                {model.hotspots.map((h, i) => (
                  <li key={h.id}>
                    <button type="button" onClick={() => setSelected(h.id)} className={`min-h-8 rounded-full px-2.5 text-xs font-semibold ring-1 ${h.id === selected ? 'bg-indigo-600 text-white ring-indigo-600' : 'bg-white text-slate-700 ring-slate-200 hover:bg-indigo-50 dark:bg-slate-900 dark:text-slate-200 dark:ring-slate-700'}`}>
                      {bnNum(i + 1)}. {h.name}
                    </button>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <div className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-700" aria-live="polite">
              {target ? (
                <>
                  <p className="text-xs font-semibold text-slate-500">{bnNum(quiz.i + 1)} / {bnNum(quiz.order.length)}</p>
                  <Localized value={M.find(target.name)} as="p" className="mt-1 text-xl font-bold text-slate-900 dark:text-white" />
                  {!quiz.answer && <Localized value={M.pick} as="p" className="mt-1 text-sm text-slate-600 dark:text-slate-300" />}
                  {quiz.answer && (
                    <>
                      <Localized
                        value={quiz.answer.ok ? M.right : M.wrong(byId[quiz.answer.id].name)}
                        as="p"
                        className={`mt-2 font-semibold ${quiz.answer.ok ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'}`}
                      />
                      <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-200">{target.body}</p>
                      <button type="button" onClick={nextQuestion} className="mt-3 min-h-10 rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white hover:bg-indigo-500">
                        <Localized value={M.next} /> →
                      </button>
                    </>
                  )}
                </>
              ) : (
                <>
                  <Localized value={M.score(quiz.right, quiz.order.length)} as="p" className="text-xl font-bold text-slate-900 dark:text-white" />
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700" aria-hidden="true">
                    <div className="h-full rounded-full bg-emerald-500" style={{ width: `${Math.round((quiz.right / quiz.order.length) * 100)}%` }} />
                  </div>
                  <button type="button" onClick={startQuiz} className="mt-3 min-h-10 rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white hover:bg-indigo-500">
                    <Localized value={M.again} />
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
      <p className="border-t border-indigo-100 px-4 py-2 text-[11px] text-slate-500 dark:border-indigo-500/20 dark:text-slate-400">
        <Localized value={BOOK.figureCredit} />: {model.credit} · {model.license} ·{' '}
        <a href={model.page} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">Wikimedia Commons</a>
      </p>
    </section>
  );
}
