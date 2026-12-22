import { useEffect, useId, useState } from 'react';
import { Localized } from '../../topic-hub/Localized';
import { indiaApi } from '../../../lib/indiaSource';
import { SvgText } from './svgParts';

/** Colours for highlighted states, lines and their legend swatches (literal classes, so Tailwind keeps them). */
const TONE = {
  amber: { fill: 'fill-amber-300 dark:fill-amber-500/80', stroke: 'stroke-amber-600 dark:stroke-amber-300', text: 'fill-amber-800 dark:fill-amber-200', swatch: 'bg-amber-300 dark:bg-amber-500/80', line: 'bg-amber-600 dark:bg-amber-300' },
  sky: { fill: 'fill-sky-300 dark:fill-sky-500/80', stroke: 'stroke-sky-600 dark:stroke-sky-300', text: 'fill-sky-800 dark:fill-sky-200', swatch: 'bg-sky-300 dark:bg-sky-500/80', line: 'bg-sky-600 dark:bg-sky-300' },
  emerald: { fill: 'fill-emerald-300 dark:fill-emerald-500/80', stroke: 'stroke-emerald-600 dark:stroke-emerald-300', text: 'fill-emerald-800 dark:fill-emerald-200', swatch: 'bg-emerald-300 dark:bg-emerald-500/80', line: 'bg-emerald-600 dark:bg-emerald-300' },
  rose: { fill: 'fill-rose-300 dark:fill-rose-500/80', stroke: 'stroke-rose-600 dark:stroke-rose-300', text: 'fill-rose-800 dark:fill-rose-200', swatch: 'bg-rose-300 dark:bg-rose-500/80', line: 'bg-rose-600 dark:bg-rose-300' },
  violet: { fill: 'fill-violet-300 dark:fill-violet-500/80', stroke: 'stroke-violet-600 dark:stroke-violet-300', text: 'fill-violet-800 dark:fill-violet-200', swatch: 'bg-violet-300 dark:bg-violet-500/80', line: 'bg-violet-600 dark:bg-violet-300' },
};
const SET_TONES = ['amber', 'sky', 'emerald'];
const LINE_TONES = ['rose', 'violet', 'sky', 'emerald', 'amber'];
const HALO = { paintOrder: 'stroke', strokeWidth: 4, strokeLinejoin: 'round' };

// One request per page load, shared by every map on the page.
let mapRequest = null;
export function loadIndiaMap() {
  mapRequest ||= indiaApi.getIndiaMap().catch((e) => {
    mapRequest = null;
    throw e;
  });
  return mapRequest;
}

/** Lambert conformal conic with the numbers the map was built with (scripts/content/buildIndiaMap.js). */
export function projector(p) {
  const rad = (d) => (d * Math.PI) / 180;
  const t = (phi) => Math.tan(Math.PI / 4 + rad(phi) / 2);
  return (lon, lat) => {
    const rho = p.F / t(lat) ** p.n;
    const a = p.n * rad(lon - p.lon0);
    const X = rho * Math.sin(a);
    const Y = p.rho0 - rho * Math.cos(a);
    return [(X - p.x0) * p.scale, (p.y0 - Y) * p.scale];
  };
}

/** Rough half-width of a centred label (longest language), to keep it inside the map. */
const halfWidth = (value, size) => (Math.max(...Object.values(value || {}).map((t) => String(t).length), 1) * size * 0.3);
const fitX = (value, x, size, width) => Math.min(Math.max(x, halfWidth(value, size) + 4), width - halfWidth(value, size) - 4);

/**
 * Where a line's label goes: a latitude's at its east end, a longitude's at its south end, each at the first point
 * of the line that lies inside the picture (the cone bends the frame's edges). Returns [x, y, textAnchor].
 */
function lineLabelAt(project, map, { lat, lon }) {
  const inside = ([x, y]) => x >= 8 && x <= map.width - 8 && y >= 18 && y <= map.height - 8;
  if (lat != null) {
    for (let x = map.frame.east; x >= map.frame.west; x -= 0.25) {
      const p = project(x, lat);
      if (inside(p)) return [p[0] - 2, p[1] - 7, 'end'];
    }
  } else {
    for (let y = map.frame.south; y <= map.frame.north; y += 0.25) {
      const p = project(lon, y);
      if (inside(p)) return p[0] > map.width - 90 ? [p[0] - 6, p[1] - 4, 'end'] : [p[0] + 6, p[1] - 4, 'start'];
    }
  }
  return [map.width / 2, 20, 'middle'];
}

/** A latitude (west→east) or longitude (south→north) line across the map frame, as an SVG path. */
function graticule(project, frame, { lat, lon }) {
  const pts = [];
  if (lat != null) for (let x = frame.west; x <= frame.east + 1e-9; x += 0.5) pts.push(project(x, lat));
  else for (let y = frame.south; y <= frame.north + 1e-9; y += 0.5) pts.push(project(lon, y));
  return `M${pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' L')}`;
}

/**
 * The hub's India map with coloured sets of states (`highlight`), latitude/longitude lines (`lines`, labelled on the
 * map with `short` when given, and in the legend with `label`) and points.
 * Boundaries are India's own (Natural Earth, India point of view); the frame shows the neighbours and seas.
 * `map` skips the request (tests and previews pass the map in).
 */
export default function IndiaMapVisual({ data, map: preloaded = null }) {
  const [map, setMap] = useState(preloaded);
  const [failed, setFailed] = useState(false);
  const hatch = useId();

  useEffect(() => {
    if (preloaded) return undefined;
    let live = true;
    loadIndiaMap().then((m) => live && setMap(m)).catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [preloaded]);

  const sets = (data.highlight || []).map((h, i) => ({ ...h, tone: TONE[h.tone] ? h.tone : SET_TONES[i % SET_TONES.length] }));
  const lines = (data.lines || []).map((l, i) => ({ ...l, tone: TONE[l.tone] ? l.tone : LINE_TONES[i % LINE_TONES.length] }));

  if (failed) return null;
  if (!map) return <div className="mx-auto aspect-[600/706] w-full max-w-xl animate-pulse rounded-xl bg-sky-50 dark:bg-slate-800" aria-hidden="true" />;

  const project = projector(map.projection);
  const states = new Map(map.states.map((s) => [s.id, s]));
  const firstSet = new Map(); // state id -> index of the first set that colours it
  sets.forEach((set, i) => set.states.forEach((id) => firstSet.has(id) || firstSet.set(id, i)));

  return (
    <div>
      <svg viewBox={`0 0 ${map.width} ${map.height}`} className="mx-auto block h-auto w-full max-w-xl rounded-xl" aria-hidden="true">
        <defs>
          {sets.map((set, i) => (
            <pattern key={set.tone} id={`${hatch}-${i}`} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width="3.5" height="7" className={TONE[set.tone].fill} />
            </pattern>
          ))}
        </defs>
        <rect width={map.width} height={map.height} className="fill-sky-100 dark:fill-slate-950" />
        <path d={map.land} className="fill-stone-100 stroke-stone-300 dark:fill-slate-800/70 dark:stroke-slate-700" strokeWidth="0.6" />
        {map.neighbours.map((n) => (
          <path key={n.id} d={n.d} className="fill-stone-200 stroke-stone-400 dark:fill-slate-700 dark:stroke-slate-500" strokeWidth="0.7" />
        ))}
        <path d={map.india} className="fill-white dark:fill-slate-700" />

        {/* coloured states: the first set fills, a later set that repeats a state hatches over it */}
        {sets.map((set, i) =>
          set.states.map((id) => {
            const s = states.get(id);
            if (!s) return null;
            return <path key={`${i}-${id}`} d={s.d} fill={firstSet.get(id) === i ? undefined : `url(#${hatch}-${i})`} className={firstSet.get(id) === i ? TONE[set.tone].fill : undefined} />;
          }),
        )}
        {map.states.filter((s) => s.stroke !== false).map((s) => (
          <path key={s.id} d={s.d} fill="none" className="stroke-slate-400 dark:stroke-slate-500" strokeWidth="0.6" strokeLinejoin="round" />
        ))}
        <path d={map.india} fill="none" className="stroke-slate-700 dark:stroke-slate-300" strokeWidth="1.4" strokeLinejoin="round" />

        {lines.map((l, i) => {
          const [x, y, anchor] = lineLabelAt(project, map, l);
          return (
            <g key={i}>
              <path d={graticule(project, map.frame, l)} fill="none" strokeWidth="2.2" strokeDasharray="9 6" className={TONE[l.tone].stroke} />
              <SvgText value={l.short || l.label} x={x} y={y} size={15} weight={800} anchor={anchor} className={`${TONE[l.tone].text} stroke-white dark:stroke-slate-950`} style={HALO} />
            </g>
          );
        })}

        {map.seas.map((s) => (
          <SvgText key={s.id} value={s.name} x={fitX(s.name, s.label[0], 15, map.width)} y={s.label[1]} size={15} weight={600} className="fill-sky-700/80 italic dark:fill-sky-300/70" />
        ))}
        {map.neighbours.map((n) => (
          <SvgText key={n.id} value={n.name} x={fitX(n.name, n.label[0], 13, map.width)} y={n.label[1]} size={13} weight={700} className="fill-stone-600 stroke-stone-100 dark:fill-slate-300 dark:stroke-slate-800" style={HALO} />
        ))}
        {[...firstSet.keys()].map((id) => {
          const s = states.get(id);
          return s && <SvgText key={id} value={s.name} x={fitX(s.name, s.label[0], 13, map.width)} y={s.label[1]} size={13} weight={800} className="fill-slate-900 stroke-white dark:fill-white dark:stroke-slate-900" style={HALO} />;
        })}

        {(data.points || []).map((p, i) => {
          const [x, y] = project(p.lon, p.lat);
          const left = x > map.width - 110; // near the east edge: label on the left of the dot
          return (
            <g key={i}>
              <circle cx={x} cy={y} r="5" className="fill-rose-600 stroke-white dark:fill-rose-400 dark:stroke-slate-900" strokeWidth="2" />
              <SvgText value={p.label} x={left ? x - 8 : x + 8} y={y + 5} size={13} weight={800} anchor={left ? 'end' : 'start'} className="fill-rose-800 stroke-white dark:fill-rose-200 dark:stroke-slate-900" style={HALO} />
            </g>
          );
        })}
      </svg>

      {(sets.length > 0 || lines.length > 0) && (
        <ul className="mx-auto mt-2 flex max-w-xl flex-wrap justify-center gap-x-4 gap-y-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
          {sets.map((set, i) => (
            <li key={`s${i}`} className="flex items-center gap-1.5">
              <span aria-hidden="true" className={`inline-block size-3.5 rounded ${TONE[set.tone].swatch}`} />
              <Localized value={set.label} />
            </li>
          ))}
          {lines.map((l, i) => (
            <li key={`l${i}`} className="flex items-center gap-1.5">
              <span aria-hidden="true" className={`inline-block h-1 w-5 rounded ${TONE[l.tone].line}`} />
              <Localized value={l.label} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
