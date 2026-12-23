import { useId } from 'react';
import { ArrowMarker, SvgText, numText } from './svgParts';

const CELL = 12;
const GAP = 2;

/**
 * Size at a glance: north–south and east–west arrows drawn in proportion to the distances, a 10 × 10 grid with the
 * share of the world's land coloured in, and the world rank by area.
 */
export default function ExtentVisual({ data }) {
  const arrow = useId();
  const long = 220;
  const ns = data.ns_km >= data.ew_km ? long : (long * data.ns_km) / data.ew_km;
  const ew = data.ew_km >= data.ns_km ? long : (long * data.ew_km) / data.ns_km;
  const cx = 122;
  const cy = 162;
  const top = cy - ns / 2;
  const bottom = cy + ns / 2;
  const left = cx - ew / 2;
  const right = cx + ew / 2;

  // share_percent of 100 cells, filled row by row from the top left; the last cell is filled in part.
  const share = Math.min(100, data.share_percent);
  const cells = Array.from({ length: 100 }, (_, i) => ({ i, fill: Math.max(0, Math.min(1, share - i)) }));
  const gx = 252;
  const gy = 30;

  return (
    <svg viewBox="0 0 400 330" className="mx-auto block h-auto w-full max-w-lg" aria-hidden="true">
      <defs>
        <ArrowMarker id={arrow} size={14} className="fill-indigo-600 dark:fill-indigo-300" />
        <ArrowMarker id={`${arrow}-ew`} size={14} className="fill-orange-500 dark:fill-orange-300" />
      </defs>
      <rect x="0" y="0" width="236" height="330" rx="14" className="fill-indigo-50/70 dark:fill-indigo-950" />

      {/* north–south */}
      <line x1={cx} y1={bottom} x2={cx} y2={top} strokeWidth="4" strokeLinecap="round" markerStart={`url(#${arrow})`} markerEnd={`url(#${arrow})`} className="stroke-indigo-600 dark:stroke-indigo-300" />
      <SvgText value={data.north} x={cx} y={top - 12} size={14} weight={700} />
      <SvgText value={data.south} x={cx} y={bottom + 22} size={14} weight={700} />
      <SvgText value={data.ns} x={cx + 10} y={top + 46} size={15} weight={800} anchor="start" className="fill-indigo-700 dark:fill-indigo-200" />

      {/* east–west */}
      <line x1={left} y1={cy} x2={right} y2={cy} strokeWidth="4" strokeLinecap="round" markerStart={`url(#${arrow}-ew)`} markerEnd={`url(#${arrow}-ew)`} className="stroke-orange-500 dark:stroke-orange-300" />
      <SvgText value={data.west} x={left - 4} y={cy - 24} size={12} weight={700} anchor="start" middle dominantBaseline="middle" />
      <SvgText value={data.east} x={right + 4} y={cy - 24} size={12} weight={700} anchor="end" middle dominantBaseline="middle" />
      <SvgText value={data.ew} x={(left + cx) / 2} y={cy + 24} size={15} weight={800} className="fill-orange-700 dark:fill-orange-200" />
      <SvgText value={data.note} x={cx} y={318} size={12} weight={600} className="fill-slate-600 dark:fill-slate-300" />

      {/* share of the world's land */}
      {cells.map(({ i, fill }) => {
        const x = gx + (i % 10) * (CELL + GAP);
        const y = gy + Math.floor(i / 10) * (CELL + GAP);
        return (
          <g key={i}>
            <rect x={x} y={y} width={CELL} height={CELL} rx="2" className="fill-slate-200 dark:fill-slate-700" />
            {fill > 0 && <rect x={x} y={y} width={CELL * fill} height={CELL} rx={fill < 1 ? 0 : 2} className="fill-emerald-500 dark:fill-emerald-400" />}
          </g>
        );
      })}
      <SvgText value={data.share} x={gx + 69} y={190} size={13} weight={700} className="fill-emerald-800 dark:fill-emerald-200" />

      {/* world rank by area */}
      <circle cx={gx + 22} cy={278} r="24" className="fill-amber-400 dark:fill-amber-300" />
      <circle cx={gx + 22} cy={278} r="18" className="fill-none stroke-amber-600 dark:stroke-amber-700" strokeWidth="1.5" />
      <SvgText value={numText(data.rank)} x={gx + 22} y={279} size={20} weight={800} className="fill-amber-950" dominantBaseline="middle" />
      <SvgText value={data.rank_text} x={gx + 54} y={278} size={13} weight={700} anchor="start" middle dominantBaseline="middle" />
    </svg>
  );
}
