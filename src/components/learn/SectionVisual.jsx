import { useMemo, useState } from 'react';
import { Localized } from '../topic-hub/Localized';
import { BOOK, bnNum } from '../../lib/bookCopy';

/**
 * A picture for a book section that has no Commons picture: drawn by the app from the section's own text (nothing
 * new is said). Dated events for the section → a timeline; three or more key terms (the **bold** words) → a concept
 * map whose branches show the sentence each term comes from; otherwise a summary card of the section's key points.
 */

// One look per book: an icon and a colour family.
export const BOOK_LOOK = {
  history: { icon: '🏛️', from: 'from-amber-500', to: 'to-orange-600', soft: 'from-amber-50 to-orange-50', ring: 'ring-amber-200', text: 'text-amber-800', dot: 'bg-amber-500', line: '#f59e0b' },
  geography: { icon: '🌏', from: 'from-sky-500', to: 'to-cyan-600', soft: 'from-sky-50 to-cyan-50', ring: 'ring-sky-200', text: 'text-sky-800', dot: 'bg-sky-500', line: '#0ea5e9' },
  polity: { icon: '⚖️', from: 'from-indigo-500', to: 'to-blue-700', soft: 'from-indigo-50 to-blue-50', ring: 'ring-indigo-200', text: 'text-indigo-800', dot: 'bg-indigo-500', line: '#6366f1' },
  science: { icon: '🔬', from: 'from-emerald-500', to: 'to-teal-600', soft: 'from-emerald-50 to-teal-50', ring: 'ring-emerald-200', text: 'text-emerald-800', dot: 'bg-emerald-500', line: '#10b981' },
  economy: { icon: '📈', from: 'from-lime-500', to: 'to-green-700', soft: 'from-lime-50 to-green-50', ring: 'ring-lime-200', text: 'text-green-800', dot: 'bg-green-500', line: '#22c55e' },
  environment: { icon: '🌿', from: 'from-green-500', to: 'to-emerald-700', soft: 'from-green-50 to-emerald-50', ring: 'ring-green-200', text: 'text-green-800', dot: 'bg-green-600', line: '#16a34a' },
  art_culture: { icon: '🎨', from: 'from-fuchsia-500', to: 'to-pink-600', soft: 'from-fuchsia-50 to-pink-50', ring: 'ring-fuchsia-200', text: 'text-fuchsia-800', dot: 'bg-fuchsia-500', line: '#d946ef' },
  important_days: { icon: '📅', from: 'from-rose-500', to: 'to-red-600', soft: 'from-rose-50 to-red-50', ring: 'ring-rose-200', text: 'text-rose-800', dot: 'bg-rose-500', line: '#f43f5e' },
  indian_gk: { icon: '🧭', from: 'from-orange-500', to: 'to-amber-600', soft: 'from-orange-50 to-amber-50', ring: 'ring-orange-200', text: 'text-orange-800', dot: 'bg-orange-500', line: '#f97316' },
  static_gk: { icon: '📚', from: 'from-violet-500', to: 'to-purple-700', soft: 'from-violet-50 to-purple-50', ring: 'ring-violet-200', text: 'text-violet-800', dot: 'bg-violet-500', line: '#8b5cf6' },
  organisations: { icon: '🏢', from: 'from-blue-500', to: 'to-indigo-600', soft: 'from-blue-50 to-indigo-50', ring: 'ring-blue-200', text: 'text-blue-800', dot: 'bg-blue-500', line: '#3b82f6' },
  industrial_safety: { icon: '🦺', from: 'from-yellow-500', to: 'to-orange-600', soft: 'from-yellow-50 to-orange-50', ring: 'ring-yellow-200', text: 'text-orange-800', dot: 'bg-yellow-500', line: '#eab308' },
  wb_industry: { icon: '🏭', from: 'from-slate-500', to: 'to-slate-700', soft: 'from-slate-50 to-gray-100', ring: 'ring-slate-200', text: 'text-slate-800', dot: 'bg-slate-500', line: '#64748b' },
};
const DEFAULT_LOOK = BOOK_LOOK.static_gk;

export const plain = (md) => String(md || '')
  .replace(/\*\*(.+?)\*\*/g, '$1')
  .replace(/\*(.+?)\*/g, '$1')
  .replace(/`([^`]+)`/g, '$1')
  .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
  .replace(/^\s*[-*•]\s+/gm, '')
  .replace(/^#+\s*/gm, '')
  .replace(/\s+/g, ' ')
  .trim();

/** Sentences of a Markdown text (Bengali দাঁড়ি or . ! ?), markup removed. */
export function sentencesOf(md) {
  return String(md || '')
    .split(/\n+/)
    .flatMap((para) => para.split(/(?<=[।!?])\s+|(?<=\.)\s+(?=[A-Zঀ-৿*])/))
    .map((s) => s.trim())
    .filter((s) => s && !/^\|/.test(s));
}

/** Key terms: the bold phrases of the section, each with the sentence it appears in (verbatim, markup removed). */
export function keyTerms(md, max = 6) {
  const out = [];
  const seen = new Set();
  for (const raw of sentencesOf(md)) {
    for (const m of raw.matchAll(/\*\*(.+?)\*\*/g)) {
      const term = plain(m[1]).replace(/[:：।,]$/, '');
      const key = term.toLowerCase();
      if (!term || term.length > 48 || seen.has(key)) continue;
      seen.add(key);
      out.push({ term, sentence: plain(raw) });
      if (out.length >= max) return out;
    }
  }
  return out;
}

function Frame({ look, title, kind, children }) {
  return (
    <figure className={`overflow-hidden rounded-2xl bg-gradient-to-br ${look.soft} ring-1 ${look.ring} dark:from-slate-900 dark:to-slate-900 dark:ring-slate-700`}>
      <div className={`flex items-center gap-3 bg-gradient-to-r ${look.from} ${look.to} px-4 py-2.5 text-white`}>
        <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-xl bg-white/20 text-xl">{look.icon}</span>
        <span className="min-w-0">
          <Localized value={BOOK.visual[kind]} className="block text-[11px] font-bold uppercase tracking-wide text-white/80" />
          <span lang="bn" className="block truncate font-bold">{title}</span>
        </span>
      </div>
      <div className="p-4">{children}</div>
      <figcaption className="px-4 pb-2 text-[11px] text-slate-500 dark:text-slate-400"><Localized value={BOOK.visual.madeFrom} /></figcaption>
    </figure>
  );
}

function ConceptMap({ look, heading, terms }) {
  const [open, setOpen] = useState(0);
  const n = terms.length;
  // Radial layout in a 640×380 box: the heading in the middle, terms around it.
  const nodes = terms.map((t, i) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    return { ...t, x: 320 + 235 * Math.cos(a), y: 190 + 140 * Math.sin(a) };
  });
  const pick = (i) => setOpen(i);
  return (
    <>
      <svg viewBox="0 0 640 380" className="hidden w-full md:block" role="img" aria-label={heading}>
        {nodes.map((nd, i) => (
          <path key={`l${i}`} d={`M320 190 Q ${(320 + nd.x) / 2} ${(190 + nd.y) / 2 - 30} ${nd.x} ${nd.y}`} fill="none" stroke={look.line} strokeWidth={i === open ? 3 : 1.5} strokeOpacity={i === open ? 0.9 : 0.45} />
        ))}
        <foreignObject x="215" y="145" width="210" height="90">
          <div lang="bn" className={`flex h-full items-center justify-center rounded-2xl bg-gradient-to-br ${look.from} ${look.to} px-3 text-center text-sm font-bold leading-snug text-white shadow-lg`}>{heading}</div>
        </foreignObject>
        {nodes.map((nd, i) => (
          <foreignObject key={`n${i}`} x={nd.x - 80} y={nd.y - 26} width="160" height="52">
            <button
              type="button"
              onClick={() => pick(i)}
              aria-pressed={i === open}
              className={`flex h-full w-full items-center justify-center rounded-xl px-2 text-center text-[13px] font-semibold leading-tight shadow-sm ring-2 transition ${i === open ? `bg-white ${look.text} ring-current` : 'bg-white/90 text-slate-800 ring-white hover:ring-slate-300'}`}
            >
              <span lang="bn" className="line-clamp-2">{nd.term}</span>
            </button>
          </foreignObject>
        ))}
      </svg>
      {/* Phones: the same map as a branching list. */}
      <div className="md:hidden">
        <p lang="bn" className={`rounded-xl bg-gradient-to-br ${look.from} ${look.to} px-3 py-2 text-center text-sm font-bold text-white`}>{heading}</p>
        <ul className="ml-4 mt-1 border-l-2 pl-3" style={{ borderColor: look.line }}>
          {nodes.map((nd, i) => (
            <li key={i} className="relative mt-2">
              <span aria-hidden="true" className="absolute -left-3 top-4 h-0.5 w-3" style={{ background: look.line }} />
              <button type="button" onClick={() => pick(i)} aria-pressed={i === open} className={`w-full rounded-xl px-3 py-2 text-left text-sm font-semibold shadow-sm ring-1 ${i === open ? `bg-white ${look.text} ring-current` : 'bg-white/90 text-slate-800 ring-slate-200'}`}>
                <span lang="bn">{nd.term}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      {nodes[open] && (
        <p lang="bn" aria-live="polite" className="mt-3 rounded-xl bg-white/90 p-3 text-sm leading-relaxed text-slate-800 ring-1 ring-slate-200 dark:bg-slate-800 dark:text-slate-100 dark:ring-slate-700">
          <b className={look.text}>{nodes[open].term}:</b> {nodes[open].sentence}
        </p>
      )}
    </>
  );
}

function Timeline({ look, events }) {
  const [open, setOpen] = useState(null);
  return (
    <ol className="relative space-y-3 border-l-2 pl-5" style={{ borderColor: look.line }}>
      {events.map((e, i) => (
        <li key={i} className="relative">
          <span aria-hidden="true" className={`absolute -left-[1.85rem] top-1 size-3.5 rounded-full ring-4 ring-white ${look.dot}`} />
          <button type="button" onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i} className="text-left">
            <span lang="bn" className={`mr-2 inline-block rounded-md bg-white px-2 py-0.5 text-sm font-extrabold tabular-nums shadow-sm ring-1 ${look.ring} ${look.text}`}>{e.when}</span>
            <span lang="bn" className="font-semibold text-slate-900 dark:text-white">{e.title}</span>
          </button>
          {open === i && e.what && <p lang="bn" className="mt-1 text-sm text-slate-700 dark:text-slate-200">{plain(e.what)}</p>}
        </li>
      ))}
    </ol>
  );
}

function SummaryCard({ look, points }) {
  return (
    <ol className="grid gap-2 sm:grid-cols-2">
      {points.map((p, i) => (
        <li key={i} className="flex gap-2 rounded-xl bg-white/90 p-3 text-sm leading-relaxed text-slate-800 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:text-slate-100 dark:ring-slate-700">
          <span aria-hidden="true" className={`grid size-6 shrink-0 place-items-center rounded-full text-xs font-bold text-white ${look.dot}`}>{bnNum(i + 1)}</span>
          <span lang="bn">{p}</span>
        </li>
      ))}
    </ol>
  );
}

/** Picks the best drawn picture for a section; returns null only if the section has no text at all. */
export function visualKind(section, events) {
  if (events.length >= 2) return 'timeline';
  if (keyTerms(section.standard).length >= 3) return 'map';
  return sentencesOf(section.quick || section.standard).length ? 'summary' : null;
}

export default function SectionVisual({ book, section, events = [] }) {
  const look = BOOK_LOOK[book] || DEFAULT_LOOK;
  const kind = useMemo(() => visualKind(section, events), [section, events]);
  const terms = useMemo(() => (kind === 'map' ? keyTerms(section.standard) : []), [kind, section.standard]);
  const points = useMemo(() => (kind === 'summary' ? sentencesOf(section.quick || section.standard).slice(0, 4).map(plain) : []), [kind, section.quick, section.standard]);
  if (!kind) return null;
  return (
    <Frame look={look} title={section.heading} kind={kind}>
      {kind === 'timeline' && <Timeline look={look} events={events} />}
      {kind === 'map' && <ConceptMap look={look} heading={section.heading} terms={terms} />}
      {kind === 'summary' && <SummaryCard look={look} points={points} />}
    </Frame>
  );
}
