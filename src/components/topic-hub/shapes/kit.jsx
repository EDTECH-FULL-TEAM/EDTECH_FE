/**
 * The drawing kit of the formula pictures. Every picture is drawn in a 200 x 140 box, to scale where it shows
 * sizes, and has only letters, numbers and signs on it (the words are in the rows below, in both languages).
 *   blue line = edge or boundary, yellow / green / red / sky = the parts the rows name, dashed red = a measured length.
 */
export const t = (en, bn) => ({ en, bn });
export const r = String.raw;

export const EDGE = 'stroke-indigo-600 dark:stroke-indigo-300';
export const AREA = 'fill-amber-200 dark:fill-amber-800';
export const FLOOR = 'fill-emerald-200 dark:fill-emerald-800';
export const RED = 'fill-rose-200 dark:fill-rose-800';
export const SKY = 'fill-sky-200 dark:fill-sky-800';
export const BLANK = 'fill-white dark:fill-slate-900';
export const NONE = 'fill-none';
export const line = { strokeWidth: 3, strokeLinejoin: 'round', strokeLinecap: 'round' };

const n1 = (x) => Math.round(x * 10) / 10;
const pts = (list) => list.map((p) => p.map(n1).join(',')).join(' ');
/** A path through points. */
export const via = (...p) => `M${p.map((q) => q.map(n1).join(' ')).join('L')}`;

/* Geometry with y growing downwards but angles measured the school way (anticlockwise from the right). */
const rad = (d) => (d * Math.PI) / 180;
export const on = (cx, cy, radius, deg) => [cx + radius * Math.cos(rad(deg)), cy - radius * Math.sin(rad(deg))];
export const mid = (a, b, k = 0.5) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
const dir = (p, q) => (Math.atan2(p[1] - q[1], q[0] - p[0]) * 180) / Math.PI;
export const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
/** The point `d` further from `c` than p is. */
export const out = (p, c, d = 12) => mid(c, p, 1 + d / dist(p, c));
export const foot = (p, a, b) => mid(a, b, ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / dist(a, b) ** 2);
export const meet = (a, b, c, d) => {
  const den = (a[0] - b[0]) * (c[1] - d[1]) - (a[1] - b[1]) * (c[0] - d[0]);
  return mid(a, b, ((a[0] - c[0]) * (c[1] - d[1]) - (a[1] - c[1]) * (c[0] - d[0])) / den);
};

/** A closed shape with its boundary. */
export const Poly = ({ p, fill = AREA, w = 3 }) => <polygon points={pts(p)} {...line} strokeWidth={w} className={`${EDGE} ${fill}`} />;
export const Oval = ({ x, y, rx, ry = rx, fill = AREA }) => <ellipse cx={x} cy={y} rx={rx} ry={ry} {...line} className={`${EDGE} ${fill}`} />;
export const Path = ({ d, fill = NONE, ...rest }) => <path d={d} {...line} className={`${EDGE} ${fill}`} {...rest} />;
export const Box = ({ x, y, w, h, fill = AREA, line: lw = 2 }) => <rect x={n1(x)} y={n1(y)} width={n1(w)} height={n1(h)} strokeWidth={lw} strokeLinejoin="round" className={`${EDGE} ${fill}`} />;
/** An edge that is behind the solid, or a helping line. */
export const Hidden = ({ d }) => <path d={d} strokeWidth="1.5" strokeDasharray="4 4" className="fill-none stroke-slate-500 dark:stroke-slate-400" />;
/** A length that is measured but is not an edge: height, radius, diagonal. */
export const Measure = ({ d }) => <path d={d} strokeWidth="2.5" strokeDasharray="6 4" strokeLinecap="round" className="fill-none stroke-rose-600 dark:stroke-rose-400" />;
export const Dot = ({ x, y }) => <circle cx={n1(x)} cy={n1(y)} r="3" className="fill-rose-600 dark:fill-rose-400" />;
export const Arrow = ({ x, y }) => <path d={`M${x} ${y}h14m-6 -6 6 6-6 6`} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="fill-none stroke-slate-500 dark:stroke-slate-300" />;
/** An arrow from x to x + w (w below 0 points left). */
export const Go = ({ x, y, w }) => <path d={`M${x} ${y}h${w}m${w > 0 ? -5 : 5} -5 ${w > 0 ? 5 : -5} 5 ${w > 0 ? -5 : 5} 5`} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="fill-none stroke-rose-600 dark:stroke-rose-400" />;
/** A length marked with a small bar at each end; `up` = standing. */
export const Span = ({ x, y, w, up = false }) => <path d={up ? `M${n1(x)} ${n1(y)}v${n1(w)}M${n1(x - 4)} ${n1(y)}h8M${n1(x - 4)} ${n1(y + w)}h8` : `M${n1(x)} ${n1(y)}h${n1(w)}M${n1(x)} ${n1(y - 4)}v8M${n1(x + w)} ${n1(y - 4)}v8`} strokeWidth="2" strokeLinecap="round" className="fill-none stroke-rose-600 dark:stroke-rose-400" />;
/** A letter or number, readable on any colour. */
export const Say = ({ x, y, children, size = 17 }) => {
  const plain = /^([A-Z]{2}|[^A-Za-zα-ω]+$)/.test([].concat(children).join(''));
  return <text x={n1(x)} y={n1(y)} textAnchor="middle" dominantBaseline="central" fontSize={size} fontWeight="700" fontStyle={plain ? 'normal' : 'italic'} fontFamily="'Times New Roman', Times, serif" strokeWidth="4" strokeLinejoin="round" style={{ paintOrder: 'stroke' }} className="fill-slate-900 stroke-white dark:fill-white dark:stroke-slate-900">{children}</text>;
};
/** Names of corners, each just outside the figure whose middle is c. */
export const Names = ({ c, of, d = 12 }) => Object.entries(of).map(([k, p]) => { const [x, y] = out(p, c, d); return <Say key={k} x={x} y={y} size={15}>{k}</Say>; });

/** A coloured angle at a point, from one direction to another (degrees, anticlockwise). */
export const Wedge = ({ at, from, to, size = 18, fill = AREA }) => (
  <path d={`${via(at, on(...at, size, from))}A${size} ${size} 0 ${to - from > 180 ? 1 : 0} 0 ${on(...at, size, to).map(n1).join(' ')}Z`} strokeWidth="1.5" className={`${EDGE} ${fill}`} />
);
/** The angle a-at-b. */
export const Corner = ({ at, a, b, ...rest }) => {
  const [p, q] = [dir(at, a), dir(at, b)];
  const turn = (((q - p) % 360) + 360) % 360;
  return turn <= 180 ? <Wedge at={at} from={p} to={p + turn} {...rest} /> : <Wedge at={at} from={q} to={q + 360 - turn} {...rest} />;
};
/** The small square of a right angle a-at-b. */
export const Right = ({ at, a, b, s = 9 }) => {
  const p = mid(at, a, s / dist(at, a)); const q = mid(at, b, s / dist(at, b));
  return <Path d={via(p, [p[0] + q[0] - at[0], p[1] + q[1] - at[1]], q)} strokeWidth="1.5" />;
};

/** Parts of one bar, side by side, each as long as its number: parts = [[number, fill, words?], ..], u = width of 1. */
export const Bar = ({ x = 20, y, h = 24, u, parts, size = 14 }) => {
  let at = x;
  return parts.map(([n, fill, words], i) => {
    const left = at; at += n * u;
    return <g key={i}><Box x={left} y={y} w={n * u} h={h} fill={fill} />{words !== undefined && <Say x={left + (n * u) / 2} y={y + h / 2 + 1} size={size}>{words}</Say>}</g>;
  });
};
/** The same, standing on y and growing upwards. */
export const Col = ({ x, y = 116, w = 26, u, parts, size = 13 }) => {
  let at = y;
  return parts.map(([n, fill, words], i) => {
    at -= n * u;
    return <g key={i}><Box x={x} y={at} w={w} h={n * u} fill={fill} />{words !== undefined && <Say x={x + w / 2} y={at + (n * u) / 2 + 1} size={size}>{words}</Say>}</g>;
  });
};
/** A grid of small squares; fill(column, row) gives the colour. */
export const Cells = ({ x, y, nx, ny, s, fill, w = 1 }) => Array.from({ length: nx * ny }, (_, i) => {
  const [c, q] = [i % nx, Math.floor(i / nx)];
  return <rect key={i} x={x + c * s} y={y + q * s} width={s} height={s} strokeWidth={w} className={`stroke-indigo-600 dark:stroke-indigo-300 ${fill(c, q)}`} />;
});
export const Ground = ({ y = 116, x = 10, w = 180 }) => <path d={`M${x} ${y}h${w}`} strokeWidth="2" className="stroke-slate-400" />;

/* Things that move, and tanks. */
export const Car = ({ x, y, fill = AREA }) => <g><Path d={`M${x} ${y}v-8h8l5-8h14l6 8h7v8z`} fill={fill} strokeWidth="2" /><circle cx={x + 10} cy={y} r="4" className="fill-slate-600 dark:fill-slate-300" /><circle cx={x + 30} cy={y} r="4" className="fill-slate-600 dark:fill-slate-300" /></g>;
export const Train = ({ x, y, w, fill = AREA }) => <g><rect x={x} y={y - 20} width={w} height="17" rx="4" strokeWidth="2" className={`${EDGE} ${fill}`} />{Array.from({ length: Math.floor(w / 14) }, (_, i) => <rect key={i} x={x + 5 + i * 14} y={y - 16} width="7" height="6" className={BLANK} />)}{[8, w - 8].map((k) => <circle key={k} cx={x + k} cy={y - 2} r="3" className="fill-slate-600 dark:fill-slate-300" />)}</g>;
export const Boat = ({ x, y }) => <g><Path d={`M${x} ${y}h44l-9 13h-26z`} fill={AREA} strokeWidth="2" /><Path d={`M${x + 22} ${y}v-24l14 18h-14`} fill={BLANK} strokeWidth="2" /></g>;
export const Man = ({ x, y }) => <g><circle cx={x} cy={y - 18} r="4" className="fill-slate-600 dark:fill-slate-300" /><path d={`M${x} ${y - 14}v7l-4 7M${x} ${y - 7}l4 7M${x - 5} ${y - 11}h10`} strokeWidth="2" strokeLinecap="round" className="fill-none stroke-slate-600 dark:stroke-slate-300" /></g>;
/** An open tank with `level` (0 to 1) of water. */
export const Tank = ({ x = 60, y = 40, w = 80, h = 76, level = 0.55, fill = SKY }) => <g><rect x={x} y={y + h * (1 - level)} width={w} height={h * level} className={fill} /><Path d={`M${x} ${y}v${h}h${w}v-${h}`} /></g>;
/** A pipe into the tank from above, and one out of its side near the bottom. */
export const Inlet = ({ x, y = 40, name }) => <g><Path d={`M${x} ${y - 24}v16`} strokeWidth="7" /><path d={`M${x} ${y - 4}v18m-4-5 4 5 4-5`} strokeWidth="2.5" strokeLinecap="round" className="fill-none stroke-sky-600 dark:stroke-sky-300" /><Say x={x + 14} y={y - 18} size={15}>{name}</Say></g>;
export const Outlet = ({ x = 140, y = 106, name }) => <g><Path d={`M${x} ${y}h14`} strokeWidth="7" /><path d={`M${x + 19} ${y}h6q5 0 5 6v10m-4-5 4 5 4-5`} strokeWidth="2.5" strokeLinecap="round" className="fill-none stroke-rose-600 dark:stroke-rose-400" /><Say x={x + 14} y={y - 15} size={15}>{name}</Say></g>;
/** A vessel with layers from the bottom: parts = [[share, fill], ..]; the shares add up to how full it is. */
export const Jar = ({ x, y = 112, w = 40, h = 70, parts }) => <g><Col x={x} y={y} w={w} u={h} parts={parts} /><Path d={`M${x} ${y - h}v${h}h${w}v-${h}`} /></g>;

export const L = {
  perimeter: t('Perimeter', 'পরিসীমা'),
  area: t('Area', 'ক্ষেত্রফল'),
  diagonal: t('Diagonal', 'কর্ণ'),
  height: t('Height', 'উচ্চতা'),
  side: t('Side', 'বাহু'),
  volume: t('Volume', 'আয়তন'),
  curved: t('Curved surface', 'বক্রতল'),
  total: t('Total surface', 'সমগ্রতল'),
  slant: t('Slant height', 'তির্যক উচ্চতা'),
  rule: t('Formula', 'সূত্র'),
  eg: t('Example', 'উদাহরণ'),
  time: t('Time', 'সময়'),
};
export const edge = (tex, label = L.perimeter) => ({ k: 'edge', label, tex });
export const area = (tex, label = L.area) => ({ k: 'area', label, tex });
export const row = (label, tex) => ({ label, tex });
/** Words inside a formula are written «English|বাংলা»; this gives the formula in one language.
    Bengali letters are taller than KaTeX thinks, so an empty rule keeps them off the line of a fraction. */
export const inLang = (tex, lang) => tex.replace(/«([^|»]+)\|([^»]+)»/g, (_, en, bn) => (lang === 'bn' ? `\\rule[-0.4em]{0em}{1.55em}\\text{${bn}}` : `\\text{${en}}`));
/** full: the formula has its own left side (l = ..), so no "=" is put before it. */
export const full = (label, tex, k) => ({ k, label, tex, full: true });
export const rule = (tex, k) => full(L.rule, tex, k);
/** Formulas that need no name in front. */
export const plain = (...list) => list.map((tex) => ({ tex, full: true }));
/** An example in numbers only: the test works out every side of it again. */
export const eg = (tex) => ({ label: L.eg, tex, full: true, eg: true });
/** A colour and what it stands for, with no formula. */
export const key = (k, en, bn) => ({ k, label: t(en, bn) });
export const shape = (en, bn, draw, rows, note) => ({ name: t(en, bn), draw, rows, note });
