import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Localized } from '../topic-hub/Localized';
import { SvgText } from './visuals/svgParts';
import { useDataSource } from '../../app/DataSourceContext';
import { useResource } from '../../hooks/useResource';
import { useLanguagePreference } from '../../hooks/useLanguagePreference';
import { IN, indiaPaths } from '../../lib/indiaCopy';
import { bnNum } from '../../lib/bookCopy';

// Colours only tell states apart; they carry no meaning (no zones are claimed).
const HUES = [199, 162, 262, 24, 330, 48, 142, 292, 12, 220, 178, 88];
const tint = (i) => `hsl(${HUES[i % HUES.length]} 70% ${58 + (i % 3) * 5}%)`;

const LAYERS = [
  { id: 'political', icon: '🗺️', label: IN.mapLayerPolitical },
  { id: 'rivers', icon: '🌊', label: IN.mapLayerRivers },
  { id: 'mountains', icon: '⛰️', label: IN.mapLayerMountains },
  { id: 'minerals', icon: '⛏️', label: IN.mapLayerMinerals },
  { id: 'parks', icon: '🐅', label: IN.mapLayerParks },
];

/**
 * The hub home's India map: a dark card with every state tinted; hovering or tapping a state shows its name and
 * capital and links to its page. Beside it, shortcuts open the interactive map on a layer or start the map quiz.
 * Uses the same data (and cache key) as the interactive map page.
 */
export default function HubOverviewMap() {
  const source = useDataSource();
  const { lang } = useLanguagePreference();
  const data = useResource('india:interactive-map', async () => {
    const [map, section] = await Promise.all([source.getIndiaMap(), source.getIndiaSection('states')]);
    if (!map || !section?.entities) throw new Error('India map or state data is unavailable');
    return { map, entities: section.entities };
  });
  const [picked, setPicked] = useState(null);
  const [hover, setHover] = useState(null);
  const entities = useMemo(() => new Map((data.data?.entities || []).map((e) => [e.id, e])), [data.data]);

  if (data.status !== 'ready') {
    return <div className="h-[28rem] animate-pulse rounded-3xl bg-slate-200 dark:bg-slate-800" aria-hidden="true" />;
  }
  const { map } = data.data;
  const active = hover || picked;
  const state = active && map.states.find((s) => s.id === active);
  const entity = active && entities.get(active);
  const name = (s) => s.name?.[lang] || s.name?.bn || s.id;
  const pick = (id) => setPicked((cur) => (cur === id ? null : id));

  return (
    <div className="grid overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-indigo-950 to-sky-950 shadow-xl shadow-indigo-950/20 ring-1 ring-white/10 lg:grid-cols-[minmax(0,1.5fr)_minmax(16rem,1fr)]">
      <div className="relative bg-[radial-gradient(ellipse_at_55%_60%,rgba(12,74,110,0.55),transparent_70%)] p-3 sm:p-5">
        <svg viewBox={`0 0 ${map.width} ${map.height}`} className="mx-auto block h-auto max-h-[34rem] w-full" role="group" aria-label={IN.overviewMapTitle[lang] || IN.overviewMapTitle.en}>
          <defs>
            <filter id="hub-map-glow" x="-10%" y="-10%" width="120%" height="120%">
              <feGaussianBlur stdDeviation="6" result="b" />
              <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
            <radialGradient id="hub-map-fade" cx="50%" cy="50%" r="55%">
              <stop offset="55%" stopColor="#fff" stopOpacity="1" />
              <stop offset="100%" stopColor="#fff" stopOpacity="0" />
            </radialGradient>
            <mask id="hub-map-mask" maskContentUnits="userSpaceOnUse">
              <rect width={map.width} height={map.height} fill="url(#hub-map-fade)" />
            </mask>
          </defs>
          <g mask="url(#hub-map-mask)">
            {map.neighbours.map((n) => <path key={n.id} d={n.d} fill="#334155" fillOpacity="0.4" stroke="#475569" strokeOpacity="0.6" strokeWidth="0.6" />)}
          </g>
          <path d={map.india} fill="none" stroke="#818cf8" strokeWidth="5" strokeOpacity="0.55" filter="url(#hub-map-glow)" />
          {map.states.map((s, i) => {
            const on = s.id === active;
            const clickable = entities.has(s.id);
            return (
              <path
                key={s.id}
                d={s.d}
                data-state={s.id}
                role={clickable ? 'button' : undefined}
                tabIndex={clickable ? 0 : -1}
                aria-label={clickable ? name(s) : undefined}
                aria-pressed={clickable ? picked === s.id : undefined}
                onClick={() => clickable && pick(s.id)}
                onKeyDown={(e) => { if (clickable && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pick(s.id); } }}
                onMouseEnter={() => setHover(s.id)}
                onMouseLeave={() => setHover(null)}
                fill={on ? '#ffffff' : tint(i)}
                fillOpacity={on ? 1 : 0.88}
                stroke={on ? '#facc15' : '#0f172a'}
                strokeWidth={on ? 2.2 : 0.8}
                strokeLinejoin="round"
                className={clickable ? 'cursor-pointer outline-none transition-[fill,fill-opacity] duration-150 hover:fill-opacity-100 focus-visible:stroke-yellow-300' : ''}
              >
                <title>{name(s)}</title>
              </path>
            );
          })}
          <path d={map.india} fill="none" stroke="#e0e7ff" strokeWidth="1.3" strokeLinejoin="round" pointerEvents="none" />
          {map.seas.map((s) => (
            <SvgText key={s.id} value={s.name} x={s.label[0]} y={s.label[1]} size={15} weight={600} anchor="start" className="pointer-events-none fill-sky-300/70 italic" />
          ))}
          {map.neighbours.map((n) => (
            <SvgText key={n.id} value={n.name} x={n.label[0]} y={n.label[1]} size={12} weight={700} className="pointer-events-none fill-slate-400" />
          ))}
          {state && (
            <SvgText value={state.name} x={state.label[0]} y={state.label[1]} size={15} weight={800} className="pointer-events-none fill-slate-950 stroke-white" style={{ paintOrder: 'stroke', strokeWidth: 3 }} />
          )}
        </svg>
        <p className="pointer-events-none absolute left-4 top-3 rounded-full bg-white/10 px-2.5 py-1 text-xs font-semibold text-indigo-200/80">
          <Localized value={IN.overviewMapCount(bnNum(map.states.length), map.states.length)} />
        </p>
      </div>

      <div className="flex flex-col gap-4 border-t border-white/10 bg-white/5 p-5 text-white backdrop-blur lg:border-l lg:border-t-0">
        <div className="min-h-[7.5rem] rounded-2xl bg-white/10 p-4 ring-1 ring-white/15" aria-live="polite">
          {state ? (
            <>
              <p className="text-xs font-bold uppercase tracking-wide text-yellow-300">
                <Localized value={entity?.kind === 'union_territory' ? IN.overviewUt : IN.overviewState} />
              </p>
              <p className="mt-1 text-2xl font-extrabold"><Localized value={state.name} /></p>
              {entity?.capital && (
                <p className="mt-1 text-sm text-indigo-100">
                  <Localized value={IN.mapCapital} />: <span className="font-bold text-white"><Localized value={entity.capital} /></span>
                </p>
              )}
              {entity && (
                <Link to={indiaPaths.entity('states', state.id)} className="mt-3 inline-flex min-h-10 items-center rounded-xl bg-yellow-400 px-3 text-sm font-bold text-slate-950 hover:bg-yellow-300">
                  <Localized value={IN.overviewOpen} /> →
                </Link>
              )}
            </>
          ) : (
            <>
              <p className="text-lg font-extrabold"><span aria-hidden="true">👆 </span><Localized value={IN.overviewHintTitle} /></p>
              <Localized value={IN.overviewHint} as="p" className="mt-1 text-sm text-indigo-100" />
            </>
          )}
        </div>

        <div>
          <Localized value={IN.overviewLayers} as="h3" className="text-xs font-bold uppercase tracking-wide text-indigo-200" />
          <ul className="mt-2 grid grid-cols-2 gap-2">
            {LAYERS.map((l) => (
              <li key={l.id}>
                <Link to={`/learn/gk/india/map?layer=${l.id}`} className="flex min-h-11 items-center gap-2 rounded-xl bg-white/10 px-3 text-sm font-semibold ring-1 ring-white/10 transition hover:bg-white/20">
                  <span aria-hidden="true">{l.icon}</span>
                  <Localized value={l.label} />
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <Link to="/learn/gk/india/map#india-map-quiz" className="mt-auto flex min-h-12 items-center justify-between rounded-2xl bg-gradient-to-r from-orange-500 to-pink-500 px-4 font-extrabold shadow-lg shadow-orange-900/30 hover:from-orange-400 hover:to-pink-400">
          <span><span aria-hidden="true">🎯 </span><Localized value={IN.quizTitle} /></span>
          <span aria-hidden="true">→</span>
        </Link>
      </div>
    </div>
  );
}
