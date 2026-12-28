import { useId, useState } from 'react';
import { Localized, MathMarkdown } from '../../components/topic-hub/Localized';
import { EN } from '../../lib/englishCopy';
import { chip } from './shared';

/**
 * Parts of Speech Detective: the four kinds of question and what is shown after an answer. Each part of speech has one
 * colour everywhere, always with its name; before checking, a colour only shows what the student chose. Responses:
 *   pos_name { label } · pos_tap { picks } · pos_label { labels } · pos_pair { labels }
 */

const P = EN.games.pos;
const t = (en, bn) => ({ en, bn });
const blue = 'bg-blue-100 text-blue-900 ring-blue-400 dark:bg-blue-500/25 dark:text-blue-100';
const green = 'bg-green-100 text-green-900 ring-green-500 dark:bg-green-500/25 dark:text-green-100';
const orange = 'bg-orange-100 text-orange-900 ring-orange-400 dark:bg-orange-500/25 dark:text-orange-100';

export const POS = {
  n: { title: t('Noun', 'বিশেষ্য'), tone: blue },
  pr: { title: t('Pronoun', 'সর্বনাম'), tone: 'bg-purple-100 text-purple-900 ring-purple-400 dark:bg-purple-500/25 dark:text-purple-100' },
  v: { title: t('Verb', 'ক্রিয়া'), tone: green },
  adj: { title: t('Adjective', 'বিশেষণ'), tone: orange },
  adv: { title: t('Adverb', 'ক্রিয়া-বিশেষণ'), tone: 'bg-pink-100 text-pink-900 ring-pink-400 dark:bg-pink-500/25 dark:text-pink-100' },
  prep: { title: t('Preposition', 'অবস্থান, সময়, সম্পর্ক'), tone: 'bg-teal-100 text-teal-900 ring-teal-500 dark:bg-teal-500/25 dark:text-teal-100' },
  conj: { title: t('Conjunction', 'জোড়া লাগায়'), tone: 'bg-yellow-100 text-yellow-900 ring-yellow-500 dark:bg-yellow-500/25 dark:text-yellow-100' },
  intj: { title: t('Interjection', 'হঠাৎ আবেগ'), tone: 'bg-red-100 text-red-900 ring-red-400 dark:bg-red-500/25 dark:text-red-100' },
  det: { title: t('Determiner', 'a, the, my, this'), tone: 'bg-slate-200 text-slate-900 ring-slate-400 dark:bg-slate-600/60 dark:text-slate-100' },
  main: { title: t('Main verb', 'মূল ক্রিয়া'), tone: green },
  aux: { title: t('Helping verb', 'সাহায্যকারী ক্রিয়া'), tone: green },
  modal: { title: t('Modal verb', 'can, should, must'), tone: green },
  inf: { title: t('Infinitive', 'to + verb'), tone: green },
  gerund: { title: t('Gerund', 'কাজের নাম'), tone: blue },
  part: { title: t('Participle', 'verb থেকে তৈরি বর্ণনা'), tone: orange },
};
const nameOf = (label) => POS[label].title.en;
const clean = (w) => w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');

export const isPos = (item) => /^pos_/.test(item?.type || '');
export function posAnswered(item, value) {
  if (item.type === 'pos_name') return Boolean(value.label);
  if (item.type === 'pos_tap') return value.picks?.length > 0;
  return (value.labels || []).some(Boolean);
}

/** The name of a part of speech in its colour. */
export const PosChip = ({ label, className = '' }) => <span lang="en" className={`${chip} ring-1 ${POS[label].tone} ${className}`}>{nameOf(label)}</span>;

const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600';
const wordBase = `min-h-11 rounded-lg px-2.5 py-1 text-xl font-semibold ${focusRing}`;
const plainWord = 'bg-white text-slate-900 ring-1 ring-slate-300 dark:bg-slate-900 dark:text-white dark:ring-slate-700';
const markWord = 'rounded bg-amber-200 px-1 font-bold text-amber-950 dark:bg-amber-500/40 dark:text-amber-50';

/** Choices of a part of speech. Bengali under each name, so the English word is learnt along the way. */
function Palette({ choices, chosen, onPick, disabled, name, small = false }) {
  return (
    <div role="group" aria-label={name} className={small ? 'flex flex-wrap gap-2' : 'grid grid-cols-2 gap-2 sm:grid-cols-3'}>
      {choices.map((label) => (
        <button
          key={label}
          type="button"
          aria-pressed={chosen === label}
          disabled={disabled}
          onClick={() => onPick(label)}
          className={`min-h-11 rounded-xl px-3 py-1.5 text-left ring-1 disabled:cursor-default ${focusRing} ${chosen === label ? `ring-2 ${POS[label].tone}` : 'bg-white text-slate-900 ring-slate-300 hover:bg-indigo-50 dark:bg-slate-900 dark:text-white dark:ring-slate-700 dark:hover:bg-slate-800'}`}
        >
          <span lang="en" className="block font-semibold">{nameOf(label)}</span>
          {!small && <span lang="bn" className="block text-xs opacity-80">{POS[label].title.bn}</span>}
        </button>
      ))}
    </div>
  );
}

/** A sentence with one word marked. */
const Marked = ({ words, at, className = '' }) => (
  <p lang="en" className={`text-xl font-semibold leading-relaxed text-slate-900 dark:text-white ${className}`}>
    {words.map((w, i) => <span key={i}>{i > 0 && ' '}{i === at ? <mark className={markWord}>{w}</mark> : w}</span>)}
  </p>
);

/** The meaning, and at easier levels the questions to ask the word. Level 1 shows the meaning at once. */
function Hint({ item }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  if (!item.bn && item.level > 2) return null;
  const meaning = item.bn && <p lang="bn" className="text-slate-700 dark:text-slate-200">{item.bn}</p>;
  return (
    <div className="text-sm">
      {item.level === 1 && meaning}
      <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} className={`min-h-11 font-semibold text-indigo-700 hover:underline dark:text-indigo-300 ${focusRing}`}>
        💡 <Localized value={P.hint} />
      </button>
      {open && (
        <div id={id} className="rounded-xl bg-amber-50 p-3 text-slate-800 ring-1 ring-amber-200 dark:bg-amber-500/10 dark:text-slate-100 dark:ring-amber-500/30">
          {item.level > 1 && meaning}
          {item.level <= 2 && (
            <>
              <Localized value={P.hintAsk} as="p" className={`font-semibold ${item.level > 1 && meaning ? 'mt-2' : ''}`} />
              <ul className="mt-1 list-disc space-y-1 pl-5">{P.hints.map((h) => <li key={h.en}><Localized value={h} /></li>)}</ul>
            </>
          )}
        </div>
      )}
    </div>
  );
}

function TapWords({ item, value, onChange, disabled }) {
  const picks = value?.picks || [];
  const toggle = (i) => {
    const single = item.mode === 'find' && item.level <= 2; // one word is asked for: a new tap replaces the last
    onChange({ picks: picks.includes(i) ? picks.filter((k) => k !== i) : single ? [i] : [...picks, i] });
  };
  return (
    <div className="space-y-2">
      <div role="group" aria-label={item.prompt.en} className="flex flex-wrap gap-2">
        {item.words.map((w, i) => (
          <button
            key={i}
            type="button"
            lang="en"
            aria-pressed={picks.includes(i)}
            disabled={disabled || i === item.mark}
            onClick={() => toggle(i)}
            className={`${wordBase} disabled:cursor-default ${picks.includes(i) ? 'bg-indigo-600 text-white ring-2 ring-indigo-600' : i === item.mark ? 'bg-amber-200 text-amber-950 dark:bg-amber-500/40 dark:text-amber-50' : plainWord}`}
          >
            {w}
          </button>
        ))}
      </div>
      {!disabled && <Localized value={P.tapAll} as="p" className="text-sm text-slate-600 dark:text-slate-300" />}
    </div>
  );
}

/** Label every word: choose a word, then its part; the next empty word is chosen by itself. */
function LabelWords({ item, value, onChange, disabled }) {
  const given = new Map(item.given.map((g) => [g.at, g.label]));
  const labels = value?.labels || item.words.map(() => null);
  const asked = item.words.map((_, i) => i).filter((i) => !given.has(i));
  const [at, setAt] = useState(asked[0]);
  const put = (label) => {
    const next = labels.map((l, i) => (i === at ? label : l));
    onChange({ labels: next });
    const empty = [...asked.filter((i) => i > at), ...asked].find((i) => !next[i]);
    if (empty !== undefined) setAt(empty);
  };
  const done = asked.filter((i) => labels[i]).length;
  return (
    <div className="space-y-4">
      <div role="group" aria-label={item.prompt.en} className="flex flex-wrap gap-2">
        {item.words.map((w, i) => {
          const label = given.get(i) || labels[i];
          return (
            <button
              key={i}
              type="button"
              aria-pressed={!disabled && at === i}
              disabled={disabled || given.has(i)}
              onClick={() => setAt(i)}
              className={`rounded-lg px-2.5 py-1 text-center ring-1 disabled:cursor-default ${focusRing} ${label ? POS[label].tone : 'bg-white text-slate-900 ring-slate-300 dark:bg-slate-900 dark:text-white dark:ring-slate-700'} ${!disabled && at === i ? 'ring-2 ring-indigo-600 dark:ring-indigo-300' : ''}`}
            >
              <span lang="en" className="block text-xl font-semibold">{w}</span>{' '}
              <span lang="en" className="block min-h-4 text-xs font-medium">{label ? nameOf(label) : '?'}</span>
            </button>
          );
        })}
      </div>
      {!disabled && (
        <>
          <p className="text-slate-800 dark:text-slate-100"><Localized value={P.nowLabel(clean(item.words[at]))} className="font-semibold" /> <Localized value={P.labelled(done, asked.length)} className="text-sm text-slate-600 dark:text-slate-300" /></p>
          <Palette small name={`Part of speech of ${clean(item.words[at])}`} choices={item.choices} chosen={labels[at]} onPick={put} />
        </>
      )}
    </div>
  );
}

function PairLines({ item, value, onChange, disabled }) {
  const labels = value?.labels || item.lines.map(() => null);
  return (
    <ol className="space-y-4">
      {item.lines.map((l, i) => (
        <li key={i} className="rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200 dark:bg-slate-800/60 dark:ring-slate-700">
          <Marked words={l.words} at={l.at} />
          {item.level === 1 && l.bn && <p lang="bn" className="text-sm text-slate-600 dark:text-slate-300">{l.bn}</p>}
          <div className="mt-2">
            <Palette small name={`Sentence ${i + 1}: ${clean(l.words[l.at])}`} choices={item.choices} chosen={labels[i]} disabled={disabled} onPick={(label) => onChange({ labels: labels.map((x, k) => (k === i ? label : x)) })} />
          </div>
        </li>
      ))}
    </ol>
  );
}

export function PosInput({ item, value, onChange, disabled }) {
  const common = { item, value, onChange, disabled };
  return (
    <div className="space-y-4">
      {item.exam && <p className={`${chip} bg-violet-100 text-violet-800 dark:bg-violet-500/20 dark:text-violet-200`}><Localized value={P.pyq} />:&nbsp;<span lang="en">{item.exam.en}</span></p>}
      <div lang="bn" className="text-lg font-semibold text-slate-900 dark:text-white"><MathMarkdown source={item.prompt.bn} inline /></div>
      {item.type === 'pos_name' && (
        <>
          <Marked words={item.words} at={item.at} className="rounded-xl bg-slate-50 px-4 py-3 ring-1 ring-slate-200 dark:bg-slate-800/60 dark:ring-slate-700" />
          <Palette name="Part of speech" choices={item.choices} chosen={value?.label} onPick={(label) => onChange({ label })} disabled={disabled} />
        </>
      )}
      {item.type === 'pos_tap' && <TapWords {...common} />}
      {item.type === 'pos_label' && <LabelWords {...common} />}
      {item.type === 'pos_pair' && <PairLines {...common} />}
      {!disabled && <Hint item={item} />}
    </div>
  );
}

const Why = ({ text }) => <div lang="bn" className="text-slate-800 dark:text-slate-100"><MathMarkdown source={text} /></div>;
const Names = ({ word }) => <span className="inline-flex flex-wrap gap-1">{[word.label, ...(word.also || [])].map((l) => <PosChip key={l} label={l} />)}</span>;

/** After checking: every word in its colour with its name; a tap shows why. */
function Breakdown({ words, reveal, ok = null }) {
  const firstWrong = ok ? ok.indexOf(false) : -1;
  const [at, setAt] = useState(firstWrong >= 0 ? firstWrong : null);
  return (
    <div className="mt-4 border-t border-slate-200 pt-3 dark:border-slate-700">
      <p className="text-sm text-slate-700 dark:text-slate-200"><Localized value={P.whole} className="font-semibold" />. <Localized value={P.tapWhy} /></p>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {words.map((w, i) => (
          <button key={i} type="button" aria-pressed={at === i} onClick={() => setAt(at === i ? null : i)} className={`min-h-11 rounded-lg px-2 py-1 text-center ring-1 ${focusRing} ${POS[reveal[i].label].tone} ${at === i ? 'ring-2' : ''}`}>
            <span lang="en" className="block text-lg font-semibold">{ok?.[i] === false && <span className="text-rose-700 dark:text-rose-300">✗ </span>}{w}</span>{' '}
            <span lang="en" className="block text-xs">{nameOf(reveal[i].label)}</span>
          </button>
        ))}
      </div>
      {at !== null && <div className="mt-2"><Why text={reveal[at].why} /></div>}
    </div>
  );
}

function Differences({ list }) {
  if (!list?.length) return null;
  return (
    <div className="mt-3 rounded-xl bg-white/70 p-3 ring-1 ring-slate-200 dark:bg-slate-900/50 dark:ring-slate-700">
      <Localized value={P.howToTell} as="p" className="font-semibold text-slate-900 dark:text-white" />
      {list.map((d) => <Difference key={d.pair} d={d} />)}
    </div>
  );
}
export const Difference = ({ d }) => (
  <div className="mt-1">
    <Why text={d.bn} />
    <ul className="mt-1 list-disc pl-5">{d.examples.map((x) => <li key={x} lang="en"><MathMarkdown source={x} inline /></li>)}</ul>
  </div>
);

export function PosFeedback({ item, result }) {
  const { reveal, feedback: f } = result;
  const head = result.correct ? EN.quiz.correct : result.skipped ? EN.quiz.skipped : EN.quiz.wrong;
  const tone = result.correct ? 'bg-emerald-50 ring-emerald-200 dark:bg-emerald-500/10 dark:ring-emerald-500/30' : 'bg-rose-50 ring-rose-200 dark:bg-rose-500/10 dark:ring-rose-500/30';
  const list = (ks) => ks.map((k) => <strong key={k} lang="en" className="mr-2">{clean(item.words[k])}</strong>);
  return (
    <div className={`rounded-xl p-4 ring-1 ${tone}`}>
      <div role="status">
        <p className="font-bold text-slate-900 dark:text-white">
          {result.correct ? '✓' : '✗'} <Localized value={head} />
          {f?.of > 1 && <> · <Localized value={P.partly(f.right, f.of)} className="font-semibold" /></>}
        </p>
        {item.type === 'pos_name' && !result.correct && <p className="mt-2 text-slate-800 dark:text-slate-100"><Localized value={EN.quiz.rightAnswer} className="font-semibold" />: <Names word={reveal} /></p>}
        {item.type === 'pos_tap' && f?.missed.length > 0 && <p className="mt-2 text-slate-800 dark:text-slate-100"><Localized value={P.missed} className="font-semibold" />: {list(f.missed)}</p>}
        {item.type === 'pos_tap' && f?.extra.length > 0 && <p className="mt-2 text-slate-800 dark:text-slate-100"><Localized value={P.extra} className="font-semibold" />: {list(f.extra)}</p>}
        {item.type === 'pos_tap' && result.skipped && <p className="mt-2 text-slate-800 dark:text-slate-100"><Localized value={EN.quiz.rightAnswer} className="font-semibold" />: {list(reveal.picks)}</p>}
        {(item.type === 'pos_name' || item.type === 'pos_tap') && <div className="mt-2"><Why text={reveal.explain} /></div>}
        {item.type === 'pos_tap' && f?.extra.map((k) => <div key={k} className="mt-2"><Why text={reveal.words[k].why} /></div>)}
      </div>
      {item.type === 'pos_pair' && (
        <ol className="mt-3 space-y-3">
          {item.lines.map((l, i) => (
            <li key={i}>
              <p className="flex flex-wrap items-center gap-2">
                <span aria-hidden="true">{result.correct || f?.ok[i] ? '✓' : '✗'}</span>
                <span lang="en" className="font-semibold text-slate-900 dark:text-white">{l.words.map((w, k) => <span key={k}>{k > 0 && ' '}{k === l.at ? <mark className={markWord}>{w}</mark> : w}</span>)}</span>
                <Names word={reveal.lines[i]} />
              </p>
              {l.bn && <p lang="bn" className="text-sm text-slate-600 dark:text-slate-300">{l.bn}</p>}
              <Why text={reveal.lines[i].why} />
            </li>
          ))}
        </ol>
      )}
      <Differences list={f?.differences} />
      {reveal.words && <Breakdown words={item.words} reveal={reveal.words} ok={item.type === 'pos_label' ? f?.ok : null} />}
    </div>
  );
}
