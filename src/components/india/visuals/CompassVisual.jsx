import { Peaks, SvgText } from './svgParts';

const C = { x: 200, y: 158, r: 44 };

/** A dashed spoke from the centre circle's edge towards (x, y), stopping `gap` short of it. */
function Spoke({ x, y, gap = 0 }) {
  const dx = x - C.x;
  const dy = y - C.y;
  const len = Math.hypot(dx, dy);
  const ux = dx / len;
  const uy = dy / len;
  return <line x1={C.x + ux * (C.r + 4)} y1={C.y + uy * (C.r + 4)} x2={x - ux * gap} y2={y - uy * gap} strokeWidth="1.5" strokeDasharray="4 4" className="stroke-slate-400 dark:stroke-slate-500" />;
}

/**
 * Directions, not a map: the country in the middle, the mountain walls to the north, north-west and north-east,
 * the ocean to the south, and the island neighbours with the water between.
 */
export default function CompassVisual({ data }) {
  return (
    <svg viewBox="0 0 400 330" className="mx-auto block h-auto w-full max-w-lg" aria-hidden="true">
      {/* ocean to the south */}
      <rect x="0" y="270" width="400" height="60" rx="14" className="fill-sky-100 dark:fill-sky-950" />
      {[16, 288].flatMap((x) => [284, 298].map((y) => (
        <path key={`${x}-${y}`} d={`M${x},${y} q12,-6 24,0 t24,0 t24,0 t24,0`} strokeWidth="1.5" className="fill-none stroke-sky-400 dark:stroke-sky-600" />
      )))}
      <SvgText value={data.s} x={200} y={312} size={15} weight={800} className="fill-sky-800 dark:fill-sky-200" />
      <Spoke x={200} y={270} />

      {/* mountain walls */}
      <Peaks x={200} y={22} />
      <SvgText value={data.n} x={200} y={52} size={14} weight={800} />
      <Spoke x={200} y={62} />
      <Peaks x={66} y={54} />
      <SvgText value={data.nw} x={66} y={84} size={13} weight={700} />
      <Spoke x={96} y={108} />
      <Peaks x={334} y={54} />
      <SvgText value={data.ne} x={334} y={84} size={13} weight={700} />
      <Spoke x={304} y={108} />

      {/* island neighbours */}
      {data.se && (
        <>
          <Spoke x={276} y={226} gap={6} />
          <path d="M282,226 q12,-4 14,14 q2,18 -8,22 q-12,2 -14,-14 q-2,-16 8,-22 z" className="fill-emerald-400 dark:fill-emerald-500" />
          <SvgText value={data.se} x={304} y={250} size={14} weight={800} anchor="start" />
          <SvgText value={data.gap} x={330} y={196} size={11} weight={600} className="fill-sky-800 dark:fill-sky-200" />
        </>
      )}
      {data.sw && (
        <>
          <Spoke x={128} y={230} gap={6} />
          {[[118, 234], [124, 244], [119, 254], [126, 262]].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="3.2" className="fill-emerald-400 dark:fill-emerald-500" />
          ))}
          <SvgText value={data.sw} x={108} y={252} size={14} weight={800} anchor="end" />
        </>
      )}

      {/* the country */}
      <circle cx={C.x} cy={C.y} r={C.r + 8} className="fill-indigo-100 dark:fill-indigo-950" />
      <circle cx={C.x} cy={C.y} r={C.r} className="fill-indigo-600 dark:fill-indigo-400" />
      <SvgText value={data.centre} x={C.x} y={C.y + 1} size={20} weight={800} className="fill-white dark:fill-slate-900" dominantBaseline="middle" />
    </svg>
  );
}
