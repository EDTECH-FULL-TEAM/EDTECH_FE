/*
 * Charts inside a question. The stem holds the numbers in a ```chart block of JSON and this draws them, so the
 * picture can never disagree with the question:
 *   { type: 'bar', unit?, labels: [..], series: [{ name?, values: [..] }] }         one or two series
 *   { type: 'pie', unit: '°' | '%', labels: [..], values: [..] }
 *   { type: 'histogram' | 'polygon', x, y, edges: [0, 10, ..], values: [..] }       one value per class
 * Every value is printed on the chart and repeated in its accessible name, so nothing depends on colour.
 */
const FILL = [
  'fill-[#257de0] dark:fill-[#338ced]',
  'fill-[#f47230] dark:fill-[#e76624]',
  'fill-[#00b894] dark:fill-[#00a888]',
  'fill-[#f2a600] dark:fill-[#d28e05]',
  'fill-[#ee7fac] dark:fill-[#e24d8b]',
  'fill-[#008a17] dark:fill-[#0aac23]',
];
const INK = 'fill-slate-800 dark:fill-slate-100';
const SOFT = 'fill-slate-600 dark:fill-slate-300';
const GRID = 'stroke-slate-200 dark:stroke-slate-700';
const AXIS = 'stroke-slate-400 dark:stroke-slate-500';

const W = 360;
const PLOT = { left: 40, right: 352, top: 22, bottom: 196 };

/** A round axis step giving about five lines up to `max`. */
export function axisStep(max) {
  const raw = max / 5;
  const p = 10 ** Math.floor(Math.log10(raw));
  return [1, 2, 5, 10].map((m) => m * p).find((s) => s >= raw);
}

/** The chart in words, for screen readers. */
export function chartText(c) {
  const unit = c.unit ? ` ${c.unit}` : '';
  if (c.type === 'pie') return c.labels.map((l, i) => `${l}: ${c.values[i]}${c.unit}`).join('; ');
  if (c.type === 'bar') return c.labels.map((l, i) => `${l}: ${c.series.map((s) => `${s.name ? `${s.name} ` : ''}${s.values[i]}${unit}`).join(', ')}`).join('; ');
  return c.values.map((v, i) => `${c.edges[i]}–${c.edges[i + 1]}: ${v}`).join('; ');
}

function Axis({ max, step, y }) {
  const ticks = Array.from({ length: Math.round(max / step) + 1 }, (_, i) => +(i * step).toFixed(6));
  return ticks.map((t) => (
    <g key={t}>
      <line x1={PLOT.left} x2={PLOT.right} y1={y(t)} y2={y(t)} strokeWidth="1" className={t ? GRID : AXIS} />
      <text x={PLOT.left - 6} y={y(t) + 4} textAnchor="end" fontSize="11" className={SOFT}>{t}</text>
    </g>
  ));
}

/** A column with a rounded top and a square foot. */
const column = (x, y, w, h) => {
  const r = Math.min(4, h, w / 2);
  return `M${x} ${y + h}V${y + r}Q${x} ${y} ${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h}Z`;
};

function Bars({ c }) {
  const top = Math.max(...c.series.flatMap((s) => s.values));
  const step = axisStep(top);
  const max = Math.ceil(top / step) * step;
  const y = (v) => PLOT.bottom - (v / max) * (PLOT.bottom - PLOT.top);
  const band = (PLOT.right - PLOT.left) / c.labels.length;
  const n = c.series.length;
  const w = n === 1 ? Math.min(30, band * 0.6) : Math.min(24, (band - 8) / 2);
  return (
    <>
      <Axis max={max} step={step} y={y} />
      {c.labels.map((l, i) => {
        const mid = PLOT.left + band * (i + 0.5);
        const left = mid - (n * w + (n - 1) * 2) / 2;
        return (
          <g key={l}>
            {c.series.map((s, k) => (
              <g key={s.name ?? k}>
                <path d={column(left + k * (w + 2), y(s.values[i]), w, PLOT.bottom - y(s.values[i]))} className={FILL[k]} />
                <text x={left + k * (w + 2) + w / 2} y={y(s.values[i]) - 5} textAnchor="middle" fontSize={n === 1 ? 12 : 11} fontWeight="600" className={INK}>{s.values[i]}</text>
              </g>
            ))}
            <text x={mid} y={PLOT.bottom + 16} textAnchor="middle" fontSize="12" className={INK}>{l}</text>
          </g>
        );
      })}
    </>
  );
}

/** Histogram and frequency polygon: classes side by side on a number line. */
function Classes({ c }) {
  const top = Math.max(...c.values);
  const step = axisStep(top);
  const max = Math.ceil(top / step) * step;
  const y = (v) => PLOT.bottom - (v / max) * (PLOT.bottom - PLOT.top);
  const size = c.edges[1] - c.edges[0];
  const polygon = c.type === 'polygon';
  // A polygon starts and ends on the axis, one class beyond the data.
  const from = c.edges[0] - (polygon ? size : 0);
  const to = c.edges.at(-1) + (polygon ? size : 0);
  const x = (v) => PLOT.left + 6 + ((v - from) / (to - from)) * (PLOT.right - PLOT.left - 12);
  const mids = c.values.map((_, i) => (c.edges[i] + c.edges[i + 1]) / 2);
  const points = [[mids[0] - size, 0], ...mids.map((m, i) => [m, c.values[i]]), [mids.at(-1) + size, 0]];
  // A value sits where the line does not run: above a peak, below a dip, beside a slope.
  const labelAt = (i) => {
    const [a, v] = points[i];
    const before = points[i - 1][1];
    const after = points[i + 1][1];
    if (v < before && v < after && y(v) < PLOT.bottom - 22) return { x: x(a), y: y(v) + 18, textAnchor: 'middle' };
    if (v >= before && v < after) return { x: x(a) - 8, y: y(v) - 5, textAnchor: 'end' };
    if (v < before && v >= after) return { x: x(a) + 8, y: y(v) - 5, textAnchor: 'start' };
    return { x: x(a), y: y(v) - 9, textAnchor: 'middle' };
  };
  return (
    <>
      <Axis max={max} step={step} y={y} />
      {polygon ? (
        <>
          <polyline points={points.map(([a, b]) => `${x(a)},${y(b)}`).join(' ')} fill="none" strokeWidth="2" strokeLinejoin="round" className="stroke-[#257de0] dark:stroke-[#338ced]" />
          {points.map(([a, b], i) => (
            <g key={a}>
              <circle cx={x(a)} cy={y(b)} r="4.5" strokeWidth="2" className={`${FILL[0]} stroke-white dark:stroke-slate-900`} />
              {i > 0 && i < points.length - 1 && <text {...labelAt(i)} fontSize="12" fontWeight="600" className={INK}>{b}</text>}
              {/* The two end points stand outside the data: 5 below 0 would only confuse. */}
              {i > 0 && i < points.length - 1 && <text x={x(a)} y={PLOT.bottom + 16} textAnchor="middle" fontSize="12" className={INK}>{a}</text>}
            </g>
          ))}
        </>
      ) : (
        <>
          {c.values.map((v, i) => (
            <g key={c.edges[i]}>
              <rect x={x(c.edges[i]) + 1} width={x(c.edges[i + 1]) - x(c.edges[i]) - 2} y={y(v)} height={PLOT.bottom - y(v)} className={FILL[0]} />
              <text x={(x(c.edges[i]) + x(c.edges[i + 1])) / 2} y={y(v) - 5} textAnchor="middle" fontSize="12" fontWeight="600" className={INK}>{v}</text>
            </g>
          ))}
          {c.edges.map((e) => <text key={e} x={x(e)} y={PLOT.bottom + 16} textAnchor="middle" fontSize="12" className={INK}>{e}</text>)}
        </>
      )}
      <text x={(PLOT.left + PLOT.right) / 2} y={PLOT.bottom + 36} textAnchor="middle" fontSize="12" className={SOFT}>{c.x}</text>
      <text x="4" y="12" fontSize="12" className={SOFT}>{c.y}</text>
    </>
  );
}

function Pie({ c }) {
  const total = c.values.reduce((a, v) => a + v, 0);
  const R = 88;
  const [cx, cy] = [104, 104];
  const at = (turn, r = R) => [cx + r * Math.sin(turn * 2 * Math.PI), cy - r * Math.cos(turn * 2 * Math.PI)].map((v) => v.toFixed(2));
  const starts = c.values.map((_, i) => c.values.slice(0, i).reduce((a, v) => a + v, 0) / total);
  return (
    <>
      {c.values.map((v, i) => {
        const end = starts[i] + v / total;
        const [tx, ty] = at((starts[i] + end) / 2, R * 0.66);
        return (
          <g key={c.labels[i]}>
            <path d={`M${cx} ${cy}L${at(starts[i]).join(' ')}A${R} ${R} 0 ${v / total > 0.5 ? 1 : 0} 1 ${at(end).join(' ')}Z`} strokeWidth="2" className={`${FILL[i]} stroke-white dark:stroke-slate-900`} />
            {/* The slice carries its number in the list, which ties to it by this letter. */}
            <text x={tx} y={ty} dy="4.5" textAnchor="middle" fontSize="13" fontWeight="700" className={i === 1 || i === 2 || i === 3 || i === 4 ? 'fill-slate-950' : 'fill-white'}>{String.fromCharCode(65 + i)}</text>
          </g>
        );
      })}
      {c.labels.map((l, i) => {
        const y = 104 + (i - (c.labels.length - 1) / 2) * 28;
        return (
          <g key={l}>
            <rect x="212" y={y - 9} width="18" height="18" rx="4" className={FILL[i]} />
            <text x="221" y={y + 4} textAnchor="middle" fontSize="11" fontWeight="700" className={i >= 1 && i <= 4 ? 'fill-slate-950' : 'fill-white'}>{String.fromCharCode(65 + i)}</text>
            <text x="236" y={y + 4} fontSize="12.5" className={INK}>{l}: <tspan fontWeight="700">{c.values[i]}{c.unit}</tspan></text>
          </g>
        );
      })}
    </>
  );
}

const HEIGHT = { bar: 218, pie: 208, histogram: 240, polygon: 240 };

export default function ExamChart({ source }) {
  let c;
  try {
    c = JSON.parse(source);
  } catch {
    return null;
  }
  if (!HEIGHT[c?.type]) return null;
  const named = c.type === 'bar' && c.series.length > 1;
  return (
    <span className="exam-chart my-3 block w-full max-w-md rounded-2xl bg-white p-2 ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-700">
      {c.type === 'bar' && (c.unit || named) && (
        <span className="flex flex-wrap items-center gap-x-4 gap-y-1 px-1 pb-1 text-xs font-medium text-slate-600 dark:text-slate-300">
          {c.unit && <span>{c.unit}</span>}
          {named && c.series.map((s, i) => (
            <span key={s.name} className="inline-flex items-center gap-1.5">
              <svg width="12" height="12" aria-hidden="true"><rect width="12" height="12" rx="3" className={FILL[i]} /></svg>
              {s.name}
            </span>
          ))}
        </span>
      )}
      <svg viewBox={`0 0 ${W} ${HEIGHT[c.type]}`} role="img" aria-label={chartText(c)} className="block h-auto w-full">
        {c.type === 'bar' ? <Bars c={c} /> : c.type === 'pie' ? <Pie c={c} /> : <Classes c={c} />}
      </svg>
    </span>
  );
}
