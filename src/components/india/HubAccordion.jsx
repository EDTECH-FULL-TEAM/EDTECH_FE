import { useCallback, useEffect, useMemo, useState } from 'react';
import ConceptSection from '../topic-hub/ConceptSection';
import { Localized } from '../topic-hub/Localized';
import { IN } from '../../lib/indiaCopy';
import FactRow from './FactRow';
import HubVisual from './visuals/HubVisual';

const emoji = (e) => function GroupIcon() {
  return <span aria-hidden="true" className="text-lg leading-none">{e}</span>;
};
/** Icon and colour for the usual group ids; other groups take the next colour in turn. */
const LOOKS = {
  basic: ['ℹ️', 'indigo'],
  location: ['📍', 'sky'],
  size: ['📐', 'emerald'],
  time: ['⏰', 'amber'],
  neighbours: ['🤝', 'rose'],
  geography: ['🏞️', 'emerald'],
  resources: ['⛏️', 'amber'],
  economy: ['🏭', 'indigo'],
  places: ['📍', 'sky'],
  culture: ['🎭', 'rose'],
  exam: ['🎯', 'amber'],
};
const TONE_CYCLE = ['indigo', 'sky', 'emerald', 'amber', 'rose'];
const ICONS = new Map();
function lookOf(id, index) {
  const [icon, tone] = LOOKS[id] ?? ['📘', TONE_CYCLE[index % TONE_CYCLE.length]];
  if (!ICONS.has(icon)) ICONS.set(icon, emoji(icon));
  return { Icon: ICONS.get(icon), tone };
}

const storageKey = (key) => `edtech:india-open:${key}`;
function readOpen(key, fallback) {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey(key)) || 'null');
    return Array.isArray(saved) ? new Set(saved) : new Set(fallback);
  } catch {
    return new Set(fallback);
  }
}

/**
 * The entity's groups as an accordion. Only facts up to `level` are shown; "Open all / Close all" act on every group;
 * which groups are open is remembered per entity (`storeKey`), so a student comes back to the same view.
 */
export default function HubAccordion({ groups, level, sourceNumbersFor, storeKey, allOpen = false }) {
  const hasKeyFacts = groups.some((g) => g.items.some((it) => it.level === 1));
  const ids = useMemo(() => groups.map((g) => g.id), [groups]);
  const [open, setOpen] = useState(() => readOpen(storeKey, ids.slice(0, 1)));

  useEffect(() => {
    setOpen(readOpen(storeKey, ids.slice(0, 1)));
  }, [storeKey, ids]);

  const save = useCallback((next) => {
    setOpen(next);
    try {
      localStorage.setItem(storageKey(storeKey), JSON.stringify([...next]));
    } catch {
      /* not kept */
    }
  }, [storeKey]);

  const toggle = useCallback((id) => {
    const next = new Set(open);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    save(next);
  }, [open, save]);

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-end gap-2 print:hidden">
        {hasKeyFacts && <Localized value={IN.keyFactLegend} className="mr-auto text-xs font-semibold text-amber-700 dark:text-amber-300" />}
        <button type="button" onClick={() => save(new Set(ids))} className="min-h-10 rounded-lg px-3 text-sm font-bold text-indigo-700 ring-1 ring-indigo-200 hover:bg-indigo-50 dark:text-indigo-300 dark:ring-indigo-500/40 dark:hover:bg-slate-800">
          <Localized value={IN.expandAll} />
        </button>
        <button type="button" onClick={() => save(new Set())} className="min-h-10 rounded-lg px-3 text-sm font-bold text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100 dark:text-slate-300 dark:ring-slate-700 dark:hover:bg-slate-800">
          <Localized value={IN.collapseAll} />
        </button>
      </div>
      <div className="space-y-3">
        {groups.map((g, index) => {
          const shown = g.items.filter((it) => it.level <= level);
          const hidden = g.items.length - shown.length;
          const { Icon, tone } = lookOf(g.id, index);
          return (
            <ConceptSection key={g.id} id={`india-${g.id}`} title={g.title} Icon={Icon} tone={tone} count={shown.length} open={allOpen || open.has(g.id)} onToggle={() => toggle(g.id)}>
              {g.visual && <HubVisual visual={g.visual} sourceNumbers={sourceNumbersFor(g.visual)} />}
              {shown.map((it) => <FactRow key={it.id} item={it} sourceNumbers={sourceNumbersFor(it)} />)}
              {hidden > 0 && <Localized value={IN.levelHidden(hidden)} as="p" className="pt-2 text-xs font-semibold text-slate-500 dark:text-slate-400" />}
            </ConceptSection>
          );
        })}
      </div>
    </div>
  );
}
