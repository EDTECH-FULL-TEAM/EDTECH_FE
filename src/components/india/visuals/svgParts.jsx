import { slotsFor } from '../../topic-hub/Localized';

/**
 * Text inside an SVG in every language of `value`, one <text> per language. The same CSS that drives `Localized`
 * (<html data-ui-lang> + [data-l]) hides the inactive one, so switching language does not re-render the drawing.
 * "\n" in the text starts a new line; `middle` centres the lines vertically on `y`.
 */
export function SvgText({ value, x, y, size = 14, weight = 600, anchor = 'middle', middle = false, lineHeight, className = 'fill-slate-800 dark:fill-slate-100', ...rest }) {
  if (!value) return null;
  const lh = lineHeight ?? Math.round(size * 1.3);
  return slotsFor(value).map(({ source, targets }) => {
    const lines = String(value[source]).split('\n');
    const top = middle ? y - ((lines.length - 1) * lh) / 2 : y;
    return (
      <text key={source} data-l={targets.join(' ')} lang={source} x={x} y={top} fontSize={size} fontWeight={weight} textAnchor={anchor} className={className} {...rest}>
        {lines.map((line, i) => (
          <tspan key={i} x={x} dy={i ? lh : 0}>{line}</tspan>
        ))}
      </text>
    );
  });
}

/** Bengali digits for a number drawn in the picture, as { bn, en }. */
export const numText = (n) => ({ bn: String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d]), en: String(n) });

/** A filled arrowhead marker; use with markerEnd={`url(#${id})`}. */
export function ArrowMarker({ id, size = 13, className = 'fill-indigo-600 dark:fill-indigo-300' }) {
  return (
    <marker id={id} viewBox="0 0 10 10" refX="7" refY="5" markerUnits="userSpaceOnUse" markerWidth={size} markerHeight={size} orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 z" className={className} />
    </marker>
  );
}

/** A small three-peak mountain glyph centred on (x, y). */
export function Peaks({ x, y, className = 'fill-slate-500 dark:fill-slate-400' }) {
  return <path d={`M${x - 24},${y + 9} L${x - 12},${y - 7} L${x - 4},${y + 2} L${x + 6},${y - 11} L${x + 16},${y + 1} L${x + 20},${y - 3} L${x + 26},${y + 9} Z`} className={className} />;
}
