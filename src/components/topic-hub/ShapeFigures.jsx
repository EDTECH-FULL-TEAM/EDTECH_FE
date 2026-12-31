import { useEffect, useState } from 'react';
import { CHAPTERS } from './shapes/chapters';

const chapter = (slug = '') => (slug.startsWith('quant.') ? CHAPTERS[slug.slice(6)] : undefined);
export const patternShapes = (slug, key) => chapter(slug)?.patterns[key];
export const lessonShapes = (slug) => chapter(slug)?.lessons;
/** What a formula card shows: { shapes } or { lines } (the equation, one fact per line where it is a list). */
export function formulaView(slug, { key, latex }) {
  const c = chapter(slug);
  if (c?.formulas[key]) return { shapes: c.formulas[key], lines: [] };
  if (c?.lines?.[key]) return { lines: c.lines[key] };
  return { lines: c?.onePerLine?.includes(key) ? latex.split(/[,;]\s*\\q?quad\s*/) : [latex] };
}

/* The drawings are their own chunk, so that pages of other subjects do not carry them. */
let Shape = null;
let load = null;
export function loadDrawings() {
  load ||= import('./ShapeDrawings').then((m) => { Shape = m.default; }, (e) => { load = null; throw e; });
  return load;
}

/** The pictures `ids`, side by side where there is room; `fallback` is shown if they cannot be loaded. */
export default function ShapeFigures({ ids, className = '', fallback = null }) {
  const wanted = Boolean(ids?.length);
  const [state, setState] = useState(Shape ? 'ready' : 'loading');
  useEffect(() => {
    if (!wanted || Shape) return undefined;
    let here = true;
    loadDrawings().then(() => here && setState('ready'), () => here && setState('failed'));
    return () => { here = false; };
  }, [wanted]);
  if (!wanted) return null;
  if (state === 'failed') return fallback;
  return (
    <ul className={`grid gap-3 ${ids.length > 1 ? 'sm:grid-cols-2' : 'max-w-sm'} ${ids.length === 3 || ids.length > 4 ? 'lg:grid-cols-3' : ''} ${className}`}>
      {ids.map((id) => (Shape ? <Shape key={id} id={id} /> : <li key={id} className="min-h-72 rounded-xl bg-white ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-700" />))}
    </ul>
  );
}
