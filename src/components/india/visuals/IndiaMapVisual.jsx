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
/** Physical regions by kind: translucent, so coloured states show through. */
const REGION = {
  range: { fill: 'fill-amber-900/30 stroke-amber-900/60 dark:fill-amber-300/25 dark:stroke-amber-200/60', text: 'fill-amber-950 dark:fill-amber-100', swatch: 'bg-amber-900/40 dark:bg-amber-300/40' },
  plateau: { fill: 'fill-orange-500/25 stroke-orange-800/50 dark:fill-orange-300/20 dark:stroke-orange-200/50', text: 'fill-orange-950 dark:fill-orange-100', swatch: 'bg-orange-500/40 dark:bg-orange-300/40' },
  plain: { fill: 'fill-lime-500/25 stroke-lime-800/40 dark:fill-lime-300/20 dark:stroke-lime-200/40', text: 'fill-lime-950 dark:fill-lime-100', swatch: 'bg-lime-500/40 dark:bg-lime-300/40' },
  desert: { fill: 'fill-yellow-400/45 stroke-yellow-800/50 dark:fill-yellow-300/25 dark:stroke-yellow-200/50', text: 'fill-yellow-950 dark:fill-yellow-100', swatch: 'bg-yellow-400/60 dark:bg-yellow-300/40' },
  other: { fill: 'fill-teal-500/25 stroke-teal-800/50 dark:fill-teal-300/20 dark:stroke-teal-200/50', text: 'fill-teal-950 dark:fill-teal-100', swatch: 'bg-teal-500/40 dark:bg-teal-300/40' },
};
const regionStyle = (kind) => REGION[kind] || REGION.other;
const REGION_LABEL = {
  range: { bn: 'পর্বতশ্রেণি', en: 'Mountain range' },
  plateau: { bn: 'মালভূমি', en: 'Plateau' },
  plain: { bn: 'সমভূমি', en: 'Plain' },
  desert: { bn: 'মরুভূমি', en: 'Desert' },
  other: { bn: 'উপকূল, বদ্বীপ ও উপত্যকা', en: 'Coast, delta and valley' },
};
const MAP_WORDS = {
  river: { bn: 'নদী', en: 'River' },
  source: { bn: 'উৎস', en: 'Source' },
  end: { bn: 'শেষপ্রান্ত', en: 'End point' },
  peak: { bn: 'শৃঙ্গ', en: 'Peak' },
};
const LINE_TONES = ['rose', 'violet', 'sky', 'emerald', 'amber'];
const HALO = { paintOrder: 'stroke', strokeWidth: 4, strokeLinejoin: 'round' };

// One request per page load, shared by every map on the page.
let mapRequest = null;
let mapRequestSource = null;
export function loadIndiaMap() {
  const getMap = indiaApi.getIndiaMap;
  if (!mapRequest || mapRequestSource !== getMap) {
    mapRequestSource = getMap;
    mapRequest = getMap().catch((e) => {
      mapRequest = null;
      mapRequestSource = null;
      throw e;
    });
  }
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
  const pick = (rows, layer) => (rows || []).map((row) => ({ row, f: (map?.[layer] || []).find((x) => x.id === row.id) })).filter((x) => x.f);
  const regions = pick(data.ranges, 'ranges');
  const rivers = pick(data.rivers, 'rivers');
  const peaks = pick(data.peaks, 'peaks');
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
        {regions.map(({ row, f }) => (
          <path key={`r-${f.id}`} d={f.d} className={regionStyle(f.kind).fill} strokeWidth="0.8" strokeLinejoin="round" />
        ))}
        {map.states.filter((s) => s.stroke !== false).map((s) => (
          <path key={s.id} d={s.d} fill="none" className="stroke-slate-400 dark:stroke-slate-500" strokeWidth="0.6" strokeLinejoin="round" />
        ))}
        <path d={map.india} fill="none" className="stroke-slate-700 dark:stroke-slate-300" strokeWidth="1.4" strokeLinejoin="round" />

        {rivers.map(({ row, f }) => (
          <path
            key={`v-${f.id}`}
            d={f.d}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={row.faint ? 1.1 : 2.4}
            className={row.faint ? 'stroke-sky-500/70 dark:stroke-sky-400/60' : TONE[row.tone]?.stroke || 'stroke-sky-600 dark:stroke-sky-400'}
          />
        ))}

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

        {regions.map(({ row, f }) => (
          <SvgText key={`rl-${f.id}`} value={row.label || f.name} x={fitX(row.label || f.name, f.label[0], 12, map.width)} y={f.label[1]} size={12} weight={800} className={`${regionStyle(f.kind).text} italic stroke-white/90 dark:stroke-slate-900`} style={HALO} />
        ))}
        {rivers.filter(({ row }) => !row.faint).map(({ row, f }) => (
          <SvgText key={`vl-${f.id}`} value={row.label || f.name} x={fitX(row.label || f.name, f.label[0], 12, map.width)} y={f.label[1] - 5} size={12} weight={800} className={`${TONE[row.tone]?.text || TONE.sky.text} italic stroke-white dark:stroke-slate-900`} style={HALO} />
        ))}
        {rivers.flatMap(({ row, f }) =>
          [
            ['source', row.source_label],
            ['mouth', row.mouth_label],
          ]
            .filter(([, label]) => label)
            .map(([end, label]) => {
              const [x, y] = f[end];
              const left = x > map.width - 130;
              const tone = TONE[row.tone] || TONE.sky;
              return (
                <g key={`${f.id}-${end}`}>
                  {end === 'source'
                    ? <circle cx={x} cy={y} r="4.5" className={`fill-white ${tone.stroke} dark:fill-slate-900`} strokeWidth="2.2" />
                    : <path d={`M${x},${y - 6} L${x + 6},${y} L${x},${y + 6} L${x - 6},${y} Z`} className={`${tone.fill} stroke-white dark:stroke-slate-900`} strokeWidth="1.5" />}
                  <SvgText value={label} x={left ? x - 8 : x + 8} y={y + 4} size={12} weight={800} anchor={left ? 'end' : 'start'} className={`${tone.text} stroke-white dark:stroke-slate-900`} style={HALO} />
                </g>
              );
            }),
        )}
        {peaks.map(({ row, f }) => {
          const [x, y] = f.at;
          const left = x > map.width - 120;
          return (
            <g key={`p-${f.id}`}>
              <path d={`M${x},${y - 7} L${x + 6},${y + 4} L${x - 6},${y + 4} Z`} className="fill-stone-800 stroke-white dark:fill-stone-100 dark:stroke-slate-900" strokeWidth="1.5" strokeLinejoin="round" />
              <SvgText value={row.label || f.name} x={left ? x - 8 : x + 8} y={y + 4} size={12} weight={800} anchor={left ? 'end' : 'start'} className="fill-stone-900 stroke-white dark:fill-stone-100 dark:stroke-slate-900" style={HALO} />
            </g>
          );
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

      {(sets.length > 0 || lines.length > 0 || regions.length > 0 || rivers.length > 0 || peaks.length > 0) && (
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
          {[...new Set(regions.map(({ f }) => (REGION[f.kind] ? f.kind : 'other')))].map((kind) => (
            <li key={`k-${kind}`} className="flex items-center gap-1.5">
              <span aria-hidden="true" className={`inline-block size-3.5 rounded ${REGION[kind].swatch}`} />
              <Localized value={REGION_LABEL[kind]} />
            </li>
          ))}
          {rivers.some(({ row }) => !row.faint) && (
            <li className="flex items-center gap-1.5">
              <span aria-hidden="true" className="inline-block h-1 w-5 rounded bg-sky-600 dark:bg-sky-400" />
              <Localized value={MAP_WORDS.river} />
            </li>
          )}
          {rivers.some(({ row }) => row.source_label) && (
            <li className="flex items-center gap-1.5">
              <span aria-hidden="true" className="inline-block size-3 rounded-full border-2 border-sky-700 bg-white dark:border-sky-300 dark:bg-slate-900" />
              <Localized value={MAP_WORDS.source} />
            </li>
          )}
          {rivers.some(({ row }) => row.mouth_label) && (
            <li className="flex items-center gap-1.5">
              <span aria-hidden="true" className="inline-block size-2.5 rotate-45 bg-sky-700 dark:bg-sky-300" />
              <Localized value={MAP_WORDS.end} />
            </li>
          )}
          {peaks.length > 0 && (
            <li className="flex items-center gap-1.5">
              <span aria-hidden="true" className="text-stone-800 dark:text-stone-100">▲</span>
              <Localized value={MAP_WORDS.peak} />
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
