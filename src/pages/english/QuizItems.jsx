import { useId } from 'react';
import { Localized, MathMarkdown } from '../../components/topic-hub/Localized';
import { EN } from '../../lib/englishCopy';
import { PosFeedback, PosInput, isPos, posAnswered } from './PosItems';

/**
 * English Book practice items: one input per item type, and the feedback shown after checking. Items arrive from
 * the server without answers (grading happens there); `value` is the response sent back:
 *   mcq { choice } · fill { text } or { choice } · error { segment } · correct / translate / build { text } · order { words }
 * Games: repair { segment, text } · forms { texts: [V2, V3] } · gap / change / free { text }
 */

const optionBtn = 'flex min-h-12 w-full items-center gap-3 rounded-xl px-4 py-2 text-left ring-1 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-default';
const idle = 'bg-white ring-slate-300 hover:bg-indigo-50 dark:bg-slate-900 dark:ring-slate-700 dark:hover:bg-slate-800';
const chosen = 'bg-indigo-50 ring-2 ring-indigo-600 dark:bg-indigo-500/15';

/** True when the response has something to send. */
export function isAnswered(item, value) {
  if (!value) return false;
  if (isPos(item)) return posAnswered(item, value);
  if (item.type === 'mcq' || item.type === 'error') return Number.isInteger(value.choice ?? value.segment);
  if (item.type === 'repair') return Number.isInteger(value.segment) && Boolean(value.text?.trim()) && value.text.trim() !== item.segments[value.segment].trim();
  if (item.type === 'forms') return (value.texts || []).some((x) => x?.trim());
  if (item.type === 'order') return Array.isArray(value.words) && value.words.length > 0;
  if (item.type === 'fill' && Number.isInteger(value.choice)) return true;
  return typeof value.text === 'string' && value.text.trim() !== '';
}

function Prompt({ item }) {
  const { prompt = {} } = item;
  return (
    <div className="space-y-2">
      {prompt.bn && (
        <div lang="bn" className="text-lg font-semibold text-slate-900 dark:text-white">
          <MathMarkdown source={prompt.bn} inline />
        </div>
      )}
      {prompt.en && item.type !== 'correct' && (
        <p lang="en" className="rounded-xl bg-slate-50 px-4 py-3 text-xl font-semibold text-slate-900 ring-1 ring-slate-200 dark:bg-slate-800/60 dark:text-white dark:ring-slate-700">
          {prompt.en}
        </p>
      )}
    </div>
  );
}

function Choices({ options, selected, onPick, disabled, name }) {
  return (
    <div role="radiogroup" aria-label={name} className="grid gap-2">
      {options.map((o, i) => (
        <button
          key={`${o}-${i}`}
          type="button"
          role="radio"
          aria-checked={selected === i}
          disabled={disabled}
          onClick={() => onPick(i)}
          className={`${optionBtn} ${selected === i ? chosen : idle}`}
        >
          <span aria-hidden="true" className="grid size-7 shrink-0 place-items-center rounded-full bg-slate-100 text-sm font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">{String.fromCharCode(65 + i)}</span>
          <span lang="en" className="text-base">{o}</span>
        </button>
      ))}
    </div>
  );
}

function TextAnswer({ value, onChange, disabled, multiline, label }) {
  const id = useId();
  const common = {
    id,
    lang: 'en',
    value: value?.text ?? '',
    disabled,
    autoComplete: 'off',
    autoCapitalize: 'sentences',
    spellCheck: false,
    onChange: (e) => onChange({ text: e.target.value }),
    className: 'w-full rounded-xl bg-white px-4 py-3 text-lg text-slate-900 ring-1 ring-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-600 disabled:bg-slate-50 dark:bg-slate-900 dark:text-white dark:ring-slate-700',
  };
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-semibold text-slate-600 dark:text-slate-300"><Localized value={label || EN.quiz.typeHere} /></label>
      {multiline ? <textarea rows={2} {...common} /> : <input type="text" {...common} />}
    </div>
  );
}

/** Word tiles: tap to place, tap a placed word to take it back. Tiles are tracked by position (words can repeat). */
function OrderTiles({ tiles, extra = 0, value, onChange, disabled }) {
  const placed = value?.picked || [];
  const words = placed.map((i) => tiles[i]);
  const set = (picked) => onChange({ words: picked.map((i) => tiles[i]), picked });
  return (
    <div className="space-y-3">
      <p className="text-sm text-slate-600 dark:text-slate-300"><Localized value={EN.quiz.tapTiles} />{extra > 0 && <> <Localized value={EN.games.extraNote(extra)} /></>}</p>
      <div aria-label="Your sentence" className="flex min-h-14 flex-wrap items-center gap-2 rounded-xl border-2 border-dashed border-indigo-300 p-3 dark:border-indigo-500/40">
        {words.map((w, k) => (
          <button key={`${placed[k]}`} type="button" disabled={disabled} onClick={() => set(placed.filter((_, j) => j !== k))} lang="en" className="min-h-10 rounded-lg bg-indigo-600 px-3 font-semibold text-white disabled:opacity-90">
            {w}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {tiles.map((w, i) => (
          <button
            key={`${w}-${i}`}
            type="button"
            lang="en"
            disabled={disabled || placed.includes(i)}
            onClick={() => set([...placed, i])}
            className="min-h-10 rounded-lg bg-white px-3 font-semibold text-slate-900 ring-1 ring-slate-300 hover:bg-indigo-50 disabled:opacity-30 dark:bg-slate-900 dark:text-white dark:ring-slate-700"
          >
            {w}
          </button>
        ))}
      </div>
      {placed.length > 0 && !disabled && (
        <button type="button" onClick={() => set([])} className="text-sm font-semibold text-indigo-700 hover:underline dark:text-indigo-300">
          <Localized value={EN.quiz.clearTiles} />
        </button>
      )}
    </div>
  );
}

/** The question and its input. `value` / `onChange` hold the response; `disabled` after checking or submitting. */
export function ItemInput({ item, value, onChange, disabled = false }) {
  if (isPos(item)) return <PosInput item={item} value={value} onChange={onChange} disabled={disabled} />;
  let input = null;
  switch (item.type) {
    case 'mcq':
      input = <Choices name="Options" options={item.options} selected={value?.choice} onPick={(i) => onChange({ choice: i })} disabled={disabled} />;
      break;
    case 'fill':
      input = item.options
        ? <Choices name="Options" options={item.options} selected={value?.choice} onPick={(i) => onChange({ choice: i })} disabled={disabled} />
        : <TextAnswer value={value} onChange={onChange} disabled={disabled} />;
      break;
    case 'error':
    case 'repair':
      input = (
        <div className="space-y-2">
          <Localized value={EN.quiz.tapWrong} as="p" className="text-sm text-slate-600 dark:text-slate-300" />
          <div role="radiogroup" aria-label="Sentence parts" className="flex flex-wrap gap-2">
            {item.segments.map((s, i) => (
              <button
                key={`${s}-${i}`}
                type="button"
                role="radio"
                aria-checked={value?.segment === i}
                disabled={disabled}
                lang="en"
                onClick={() => onChange(item.type === 'repair' ? { segment: i, text: s.trim() } : { segment: i })}
                className={`min-h-12 rounded-xl px-4 text-lg font-semibold ring-1 ${value?.segment === i ? 'bg-rose-50 text-rose-800 ring-2 ring-rose-500 dark:bg-rose-500/15 dark:text-rose-200' : `${idle} text-slate-900 dark:text-white`}`}
              >
                {s}
              </button>
            ))}
          </div>
          {item.type === 'repair' && Number.isInteger(value?.segment) && <TextAnswer value={value} onChange={({ text }) => onChange({ ...value, text })} disabled={disabled} label={EN.games.fixPart} />}
        </div>
      );
      break;
    case 'forms':
      input = (
        <div className="grid gap-3 sm:grid-cols-2">
          {[EN.games.v2, EN.games.v3].map((label, i) => (
            <TextAnswer key={label.en} label={label} disabled={disabled} value={{ text: value?.texts?.[i] || '' }} onChange={({ text }) => onChange({ texts: [0, 1].map((k) => (k === i ? text : value?.texts?.[k] || '')) })} />
          ))}
        </div>
      );
      break;
    case 'gap':
      input = <TextAnswer value={value} onChange={onChange} disabled={disabled} />;
      break;
    case 'order':
      input = <OrderTiles tiles={item.tiles} extra={item.extra} value={value} onChange={onChange} disabled={disabled} />;
      break;
    case 'correct':
      input = (
        <div className="space-y-3">
          <div>
            <Localized value={EN.quiz.sentenceToFix} as="p" className="text-sm font-semibold text-slate-600 dark:text-slate-300" />
            <p lang="en" className="mt-1 rounded-xl bg-rose-50 px-4 py-3 text-xl font-semibold text-rose-900 ring-1 ring-rose-200 dark:bg-rose-500/10 dark:text-rose-100 dark:ring-rose-500/30">{item.prompt?.en}</p>
          </div>
          <TextAnswer value={value} onChange={onChange} disabled={disabled} multiline />
        </div>
      );
      break;
    default: // translate, build, change, free
      input = (
        <div className="space-y-3">
          {item.words && (
            <p className="text-sm text-slate-600 dark:text-slate-300">
              <Localized value={EN.quiz.useWords} />: <span lang="en" className="font-semibold">{item.words.join(' · ')}</span>
            </p>
          )}
          <TextAnswer value={value} onChange={onChange} disabled={disabled} multiline />
        </div>
      );
  }
  return (
    <div className="space-y-4">
      <Prompt item={item} />
      {input}
    </div>
  );
}

/** The right answer as text, from the server's reveal. */
export function rightAnswerText(item, reveal) {
  if (!reveal) return '';
  if (item.type === 'mcq') return reveal.option;
  if (item.type === 'error' || item.type === 'repair') return `${item.segments?.[reveal.segment] ?? ''} → ${reveal.fix}`;
  if (item.type === 'forms') return reveal.forms.map((f) => f.join(' / ')).join(', ');
  if (item.type === 'order') return reveal.answer || reveal.words.join(' ');
  return reveal.answer;
}

/** `soft`: the answer may be right, so the student's own words are not struck out or called extra. */
function Diff({ diff, soft = false }) {
  const label = (op) => (op === 'missing' ? (soft ? EN.quiz.ourAnswer : EN.quiz.missingWord) : soft ? EN.quiz.yourAnswer : EN.quiz.extraWord).en;
  const extra = soft ? 'rounded bg-sky-100 px-1 font-semibold text-sky-900 dark:bg-sky-500/20 dark:text-sky-100' : 'rounded bg-rose-100 px-1 text-rose-900 line-through dark:bg-rose-500/20 dark:text-rose-100';
  return (
    <p lang="en" className="mt-1 flex flex-wrap gap-1 text-base">
      {diff.map((d, i) => (
        <span
          key={`${d.word}-${i}`}
          className={d.op === 'same' ? '' : d.op === 'missing' ? 'rounded bg-emerald-100 px-1 font-semibold text-emerald-900 dark:bg-emerald-500/20 dark:text-emerald-100' : extra}
          title={d.op === 'same' ? undefined : label(d.op)}
        >
          {d.word}
          {d.op !== 'same' && <span className="sr-only"> ({label(d.op)})</span>}
        </span>
      ))}
    </p>
  );
}

/** Right / wrong / unsure (may be right) / skipped, the reason, the right answer and the explanation. */
/** The student's own ending of a story: known mistakes and a sample, never "right" or "wrong". */
function OwnEnding({ result }) {
  const errors = result.feedback?.errors || [];
  return (
    <div role="status" className="space-y-2 rounded-xl bg-indigo-50 p-4 text-slate-800 ring-1 ring-indigo-200 dark:bg-indigo-500/10 dark:text-slate-100 dark:ring-indigo-500/30">
      {!result.skipped && <p><Localized value={EN.games.endingRead} /> {!errors.length && <Localized value={EN.games.endingClean} />}</p>}
      {errors.length > 0 && (
        <div>
          <Localized value={EN.games.endingMistakes} as="p" className="font-semibold" />
          <ul className="mt-1 list-disc space-y-1 pl-5">{errors.map((e, i) => <li key={i}><span lang="en"><s>{e.wrong}</s> → <strong>{e.right}</strong></span>{e.explain_bn && <span lang="bn"> · {e.explain_bn}</span>}</li>)}</ul>
        </div>
      )}
      <p><Localized value={EN.games.sample} className="font-semibold" />: <span lang="en">{result.reveal.answer}</span></p>
    </div>
  );
}

export function ItemFeedback({ item, result }) {
  if (!result) return null;
  if (item.type === 'free') return <OwnEnding result={result} />;
  if (isPos(item)) return <PosFeedback item={item} result={result} />;
  const tone = result.correct
    ? 'bg-emerald-50 ring-emerald-200 dark:bg-emerald-500/10 dark:ring-emerald-500/30'
    : result.unsure
      ? 'bg-amber-50 ring-amber-200 dark:bg-amber-500/10 dark:ring-amber-500/30'
      : 'bg-rose-50 ring-rose-200 dark:bg-rose-500/10 dark:ring-rose-500/30';
  const head = result.correct ? EN.quiz.correct : result.unsure ? EN.quiz.unsure : result.skipped ? EN.quiz.skipped : EN.quiz.wrong;
  return (
    <div role="status" className={`rounded-xl p-4 ring-1 ${tone}`}>
      <p className="font-bold text-slate-900 dark:text-white">{result.correct ? '✓' : result.unsure ? '?' : '✗'} <Localized value={head} /></p>
      {result.unsure && <Localized value={EN.quiz.unsureNote} as="p" className="mt-1 text-sm text-slate-700 dark:text-slate-200" />}
      {item.type === 'repair' && typeof result.feedback?.found === 'boolean' && !result.unsure && <Localized value={result.feedback.found ? EN.games.rightPlace : EN.games.wrongPlace} as="p" className="mt-1 text-slate-800 dark:text-slate-100" />}
      {result.feedback?.whyWrong && <div lang="bn" className="mt-1 text-slate-800 dark:text-slate-100"><MathMarkdown source={result.feedback.whyWrong} inline /></div>}
      {result.feedback?.diff && !result.correct && (
        <div className="mt-2 text-sm text-slate-700 dark:text-slate-200">
          <Localized value={result.unsure ? EN.quiz.yoursAndOurs : EN.quiz.closest} />:
          <Diff diff={result.feedback.diff} soft={Boolean(result.unsure)} />
        </div>
      )}
      {result.correct && result.otherWords && (
        <p className="mt-2 text-slate-800 dark:text-slate-100">
          <Localized value={EN.quiz.alsoSaid} />: <span lang="en" className="font-semibold text-emerald-800 dark:text-emerald-300">{result.otherWords}</span>
        </p>
      )}
      {!result.correct && (
        <p className="mt-2 text-slate-800 dark:text-slate-100">
          <span className="font-semibold"><Localized value={result.unsure ? EN.quiz.ourAnswer : EN.quiz.rightAnswer} />:</span>{' '}
          <span lang="en" className="font-semibold text-emerald-800 dark:text-emerald-300">{rightAnswerText(item, result.reveal)}</span>
        </p>
      )}
      {result.reveal?.explain && <div lang="bn" className="mt-2 text-slate-800 dark:text-slate-100"><MathMarkdown source={result.reveal.explain} /></div>}
    </div>
  );
}
