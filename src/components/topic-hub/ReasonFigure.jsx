/*
 * Pictures of Reasoning questions (figure series, Venn diagrams, mirror images). The question holds the shapes in a
 * ```figure block of JSON and this draws them:
 *   { panels: [P, ..], options?: [P, P, P, P], arrows?: true }
 *   P = { shapes: [..], ask?: true, label?: '1' }         drawn on a 100 × 100 square; ask: the "?" square
 * Shapes: { k:'c', x, y, r, f }  circle            { k:'e', x, y, rx, ry, a, f }  ellipse, turned a degrees
 *         { k:'r', x, y, w, h, f }  rectangle      { k:'p', pts:[[x,y],..], f }  closed shape
 *         { k:'l', pts:[[x,y],..] }  line          { k:'t', x, y, s, z, flip }  letter or number, size z
 * f: 0 empty (default), 1 solid, 2 grey. Options are named A to D, as in the answers.
 */
const LINE = 'stroke-slate-800 dark:stroke-slate-100';
const FILL = ['fill-none', 'fill-slate-800 dark:fill-slate-100', 'fill-slate-300 dark:fill-slate-600'];
const LETTERS = ['A', 'B', 'C', 'D'];
const points = (pts) => pts.map((p) => p.join(',')).join(' ');

function Shape({ s }) {
  const line = { strokeWidth: 2, vectorEffect: 'non-scaling-stroke', strokeLinejoin: 'round', strokeLinecap: 'round', className: `${LINE} ${FILL[s.f ?? 0]}` };
  if (s.k === 'c') return <circle cx={s.x} cy={s.y} r={s.r} {...line} />;
  if (s.k === 'e') return <ellipse cx={s.x} cy={s.y} rx={s.rx} ry={s.ry} transform={s.a ? `rotate(${s.a} ${s.x} ${s.y})` : undefined} {...line} />;
  if (s.k === 'r') return <rect x={s.x} y={s.y} width={s.w} height={s.h} {...line} />;
  if (s.k === 'p') return <polygon points={points(s.pts)} {...line} />;
  if (s.k === 'l') return <polyline points={points(s.pts)} {...line} className={`${LINE} fill-none`} />;
  if (s.k !== 't') throw new Error(`unknown shape ${s.k}`);
  // flip 'x': as in a mirror beside it; 'y': as in water below it.
  const turn = s.flip === 'x' ? `translate(${2 * s.x} 0) scale(-1 1)` : s.flip === 'y' ? `translate(0 ${2 * s.y}) scale(1 -1)` : undefined;
  return <text x={s.x} y={s.y} dominantBaseline="central" textAnchor="middle" fontSize={s.z ?? 16} fontWeight="600" transform={turn} className="fill-slate-900 dark:fill-white">{s.s}</text>;
}

function Panel({ p, name, wide }) {
  return (
    <span className="flex flex-col items-center gap-1">
      <svg viewBox="-2 -2 104 104" aria-hidden="true" className={`h-auto rounded-md bg-white ring-1 ring-slate-300 dark:bg-slate-900 dark:ring-slate-600 ${wide ? 'w-64' : 'w-[4.5rem] sm:w-24'}`}>
        {p.ask ? <text x="50" y="52" dominantBaseline="central" textAnchor="middle" fontSize="48" fontWeight="700" className="fill-indigo-600 dark:fill-indigo-300">?</text> : p.shapes.map((s, i) => <Shape key={i} s={s} />)}
      </svg>
      {name && <span className="text-sm font-bold text-slate-700 dark:text-slate-200">{name}</span>}
    </span>
  );
}

/** In words, for a screen reader: only how many pictures there are; what they show is the question. */
export const figureText = (d) => `${d.panels.length} ${d.panels.length === 1 ? 'picture' : 'pictures'}${d.options ? '; answer pictures A, B, C, D' : ''}`;

export default function ReasonFigure({ source }) {
  let d;
  try {
    d = JSON.parse(source);
    const all = [...d.panels, ...(d.options ?? [])];
    if (!all.length || all.some((p) => !p.ask && !p.shapes.every((s) => 'cerplt'.includes(s.k)))) return null;
  } catch {
    return null;
  }
  return (
    <span role="img" aria-label={figureText(d)} className="my-3 block">
      <span className="flex flex-wrap items-start gap-2 sm:gap-3">
        {d.panels.map((p, i) => <Panel key={i} p={p} name={p.label} wide={d.panels.length === 1 && !d.options} />)}
      </span>
      {d.options && (
        <span className="mt-4 flex flex-wrap items-start gap-2 border-t border-dashed border-slate-300 pt-4 sm:gap-3 dark:border-slate-600">
          {d.options.map((p, i) => <Panel key={i} p={p} name={LETTERS[i]} />)}
        </span>
      )}
    </span>
  );
}
