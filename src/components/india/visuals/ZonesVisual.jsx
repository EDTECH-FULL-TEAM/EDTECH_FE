import { useId } from 'react';
import { ArrowMarker, SvgText } from './svgParts';

/**
 * Latitude zones (a diagram, not a map): the mainland as a bar from north to its southern tip, the Tropic of Cancer
 * across its middle, the tropical zone south of it and the sub-tropical / warm temperate zone north of it, and the
 * country's southern boundary further south at sea.
 */
export default function ZonesVisual({ data }) {
  const arrow = useId();
  return (
    <svg viewBox="0 0 400 312" className="mx-auto block h-auto w-full max-w-lg" aria-hidden="true">
      <defs>
        <ArrowMarker id={arrow} className="fill-sky-700 dark:fill-sky-300" />
      </defs>
      {/* zones */}
      <rect x="0" y="0" width="400" height="170" rx="14" className="fill-emerald-50 dark:fill-emerald-950" />
      <rect x="0" y="150" width="400" height="162" rx="14" className="fill-amber-50 dark:fill-amber-950" />
      <rect x="0" y="150" width="400" height="20" className="fill-amber-50 dark:fill-amber-950" />
      <SvgText value={data.upper} x={388} y={28} size={13} anchor="end" className="fill-emerald-800 dark:fill-emerald-200" />
      <SvgText value={data.lower} x={388} y={192} size={13} anchor="end" className="fill-amber-800 dark:fill-amber-200" />

      {/* Tropic of Cancer */}
      <line x1="8" y1="150" x2="392" y2="150" strokeWidth="2.5" strokeDasharray="8 5" className="stroke-rose-500" />
      <SvgText value={data.line} x={388} y={142} size={13} weight={700} anchor="end" className="fill-rose-700 dark:fill-rose-300" />

      {/* the mainland, north to its southern tip */}
      <path d="M80,56 Q80,44 92,44 L98,44 Q110,44 110,56 L110,236 L95,262 L80,236 Z" className="fill-indigo-500 dark:fill-indigo-400" />
      <path d="M116,70 q6,0 6,8 L122,124 q0,8 -6,8" strokeWidth="1.5" className="fill-none stroke-indigo-400" />
      <SvgText value={data.mainland} x={130} y={102} size={12} weight={700} anchor="start" className="fill-indigo-700 dark:fill-indigo-200" dominantBaseline="middle" />
      <circle cx="95" cy="48" r="4" className="fill-white dark:fill-slate-900" />
      <SvgText value={data.north} x={118} y={53} size={14} weight={700} anchor="start" />
      <circle cx="95" cy="262" r="4.5" className="fill-indigo-700 dark:fill-indigo-200" />
      <SvgText value={data.south} x={110} y={262} size={14} weight={700} anchor="start" dominantBaseline="middle" />

      {/* the southern boundary, further south at sea */}
      <line x1="95" y1="268" x2="95" y2="290" strokeWidth="2" strokeDasharray="3 3" markerEnd={`url(#${arrow})`} className="stroke-sky-700 dark:stroke-sky-300" />
      <line x1="8" y1="296" x2="392" y2="296" strokeWidth="2" strokeDasharray="2 4" className="stroke-sky-700 dark:stroke-sky-300" />
      <SvgText value={data.limit} x={388} y={287} size={13} weight={700} anchor="end" className="fill-sky-800 dark:fill-sky-200" />
    </svg>
  );
}
