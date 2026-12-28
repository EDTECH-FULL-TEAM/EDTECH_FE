import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Localized, MathMarkdown } from '../../components/topic-hub/Localized';
import { BOOK } from '../../lib/bookCopy';
import { EN, englishPaths } from '../../lib/englishCopy';
import { isStudied, markParagraph, studiedCount } from '../../lib/englishReading';
import { card, chip } from './shared';

const T = EN.reading;

/** Each level's colours: the soft background behind a picture and the strip on its card. */
export const levelLook = {
  easy: { wash: 'from-emerald-400 to-teal-500', ring: 'ring-emerald-200 dark:ring-emerald-500/30', dot: 'bg-emerald-500' },
  medium: { wash: 'from-amber-400 to-orange-500', ring: 'ring-amber-200 dark:ring-amber-500/30', dot: 'bg-amber-500' },
  exam: { wash: 'from-violet-500 to-fuchsia-500', ring: 'ring-violet-200 dark:ring-violet-500/30', dot: 'bg-violet-500' },
};

/** Five colours for the five grammar rows; each also has its number, so colour is never the only sign. */
const MARKS = [
  'bg-amber-200/70 dark:bg-amber-400/25',
  'bg-sky-200/70 dark:bg-sky-400/25',
  'bg-emerald-200/70 dark:bg-emerald-400/25',
  'bg-fuchsia-200/60 dark:bg-fuchsia-400/25',
  'bg-orange-200/70 dark:bg-orange-400/25',
];
const mark = (n) => MARKS[(n - 1) % MARKS.length];

/** The passage's photo; its level's colours show while it loads, or alone if it cannot load. */
export function ReadingPicture({ passage, className = '', eager = false }) {
  const [failed, setFailed] = useState(false);
  const { picture, level } = passage;
  return (
    <div className={`overflow-hidden bg-gradient-to-br ${levelLook[level].wash} ${className}`}>
      {picture && !failed && <img src={picture.src} alt={picture.alt} loading={eager ? 'eager' : 'lazy'} decoding="async" onError={() => setFailed(true)} className="h-full w-full object-cover" />}
    </div>
  );
}

export function PictureCredit({ picture }) {
  if (!picture) return null;
  return (
    <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
      <Localized value={BOOK.figureCredit} />: {picture.credit} · {picture.license} · <a href={picture.page} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">Wikimedia Commons</a>
    </p>
  );
}

/** How much of a passage's grammar the student has studied: one dot per topic, and the count in words. */
export function GrammarMeter({ passage, progress }) {
  const total = passage.grammar?.length || 0;
  if (!total) return null;
  const done = studiedCount(passage, progress);
  return (
    <p className="mt-2 flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
      <span aria-hidden="true" className="flex gap-1">
        {passage.grammar.map((g, i) => <span key={g.id} className={`h-2 w-2 rounded-full ${i < done ? levelLook[passage.level].dot : 'bg-slate-200 dark:bg-slate-700'}`} />)}
      </span>
      <Localized value={T.grammarCount(done, total)} />
    </p>
  );
}

/** Before the test: the grammar this passage uses, which of it is studied, and the lesson for each topic. */
export function GrammarBefore({ passage, progress }) {
  const total = passage.grammar?.length || 0;
  if (!total) return null;
  const done = studiedCount(passage, progress);
  return (
    <section className={card} aria-labelledby="grammar-before">
      <h2 id="grammar-before" className="text-lg font-bold text-slate-900 dark:text-white"><Localized value={T.grammarTitle} /></h2>
      <Localized value={done === total ? T.grammarReady : T.grammarSome(total - done)} as="p" className="mt-1 text-sm text-slate-700 dark:text-slate-200" />
      <ul className="mt-3 space-y-2">
        {passage.grammar.map((g) => {
          const ok = isStudied(g, progress);
          return (
            <li key={g.id}>
              <Link to={englishPaths.part(g.parts[0])} className={`flex min-h-11 flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-xl px-3 py-2 ring-1 ${ok ? 'bg-emerald-50 ring-emerald-200 hover:bg-emerald-100 dark:bg-emerald-500/10 dark:ring-emerald-500/30' : 'bg-amber-50 ring-amber-200 hover:bg-amber-100 dark:bg-amber-500/10 dark:ring-amber-500/30'}`}>
                <Localized value={g.title} className="font-semibold text-slate-900 dark:text-white" />
                <Localized value={ok ? T.studied : T.studyIt} className={`text-sm font-bold ${ok ? 'text-emerald-800 dark:text-emerald-300' : 'text-amber-900 dark:text-amber-200'}`} />
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** After the test: the story again with its grammar marked and numbered, then why each form is used. */
export function GrammarAfter({ test, progress }) {
  const rows = test.grammar || [];
  return (
    <section className="mt-8" aria-labelledby="grammar-after">
      <h2 id="grammar-after" className="text-lg font-bold text-slate-900 dark:text-white"><Localized value={rows.length ? T.grammarTitle : T.passage} /></h2>
      {rows.length > 0 && <Localized value={T.grammarAfter} as="p" className="mt-1 text-sm text-slate-600 dark:text-slate-300" />}
      <article lang="en" className={`${card} mt-3 space-y-4 text-lg leading-loose text-slate-900 dark:text-slate-100`} aria-label={T.passage.en}>
        {test.text.map((p) => (
          <p key={p}>
            {markParagraph(p, rows).map((s, i) => (s.n ? <mark key={i} className={`rounded px-1 py-0.5 text-inherit ${mark(s.n)}`}>{s.text}<sup className="ml-0.5 text-xs font-bold">{s.n}</sup></mark> : s.text))}
          </p>
        ))}
      </article>
      <ol className="mt-4 space-y-3">
        {rows.map((g, i) => (
          <li key={g.id} className={card}>
            <div className="flex flex-wrap items-center gap-2">
              <span className={`${chip} min-w-6 justify-center text-slate-900 dark:text-white ${mark(i + 1)}`}>{i + 1}</span>
              <h3 className="font-bold text-slate-900 dark:text-white"><Localized value={g.title} /></h3>
            </div>
            <p lang="en" className="mt-2 text-lg text-slate-900 dark:text-white">“{g.words}”</p>
            <div lang="bn" className="mt-1 text-slate-700 dark:text-slate-200"><MathMarkdown source={g.why} /></div>
            <Link to={englishPaths.part(g.parts[0])} className="mt-2 inline-block text-sm font-bold text-indigo-700 hover:underline dark:text-indigo-300"><Localized value={isStudied(g, progress) ? T.readLessonAgain : T.studyIt} /></Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
