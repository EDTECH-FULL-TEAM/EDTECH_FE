import { memo, useEffect, useMemo, useState } from 'react';
import { UI } from '../../lib/i18n';

// Must match the language switcher (hooks/useLanguagePreference.js).
const UI_LANGS = ['en', 'bn'];

/**
 * Group UI languages by the content language that will serve them:
 *   { en, bn }  ->  [{ source: 'en', targets: ['en', 'hi'] }, { source: 'bn', targets: ['bn'] }]
 * Missing languages fall back to English, then to whatever exists.
 */
export function slotsFor(value) {
  if (!value) return [];
  const groups = new Map(); // source language -> { targets, fallbackFor }
  for (const target of UI_LANGS) {
    let source = value[target] ? target : value.en ? 'en' : UI_LANGS.find((l) => value[l]);
    if (!source) continue;
    const fallback = source !== target;
    // Identical text in two languages ("SSC", "12%") is rendered once and shared.
    if (!fallback) source = [...groups.keys()].find((s) => value[s] === value[target]) ?? source;
    if (!groups.has(source)) groups.set(source, { targets: [], fallbackFor: [] });
    groups.get(source).targets.push(target);
    if (fallback) groups.get(source).fallbackFor.push(target);
  }
  return [...groups].map(([source, g]) => ({ source, ...g }));
}

// ---- Key-point highlighting (fact pages) ---------------------------------------------------
const D = '[0-9০-৯]';
const MONTHS = 'January|February|March|April|May|June|July|August|September|October|November|December|জানুয়ারি|ফেব্রুয়ারি|মার্চ|এপ্রিল|মে|জুন|জুলাই|আগস্ট|সেপ্টেম্বর|অক্টোবর|নভেম্বর|ডিসেম্বর';
const UNITS = 'km|kilometres|per cent|%|কিমি|কিলোমিটার|শতাংশ|মিটার|metres|ঘণ্টা|মিনিট|hours|minutes';
// Dates ("29 December 1972", "June 1972"), angles ("82°30´"), then numbers with a unit, with a decimal point
// ("3.28") or of two or more digits.
const ANGLE = `${D}{1,3}°(?:${D}{1,2}[´′'])?`;
const NUMBER_SRC = `${D}{1,2}\\s+(?:${MONTHS})(?:,?\\s+${D}{4})?|(?:${MONTHS})\\s+${D}{4}|${ANGLE}|${D}+(?:[.,]${D}+)*\\s?(?:${UNITS})|${D}+(?:[.,]${D}+)+|${D}{2,}`;
// Not inside a word, and not after a hyphen: "GK-HIS-102" or "COP-30" is a code, not a number.
const NOT_IN_WORD = '(?<![\\p{L}\\p{M}\\p{N}-])';
const NOT_BEFORE_WORD = '(?![\\p{L}\\p{N}])';
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export const HIGHLIGHT_CLASS = { key: 'hl-key rounded bg-amber-100 px-0.5 font-semibold text-amber-950 dark:bg-amber-400/20 dark:text-amber-100', num: 'hl-num font-semibold text-indigo-700 dark:text-indigo-300' };

/** Splits text into [text, kind?] parts: key terms first, then dates and numbers. */
export function highlightParts(text, terms = []) {
  const keys = [...new Set(terms.filter((t) => t && t.trim().length >= 2))].sort((a, b) => b.length - a.length).map(escapeRe);
  const src = [keys.length && `(?<key>${keys.join('|')})`, `(?<num>${NOT_IN_WORD}(?:${NUMBER_SRC})${NOT_BEFORE_WORD})`].filter(Boolean).join('|');
  const re = new RegExp(src, 'giu');
  const out = [];
  let last = 0;
  for (const m of text.matchAll(re)) {
    if (!m[0]) continue;
    if (m.index > last) out.push([text.slice(last, m.index)]);
    out.push([m[0], m.groups.key ? 'key' : 'num']);
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push([text.slice(last)]);
  return out;
}

/* ---- Markdown + math, loaded on demand ---------------------------------------------------------------------
 * The renderer (react-markdown, KaTeX) lives in MathRender.jsx, its own chunk. Until it arrives, text is shown with
 * its Markdown marks removed, so the page is readable at once and only the styling fills in.
 */
let renderer = null;
let rendererLoad = null;
/** Starts (or joins) loading the Markdown + math renderer. */
export function loadMathRender() {
  rendererLoad ||= import('./MathRender').then((m) => {
    renderer = m;
    return m;
  });
  return rendererLoad;
}
function useRenderer() {
  const [, setLoaded] = useState(Boolean(renderer));
  useEffect(() => {
    if (!renderer) loadMathRender().then(() => setLoaded(true), () => {});
  }, []);
  return renderer;
}
/** Readable text while the renderer loads: Markdown marks dropped, $math$ kept as written. */
export const plainMarkdown = (src) =>
  String(src ?? '')
    .replace(/```chart[\s\S]*?```/g, '📊')
    .replace(/```figure[\s\S]*?```/g, '🖼️')
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/(^|\s)[*_](\S(?:.*?\S)?)[*_](?=\s|$)/g, '$1$2')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/^\s{0,3}(?:#{1,6}|[-*+]|>)\s+/gm, '')
    .replace(/(?<!\\)\$\$?([^$]+)(?<!\\)\$\$?/g, '$1')
    .replace(/\\([\\`*_#$<~[\]|.)+>-])/g, '$1')
    .replace(/&#36;/g, () => '$');

export const MathMarkdown = memo(function MathMarkdown(props) {
  const r = useRenderer();
  if (r) return <r.MathMarkdown {...props} />;
  const Wrap = props.inline ? 'span' : 'div';
  return <Wrap className={props.inline ? 'md-inline' : 'md-body whitespace-pre-line'}>{plainMarkdown(props.source)}</Wrap>;
});

/** A language-neutral LaTeX formula. KaTeX output includes MathML for screen readers. */
export const Tex = memo(function Tex(props) {
  const r = useRenderer();
  if (r) return <r.Tex {...props} />;
  return <span className={props.className}>{props.latex}</span>;
});

export function FallbackBadge() {
  return (
    <abbr
      className="fallback-badge float-right ml-2 mt-0.5 items-center rounded border border-slate-300 px-1 text-[10px] font-semibold uppercase leading-4 tracking-wide text-slate-500 no-underline dark:border-slate-600 dark:text-slate-400"
      title={UI.notTranslated.en}
      lang="en"
    >
      EN
    </abbr>
  );
}

/**
 * Renders every available language of `value` once; CSS keyed on
 * <html data-ui-lang> shows the active one. Switching language therefore
 * never re-renders or re-typesets this component.
 *
 * @param {{ en?: string, bn?: string, hi?: string }} props.value
 * @param {'span'|'div'|'p'|'h2'|'h3'|'li'} [props.as]
 * @param {boolean} [props.markdown]  render Markdown + math (use a block `as`)
 * @param {boolean} [props.inline]    Markdown without paragraph wrappers (titles)
 * @param {boolean} [props.breaks]    single newlines become line breaks (lessons)
 * @param {string[]} [props.highlight] with `markdown`: colour dates, numbers and these key terms
 */
export const Localized = memo(function Localized({ value, as: Tag = 'span', markdown = false, inline = false, breaks = false, highlight = null, className }) {
  const slots = useMemo(() => slotsFor(value), [value]);
  return slots.map(({ source, targets, fallbackFor }) => (
    <Tag
      key={source}
      data-l={targets.join(' ')}
      data-fallback-for={fallbackFor.length ? fallbackFor.join(' ') : undefined}
      lang={source}
      className={className}
    >
      {fallbackFor.length > 0 && <FallbackBadge />}
      {markdown ? <MathMarkdown source={value[source]} inline={inline} breaks={breaks} highlight={highlight} /> : value[source]}
    </Tag>
  ));
});
