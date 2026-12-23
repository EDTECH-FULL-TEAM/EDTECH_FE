import { useId } from 'react';
import { ArrowMarker, SvgText } from './svgParts';

const R = 48;

function Clock({ cx, cy, time, accent }) {
  const [h, m] = time.split(':').map(Number);
  const hour = (((h % 12) + m / 60) * 30 * Math.PI) / 180;
  const minute = (m * 6 * Math.PI) / 180;
  const hand = (angle, len) => ({ x2: cx + len * Math.sin(angle), y2: cy - len * Math.cos(angle) });
  return (
    <g>
      <circle cx={cx} cy={cy} r={R} strokeWidth="4" className={`fill-white dark:fill-slate-900 ${accent ? 'stroke-indigo-500 dark:stroke-indigo-300' : 'stroke-slate-300 dark:stroke-slate-600'}`} />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i * 30 * Math.PI) / 180;
        const inner = i % 3 === 0 ? R - 11 : R - 7;
        return <line key={i} x1={cx + inner * Math.sin(a)} y1={cy - inner * Math.cos(a)} x2={cx + (R - 3) * Math.sin(a)} y2={cy - (R - 3) * Math.cos(a)} strokeWidth={i % 3 === 0 ? 2.5 : 1.5} className="stroke-slate-400 dark:stroke-slate-500" />;
      })}
      <line x1={cx} y1={cy} {...hand(hour, R * 0.5)} strokeWidth="4.5" strokeLinecap="round" className="stroke-slate-800 dark:stroke-slate-100" />
      <line x1={cx} y1={cy} {...hand(minute, R * 0.75)} strokeWidth="3" strokeLinecap="round" className={accent ? 'stroke-indigo-600 dark:stroke-indigo-300' : 'stroke-slate-600 dark:stroke-slate-300'} />
      <circle cx={cx} cy={cy} r="4" className="fill-slate-800 dark:fill-slate-100" />
    </g>
  );
}

/**
 * Time: an example pair of clocks (Greenwich and India) with the difference between them, and below a ruler from
 * 0° to the standard meridian in equal steps (the multiples rule).
 */
export default function ClockVisual({ data }) {
  const arrow = useId();
  const x0 = 28;
  const x1 = 372;
  const ry = 250;
  const step = (x1 - x0) / data.steps;
  return (
    <svg viewBox="0 0 400 300" className="mx-auto block h-auto w-full max-w-lg" aria-hidden="true">
      <defs>
        <ArrowMarker id={arrow} />
      </defs>
      <Clock cx={78} cy={78} time={data.from_time} />
      <Clock cx={322} cy={78} time={data.to_time} accent />
      <SvgText value={data.from_label} x={78} y={150} size={14} weight={700} />
      <SvgText value={data.from_text} x={78} y={170} size={13} weight={600} className="fill-slate-600 dark:fill-slate-300" />
      <SvgText value={data.to_label} x={322} y={150} size={14} weight={700} className="fill-indigo-700 dark:fill-indigo-200" />
      <SvgText value={data.to_text} x={322} y={170} size={13} weight={600} className="fill-slate-600 dark:fill-slate-300" />
      <line x1="136" y1="86" x2="262" y2="86" strokeWidth="3" strokeLinecap="round" markerEnd={`url(#${arrow})`} className="stroke-indigo-600 dark:stroke-indigo-300" />
      <SvgText value={data.diff} x={200} y={72} size={14} weight={800} className="fill-indigo-700 dark:fill-indigo-200" />

      {/* 0° to the standard meridian in equal steps */}
      <rect x="8" y="200" width="384" height="96" rx="14" className="fill-slate-50 dark:fill-slate-800/60" />
      <SvgText value={data.ruler_step} x={200} y={224} size={13} weight={700} className="fill-slate-700 dark:fill-slate-200" />
      {Array.from({ length: data.steps }, (_, i) => (
        <rect key={i} x={x0 + i * step} y={ry - 5} width={step} height="10" className={i % 2 ? 'fill-indigo-300 dark:fill-indigo-500' : 'fill-indigo-500 dark:fill-indigo-300'} />
      ))}
      {Array.from({ length: data.steps + 1 }, (_, i) => (
        <line key={i} x1={x0 + i * step} y1={ry - 9} x2={x0 + i * step} y2={ry + 9} strokeWidth="1.5" className="stroke-slate-500 dark:stroke-slate-400" />
      ))}
      <SvgText value={data.ruler_start} x={x0} y={ry + 28} size={12} weight={600} anchor="start" className="fill-slate-600 dark:fill-slate-300" />
      <SvgText value={data.ruler_end} x={x1} y={ry + 28} size={14} weight={800} anchor="end" className="fill-indigo-700 dark:fill-indigo-200" />
    </svg>
  );
}
