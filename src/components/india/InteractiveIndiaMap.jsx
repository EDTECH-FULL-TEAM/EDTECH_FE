import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { LoadError } from '../../pages/funnel/FunnelLayout';
import HubPhoto from './HubPhoto';
import SourceList from './SourceList';
import HubVisual from './visuals/HubVisual';
import { Localized } from '../topic-hub/Localized';
import { useLanguagePreference } from '../../hooks/useLanguagePreference';
import { IN, KIND, indiaPaths } from '../../lib/indiaCopy';

const PHYSICAL_IDS = new Set(['himalayas', 'karakoram', 'aravalli', 'vindhya', 'satpura', 'western_ghats', 'eastern_ghats', 'chota_nagpur', 'deccan', 'thar', 'ganga_plain', 'ganga_delta', 'sundarbans']);
const MAJOR_RIVERS = new Set(['ganga', 'yamuna', 'indus', 'brahmaputra', 'godavari', 'krishna', 'narmada', 'tapi', 'mahanadi', 'kaveri']);
const MOUNTAIN_RANGES = new Set(['himalayas', 'karakoram', 'aravalli', 'vindhya', 'satpura', 'western_ghats', 'eastern_ghats']);
const stateColor = (index) => `hsl(${(index * 137.508) % 360} 68% ${82 + (index % 3) * 3}%)`;
const FEATURE_PROFILES = {
  rivers: {
    ganga: 'ganga_system',
    yamuna: 'ganga_tributaries',
    son: 'ganga_tributaries',
    chambal: 'ganga_tributaries',
    betwa: 'ganga_tributaries',
    ghaghara: 'ganga_tributaries',
    gandak: 'ganga_tributaries',
    kosi: 'ganga_tributaries',
    brahmaputra: 'brahmaputra_system',
    tista: 'brahmaputra_system',
    lohit: 'brahmaputra_system',
    indus: 'indus_system',
    jhelum: 'indus_system',
    chenab: 'indus_system',
    ravi: 'indus_system',
    beas: 'indus_system',
    sutlej: 'indus_system',
    narmada: 'west_flowing_rivers',
    tapi: 'west_flowing_rivers',
    mahi: 'west_flowing_rivers',
    godavari: 'godavari',
    wainganga: 'godavari',
    indravati: 'godavari',
    krishna: 'krishna',
    bhima: 'krishna',
    tungabhadra: 'krishna',
    kaveri: 'kaveri',
    mahanadi: 'mahanadi',
    brahmani: 'mahanadi',
    penner: 'drainage_system',
    banas: 'ganga_tributaries',
  },
  ranges: {
    himalayas: 'himalayas',
    karakoram: 'himalayan_ranges',
    siwalik: 'himalayan_ranges',
    kashmir_valley: 'himalayas',
    tibet_plateau: 'himalayas',
    aravalli: 'central_highlands',
    vindhya: 'central_highlands',
    satpura: 'central_highlands',
    chota_nagpur: 'central_highlands',
    western_ghats: 'western_ghats',
    southern_ghats: 'western_ghats',
    eastern_ghats: 'eastern_ghats',
    naga_hills: 'purvachal',
    khasi_hills: 'purvachal',
    deccan: 'peninsular_plateau',
    thar: 'indian_desert',
    ganga_plain: 'northern_plains',
    ganga_delta: 'ganga_system',
    sundarbans: 'sundarbans',
    kathiawar: 'coastal_plains',
    malabar_coast: 'coastal_plains',
    coromandel_coast: 'coastal_plains',
  },
  peaks: {
    k2: 'himalayan_ranges',
    kanchenjunga: 'himalayan_ranges',
    everest: 'himalayan_ranges',
    nanda_devi: 'himalayan_ranges',
    nanga_parbat: 'himalayan_ranges',
    namcha_barwa: 'himalayan_ranges',
    dhaulagiri: 'himalayan_ranges',
    kailash: 'himalayan_ranges',
    nun: 'himalayan_ranges',
    kangto: 'himalayan_ranges',
    guru_shikhar: 'central_highlands',
    anai_mudi: 'western_ghats',
    doda_betta: 'western_ghats',
    salher: 'western_ghats',
    mahendragiri: 'eastern_ghats',
    saramati: 'purvachal',
  },
};
const profileTarget = (type, id) => {
  const entityId = FEATURE_PROFILES[type]?.[id];
  if (!entityId) return null;
  const section = type === 'rivers' || entityId === 'ganga_system'
    ? 'rivers'
    : entityId === 'sundarbans'
      ? 'wildlife'
      : 'mountains';
  return {
    section,
    id: entityId,
    specific: entityId === id || (type === 'rivers' && id === 'ganga'),
    mapSpecific: entityId === id || (type === 'rivers' && ['ganga', 'yamuna'].includes(id)),
  };
};
const activateByKeyboard = (event, activate) => {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    activate();
  }
};

const layerNames = {
  political: IN.mapLayerPolitical,
  physical: IN.mapLayerPhysical,
  rivers: IN.mapLayerRivers,
  mountains: IN.mapLayerMountains,
  minerals: IN.mapLayerMinerals,
  parks: IN.mapLayerParks,
  economic: IN.mapLayerEconomic,
  historical: IN.mapLayerHistorical,
};
const THEMATIC_LAYERS = new Set(['minerals', 'parks', 'economic', 'historical']);
const MINERAL_TONES = {
  rose: '#fda4af',
  amber: '#fcd34d',
  violet: '#c4b5fd',
  sky: '#7dd3fc',
  emerald: '#6ee7b7',
};
function mineralVisualFor(entity) {
  return (entity?.groups || []).find((group) => group.id === 'belts')?.visual || null;
}
function mineralStateColors(visual) {
  const colors = new Map();
  for (const belt of visual?.data?.highlight || []) {
    const color = MINERAL_TONES[belt.tone];
    if (!color) continue;
    for (const stateId of belt.states || []) {
      if (!colors.has(stateId)) colors.set(stateId, color);
    }
  }
  return colors;
}
function factsForLayer(entity, layer) {
  const matches = {
    minerals: (group, item) => group.id === 'minerals' || /mineral|ore|coal|iron|bauxite|mica|metal/i.test(
      `${item.id} ${item.label?.en || ''} ${item.value?.en || ''}`,
    ),
    parks: (group, item) => group.id === 'famous_places' && item.id === 'national_parks',
    economic: (group) => group.id === 'economy',
    historical: (group, item) => group.id === 'famous_places'
      && ['famous_spot', 'why_famous', 'unesco_sites'].includes(item.id),
  }[layer];
  if (!matches) return [];
  return (entity?.groups || []).map((group) => ({
    ...group,
    items: (group.items || []).filter((item) => matches(group, item)),
  })).filter((group) => group.items.length);
}
function sourceNumbersForVisual(entity, visual) {
  const sourceNumbers = new Map((entity?.sources || []).map((source, index) => [source.id, index + 1]));
  const sourceByClaim = new Map((entity?.claims || []).map((claim) => [claim.id, claim.source]));
  const sourceIds = [...new Set((visual?.claims || []).map((claimId) => sourceByClaim.get(claimId)).filter(Boolean))];
  return sourceIds
    .map((id) => ({ id, n: sourceNumbers.get(id) }))
    .filter(({ n }) => n != null);
}
function searchText(value) {
  return String(value || '').normalize('NFC').toLocaleLowerCase();
}

function StateSearch({ entities, onSelect }) {
  const { lang } = useLanguagePreference();
  const [query, setQuery] = useState('');
  const matches = useMemo(() => {
    const q = searchText(query.trim());
    if (!q) return [];
    return entities.filter((entity) => [
      entity.name?.bn,
      entity.name?.en,
      entity.capital?.bn,
      entity.capital?.en,
    ].some((value) => searchText(value).includes(q))).slice(0, 8);
  }, [entities, query]);

  return (
    <div className="relative">
      <label className="flex min-h-12 items-center gap-2 rounded-xl bg-white px-3 ring-1 ring-slate-200 focus-within:ring-2 focus-within:ring-indigo-500 dark:bg-slate-900 dark:ring-slate-700">
        <span aria-hidden="true">🔍</span>
        <span className="sr-only"><Localized value={IN.mapSearch} /></span>
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          aria-label={IN.mapSearch[lang] || IN.mapSearch.en}
          placeholder={IN.mapSearchPlaceholder[lang] || IN.mapSearchPlaceholder.en}
          aria-controls="india-map-search-results"
          className="min-h-11 w-full bg-transparent text-sm outline-none"
        />
      </label>
      {query.trim() && (
        <ul id="india-map-search-results" className="absolute z-20 mt-2 max-h-64 w-full overflow-y-auto rounded-xl bg-white p-2 shadow-lg ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-700">
          {matches.length ? matches.map((entity) => (
            <li key={entity.id}>
              <button
                type="button"
                onClick={() => {
                  onSelect(entity.id);
                  setQuery('');
                }}
                className="flex min-h-11 w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left hover:bg-indigo-50 dark:hover:bg-slate-800"
              >
                <span className="font-semibold text-slate-900 dark:text-white">
                  <Localized value={entity.name} />
                  <span className="ml-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                    <Localized value={entity.kind === 'union_territory' ? { bn: 'কেন্দ্রশাসিত অঞ্চল', en: 'Union Territory' } : { bn: 'রাজ্য', en: 'State' }} />
                  </span>
                </span>
                {entity.capital && <span className="text-sm text-slate-500 dark:text-slate-400"><Localized value={entity.capital} /></span>}
              </button>
            </li>
          )) : (
            <li className="px-3 py-2 text-sm text-slate-600 dark:text-slate-300"><Localized value={IN.mapNoSearchResults} /></li>
          )}
        </ul>
      )}
    </div>
  );
}

function MineralLayerPanel({ profile, map }) {
  if (profile.status === 'loading') {
    return <p className="text-sm text-slate-500 dark:text-slate-400" role="status"><Localized value={IN.mapMineralLayerLoading} /></p>;
  }
  if (profile.status === 'error') return <LoadError error={profile.error} onRetry={profile.retry} />;
  const entity = profile.status === 'ready' ? profile.data?.entity : null;
  if (!entity) return <Localized value={IN.mapNoProfile} as="p" className="text-sm text-slate-600 dark:text-slate-300" />;
  const visual = mineralVisualFor(entity);
  return (
    <div className="mb-4 rounded-xl bg-white p-3 ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
      <Localized value={IN.mapMineralLayerTitle} as="h2" className="text-lg font-extrabold text-slate-900 dark:text-white" />
      {entity.summary && <Localized value={entity.summary} as="p" className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-200" />}
      {visual && <HubVisual visual={visual} sourceNumbers={sourceNumbersForVisual(entity, visual)} map={map} />}
      <SourceList sources={entity.sources || []} claims={entity.claims || []} />
      <Link to={indiaPaths.entity('minerals', entity.id)} className="mt-3 flex min-h-11 items-center justify-center rounded-xl bg-indigo-600 px-4 text-center text-sm font-bold text-white hover:bg-indigo-500">
        <Localized value={IN.mapExploreProfile} /> →
      </Link>
    </div>
  );
}

function WildlifeImageGallery({ resource }) {
  const { lang } = useLanguagePreference();
  if (resource.status === 'loading') {
    return <p className="text-sm text-slate-500 dark:text-slate-400" role="status"><Localized value={IN.mapWildlifeGalleryLoading} /></p>;
  }
  if (resource.status === 'error') return <LoadError error={resource.error} onRetry={resource.retry} />;
  const entities = (resource.status === 'ready' ? resource.data?.entities || [] : [])
    .filter((entity) => entity.image);
  if (!entities.length) {
    return <Localized value={IN.mapWildlifeGalleryEmpty} as="p" className="text-sm text-slate-600 dark:text-slate-300" />;
  }
  return (
    <section aria-label={IN.mapWildlifeGalleryTitle[lang] || IN.mapWildlifeGalleryTitle.en} className="mt-5 rounded-2xl bg-white p-4 ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
      <Localized value={IN.mapWildlifeGalleryTitle} as="h2" className="text-lg font-extrabold text-slate-900 dark:text-white" />
      <Localized value={IN.mapWildlifeGalleryDescription} as="p" className="mt-1 text-sm text-slate-600 dark:text-slate-300" />
      <div className="mt-3 flex gap-3 overflow-x-auto pb-2">
        {entities.map((entity) => (
          <article key={entity.id} className="w-64 shrink-0">
            <HubPhoto image={entity.image} />
            <Link
              to={indiaPaths.entity('wildlife', entity.id)}
              className="mt-2 block rounded-lg px-1 py-2 text-sm font-bold text-indigo-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-indigo-300"
            >
              <Localized value={entity.name} /> →
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}

function MapOverlays({ map, layer, lang, selectedFeature, onFeatureSelect }) {
  if (layer === 'rivers') {
    return map.rivers.filter((river) => MAJOR_RIVERS.has(river.id)).map((river) => (
      <g key={river.id}>
        <path
          d={river.d}
          fill="none"
          stroke="transparent"
          strokeWidth="20"
          strokeLinecap="round"
          strokeLinejoin="round"
          pointerEvents="stroke"
          role="button"
          tabIndex="0"
          aria-label={river.name?.[lang] || river.name.bn}
          aria-pressed={selectedFeature?.type === 'river' && selectedFeature.id === river.id}
          className="cursor-pointer focus-visible:stroke-orange-600 focus-visible:stroke-[3px]"
          onClick={() => onFeatureSelect({ type: 'river', id: river.id, name: river.name, profile: profileTarget('rivers', river.id) })}
          onKeyDown={(event) => activateByKeyboard(event, () => onFeatureSelect({ type: 'river', id: river.id, name: river.name, profile: profileTarget('rivers', river.id) }))}
        />
        <path d={river.d} fill="none" stroke={selectedFeature?.type === 'river' && selectedFeature.id === river.id ? '#c2410c' : '#0284c7'} strokeWidth={selectedFeature?.type === 'river' && selectedFeature.id === river.id ? 4 : 2.2} strokeLinecap="round" strokeLinejoin="round" pointerEvents="none" />
        <text x={river.label[0]} y={river.label[1] - 4} textAnchor="middle" className="pointer-events-none fill-sky-900 stroke-white text-[12px] font-extrabold dark:fill-sky-100 dark:stroke-slate-900" strokeWidth="2" paintOrder="stroke">
          {river.name?.[lang] || river.name.bn}
        </text>
        <circle cx={river.source[0]} cy={river.source[1]} r="2.8" className="pointer-events-none fill-white stroke-sky-700 dark:fill-slate-900 dark:stroke-sky-300" strokeWidth="1.5" />
        <path d={`M${river.mouth[0]},${river.mouth[1] - 4} l4,4 -4,4 -4,-4 Z`} className="pointer-events-none fill-sky-700 stroke-white dark:fill-sky-300 dark:stroke-slate-900" strokeWidth="1" />
      </g>
    ));
  }

  const ranges = map.ranges.filter((range) => layer === 'mountains'
    ? MOUNTAIN_RANGES.has(range.id)
    : PHYSICAL_IDS.has(range.id));
  return (
    <g>
      {ranges.map((range) => (
        <g key={range.id}>
          <path
            d={range.d}
            fill={layer === 'mountains' ? '#f59e0b' : '#65a30d'}
            fillOpacity={selectedFeature?.type === 'range' && selectedFeature.id === range.id ? '0.45' : '0.24'}
            stroke={selectedFeature?.type === 'range' && selectedFeature.id === range.id ? '#c2410c' : layer === 'mountains' ? '#b45309' : '#4d7c0f'}
            strokeOpacity="0.85"
            strokeWidth={selectedFeature?.type === 'range' && selectedFeature.id === range.id ? 2.5 : 0.9}
            role="button"
            tabIndex="0"
            aria-label={range.name?.[lang] || range.name.bn}
            aria-pressed={selectedFeature?.type === 'range' && selectedFeature.id === range.id}
            className="cursor-pointer focus-visible:stroke-orange-600 focus-visible:stroke-[3px]"
            onClick={() => onFeatureSelect({ type: 'range', id: range.id, name: range.name, kind: range.kind, profile: profileTarget('ranges', range.id) })}
            onKeyDown={(event) => activateByKeyboard(event, () => onFeatureSelect({ type: 'range', id: range.id, name: range.name, kind: range.kind, profile: profileTarget('ranges', range.id) }))}
          />
          <text x={range.label[0]} y={range.label[1]} textAnchor="middle" className="pointer-events-none fill-stone-900 stroke-white text-[11px] font-extrabold dark:fill-white dark:stroke-slate-900" strokeWidth="2" paintOrder="stroke">
            {range.name?.[lang] || range.name.bn}
          </text>
        </g>
      ))}
      {layer === 'mountains' && map.peaks.map((peak) => (
        <g
          key={peak.id}
          role="button"
          tabIndex="0"
          aria-label={peak.name?.[lang] || peak.name.bn}
          aria-pressed={selectedFeature?.type === 'peak' && selectedFeature.id === peak.id}
          className="cursor-pointer focus-visible:opacity-70"
          onClick={() => onFeatureSelect({ type: 'peak', id: peak.id, name: peak.name, kind: 'peak', profile: profileTarget('peaks', peak.id) })}
          onKeyDown={(event) => activateByKeyboard(event, () => onFeatureSelect({ type: 'peak', id: peak.id, name: peak.name, kind: 'peak', profile: profileTarget('peaks', peak.id) }))}
        >
          <circle cx={peak.at[0]} cy={peak.at[1]} r="12" fill="transparent" pointerEvents="all" />
          <path d={`M${peak.at[0]},${peak.at[1] - 5} l4.5,8 h-9 Z`} className={selectedFeature?.type === 'peak' && selectedFeature.id === peak.id ? 'fill-orange-700 stroke-white dark:fill-orange-300 dark:stroke-slate-900' : 'fill-rose-600 stroke-white dark:fill-rose-400 dark:stroke-slate-900'} strokeWidth="1.4" />
          <text x={peak.at[0] + 6} y={peak.at[1] + 3} className="pointer-events-none fill-rose-900 stroke-white text-[11px] font-extrabold dark:fill-rose-100 dark:stroke-slate-900" strokeWidth="2" paintOrder="stroke">
            {peak.name?.[lang] || peak.name.bn}
          </text>
        </g>
      ))}
    </g>
  );
}

const PRIORITY_FACT = /(source|length|mouth|confluence|course|state|basin|elevation|extent|উৎস|দৈর্ঘ্য|মোহনা|সঙ্গম|প্রবাহ|পথ|রাজ্য|অববাহিকা|উচ্চতা|বিস্তার)/i;
function factsForFeature(entity, feature) {
  const groups = entity.groups || [];
  const items = groups.flatMap((group) => (group.items || []).map((item) => ({
    ...item,
    groupId: group.id,
    groupTitle: group.title,
  })));
  const names = [feature.name?.bn, feature.name?.en].filter(Boolean).map(searchText);
  const groupIds = new Set(groups.filter((group) => {
    const title = searchText(`${group.title?.bn || ''} ${group.title?.en || ''}`);
    return names.some((name) => title.includes(name));
  }).map((group) => group.id));
  const groupItems = items.filter((item) => groupIds.has(item.groupId));
  const featureItems = (rows) => rows.filter((item) => {
    const text = searchText([
      item.label?.bn, item.label?.en, item.value?.bn, item.value?.en,
    ].filter(Boolean).join(' '));
    return names.some((name) => text.includes(name)) || searchText(item.id).includes(searchText(feature.id));
  });
  const exactGroupItems = featureItems(groupItems);
  const matched = feature.profile?.specific
    ? items
    : exactGroupItems.length
      ? exactGroupItems
      : groupItems.length
        ? groupItems
        : featureItems(items);
  const prioritized = matched.filter((item) => PRIORITY_FACT.test(`${item.label?.bn || ''} ${item.label?.en || ''}`));
  return [...prioritized, ...matched.filter((item) => !prioritized.includes(item))].slice(0, 8);
}

export default function InteractiveIndiaMap({ map, entities, layer, onLayerChange, selectedId, selectedFeature, onSelect, onFeatureSelect, selectedProfile, layerProfile, wildlifeGallery }) {
  const { lang } = useLanguagePreference();
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [hoveredId, setHoveredId] = useState(null);
  const drag = useRef(null);
  const suppressClick = useRef(false);
  const entityById = useMemo(() => new Map(entities.map((entity) => [entity.id, entity])), [entities]);
  const navigable = useMemo(() => map.states.filter((state) => entityById.has(state.id)), [entityById, map.states]);
  const selectedIndex = navigable.findIndex((state) => state.id === selectedId);
  const hovered = entityById.get(hoveredId);
  const selectedEntity = selectedId ? entityById.get(selectedId) : null;
  const profileEntity = selectedProfile.status === 'ready' ? selectedProfile.data?.entity : null;
  const layerProfileEntity = layerProfile.status === 'ready' ? layerProfile.data?.entity : null;
  const mineralVisual = layer === 'minerals' ? mineralVisualFor(layerProfileEntity) : null;
  const mineralColors = useMemo(() => mineralStateColors(mineralVisual), [mineralVisual]);
  const selectedLayerGroups = THEMATIC_LAYERS.has(layer) ? factsForLayer(profileEntity, layer) : [];
  const activeProfile = selectedFeature?.profile || (selectedId ? { section: 'states', id: selectedId } : null);
  const featureFacts = selectedFeature && profileEntity ? factsForFeature(profileEntity, selectedFeature) : [];
  const stateProfileGroups = THEMATIC_LAYERS.has(layer) ? selectedLayerGroups : profileEntity?.groups || [];
  const mapSourceNumbers = useMemo(() => {
    if (!profileEntity?.map) return [];
    const sourceNumbers = new Map((profileEntity.sources || []).map((source, index) => [source.id, index + 1]));
    const sourceByClaim = new Map((profileEntity.claims || []).map((claim) => [claim.id, claim.source]));
    const sourceIds = [...new Set((profileEntity.map.claims || []).map((claimId) => sourceByClaim.get(claimId)).filter(Boolean))];
    return sourceIds
      .map((id) => ({ id, n: sourceNumbers.get(id) }))
      .filter(({ n }) => n != null);
  }, [profileEntity]);

  const navigate = (delta) => {
    if (!navigable.length) return;
    const nextIndex = (Math.max(selectedIndex, 0) + delta + navigable.length) % navigable.length;
    onSelect(navigable[nextIndex].id);
  };
  const setZoomTo = (nextZoom) => {
    const boundedZoom = Math.max(0.8, Math.min(2.2, nextZoom));
    setZoom(boundedZoom);
    const maxX = map.width * Math.max(0, boundedZoom - 1) / 2;
    const maxY = map.height * Math.max(0, boundedZoom - 1) / 2;
    setPan((current) => ({
      x: Math.max(-maxX, Math.min(maxX, current.x)),
      y: Math.max(-maxY, Math.min(maxY, current.y)),
    }));
  };
  const startPan = (event) => {
    if (zoom <= 1 || (event.pointerType === 'mouse' && event.button !== 0)) return;
    const rect = event.currentTarget.getBoundingClientRect();
    drag.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startPan: pan,
      width: rect.width,
      height: rect.height,
      moved: false,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const movePan = (event) => {
    if (!drag.current || drag.current.pointerId !== event.pointerId) return;
    const dx = (event.clientX - drag.current.startX) * map.width / drag.current.width;
    const dy = (event.clientY - drag.current.startY) * map.height / drag.current.height;
    const moved = Math.abs(dx) + Math.abs(dy) > 2;
    drag.current.moved ||= moved;
    const maxX = map.width * Math.max(0, zoom - 1) / 2;
    const maxY = map.height * Math.max(0, zoom - 1) / 2;
    setPan({
      x: Math.max(-maxX, Math.min(maxX, drag.current.startPan.x + dx)),
      y: Math.max(-maxY, Math.min(maxY, drag.current.startPan.y + dy)),
    });
  };
  const endPan = (event) => {
    if (!drag.current || drag.current.pointerId !== event.pointerId) return;
    const moved = drag.current.moved;
    drag.current = null;
    if (moved) {
      suppressClick.current = true;
      window.setTimeout(() => { suppressClick.current = false; }, 0);
    }
  };

  return (
    <section className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 sm:p-5 dark:bg-slate-900 dark:ring-slate-800">
      <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_auto]">
        <StateSearch entities={entities} onSelect={onSelect} />
        <label className="flex min-h-12 items-center gap-2 rounded-xl bg-white px-3 text-sm font-semibold ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-700">
          <Localized value={IN.mapLayer} />
          <select
            value={layer}
            onChange={(event) => {
              const nextLayer = event.target.value;
              onLayerChange(nextLayer);
              if (!THEMATIC_LAYERS.has(nextLayer)) onSelect(null);
              onFeatureSelect(null);
            }}
            className="min-h-10 rounded-lg bg-transparent px-1 font-bold text-indigo-700 outline-none dark:text-indigo-300"
          >
            {Object.entries(layerNames).map(([key, value]) => <option key={key} value={key}>{value[lang] || value.en}</option>)}
          </select>
        </label>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(17rem,0.8fr)]">
        <div>
          <div className="overflow-hidden rounded-2xl bg-sky-50 ring-1 ring-slate-200 dark:bg-slate-950 dark:ring-slate-700">
            <svg
              viewBox={`0 0 ${map.width} ${map.height}`}
              role="group"
              aria-label={IN.interactiveMap[lang] || IN.interactiveMap.en}
              onPointerDown={startPan}
              onPointerMove={movePan}
              onPointerUp={endPan}
              onPointerCancel={endPan}
              className={`block h-auto max-h-[78vh] w-full touch-none ${zoom > 1 ? 'cursor-grab active:cursor-grabbing' : ''}`}
            >
              <rect width={map.width} height={map.height} className="fill-sky-100 dark:fill-slate-950" />
              <path d={map.land} className="fill-stone-100 stroke-stone-300 dark:fill-slate-800 dark:stroke-slate-700" strokeWidth="0.7" />
              {map.neighbours.map((neighbor) => <path key={neighbor.id} d={neighbor.d} className="fill-stone-200 stroke-stone-400 dark:fill-slate-700 dark:stroke-slate-600" strokeWidth="0.7" />)}
              <g transform={`translate(${map.width / 2 + pan.x} ${map.height / 2 + pan.y}) scale(${zoom}) translate(${-map.width / 2} ${-map.height / 2})`}>
                <path d={map.india} className="fill-white dark:fill-slate-800" />
                {map.states.map((state, stateIndex) => {
                  const entity = entityById.get(state.id);
                  const name = state.name?.[lang] || state.name?.bn || state.id;
                  const capital = entity?.capital?.[lang] || entity?.capital?.bn;
                  const isSelected = selectedId === state.id;
                  const isHovered = hoveredId === state.id;
                  return (
                    <path
                      key={state.id}
                      d={state.d}
                      role="button"
                      tabIndex={entity ? 0 : -1}
                      aria-label={`${name}${capital ? ` — ${capital}` : ''}${entity?.kind === 'union_territory' ? ` — ${lang === 'bn' ? 'কেন্দ্রশাসিত অঞ্চল' : 'Union Territory'}` : ''}`}
                      aria-pressed={isSelected}
                      onClick={(event) => {
                        if (suppressClick.current && event.detail > 0) {
                          suppressClick.current = false;
                          return;
                        }
                        if (entity) onSelect(state.id);
                      }}
                      onKeyDown={(event) => {
                        if (entity && (event.key === 'Enter' || event.key === ' ')) {
                          event.preventDefault();
                          onSelect(state.id);
                        }
                      }}
                      onMouseEnter={() => setHoveredId(state.id)}
                      onMouseLeave={() => setHoveredId(null)}
                      onFocus={() => setHoveredId(state.id)}
                      onBlur={() => setHoveredId(null)}
                      fill={isSelected ? '#6366f1' : isHovered ? '#c7d2fe' : mineralColors.get(state.id) || stateColor(stateIndex)}
                      stroke={state.stroke === false ? 'none' : isSelected ? '#312e81' : '#475569'}
                      strokeWidth={isSelected ? 1.8 : 1}
                      strokeLinejoin="round"
                      className={entity ? 'cursor-pointer transition-colors focus:outline-none' : ''}
                    >
                      <title>{`${name}${capital ? ` — ${capital}` : ''}`}</title>
                    </path>
                  );
                })}
                {map.states.map((state) => (
                  <text
                    key={`label-${state.id}`}
                    x={state.label[0]}
                    y={state.label[1]}
                    textAnchor="middle"
                    className={`pointer-events-none ${selectedId === state.id ? 'fill-white stroke-indigo-900' : 'fill-slate-900 stroke-white dark:fill-slate-900 dark:stroke-white'} text-[12px] font-extrabold`}
                    strokeWidth="2"
                    paintOrder="stroke"
                  >
                    {state.name?.[lang] || state.name?.bn || state.id}
                  </text>
                ))}
                {['physical', 'rivers', 'mountains'].includes(layer) && <MapOverlays map={map} layer={layer} lang={lang} selectedFeature={selectedFeature} onFeatureSelect={onFeatureSelect} />}
                <path d={map.india} fill="none" className="pointer-events-none stroke-slate-700 dark:stroke-slate-300" strokeWidth="1.5" />
              </g>
            </svg>
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <p aria-live="polite" className="min-h-5 text-sm font-semibold text-slate-600 dark:text-slate-300">
              {hovered ? <><Localized value={hovered.name} />{hovered.capital && <> · <Localized value={IN.mapCapital} />: <Localized value={hovered.capital} /></>}</> : <Localized value={layerNames[layer]} />}
            </p>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => setZoomTo(Number((zoom - 0.2).toFixed(1)))} disabled={zoom <= 0.8} aria-label={IN.mapZoomOut[lang]} className="min-h-10 rounded-lg bg-white px-3 font-bold ring-1 ring-slate-200 disabled:opacity-40 dark:bg-slate-900 dark:ring-slate-700">−</button>
              <button type="button" onClick={() => setZoomTo(Number((zoom + 0.2).toFixed(1)))} disabled={zoom >= 2.2} aria-label={IN.mapZoomIn[lang]} className="min-h-10 rounded-lg bg-white px-3 font-bold ring-1 ring-slate-200 disabled:opacity-40 dark:bg-slate-900 dark:ring-slate-700">+</button>
              <button type="button" onClick={() => { setZoomTo(1); setPan({ x: 0, y: 0 }); }} className="min-h-10 rounded-lg bg-white px-3 text-sm font-bold text-indigo-700 ring-1 ring-indigo-200 dark:bg-slate-900 dark:text-indigo-300 dark:ring-indigo-500/40">
                <Localized value={IN.mapReset} />
              </button>
            </div>
          </div>
          {!selectedFeature && (
            <div className="mt-2 flex justify-between gap-3">
              <button type="button" onClick={() => navigate(-1)} className="min-h-10 rounded-lg px-2 text-sm font-bold text-indigo-700 hover:bg-indigo-50 dark:text-indigo-300 dark:hover:bg-slate-800">
                ← <Localized value={IN.mapPrevious} />
              </button>
              <button type="button" onClick={() => navigate(1)} className="min-h-10 rounded-lg px-2 text-sm font-bold text-indigo-700 hover:bg-indigo-50 dark:text-indigo-300 dark:hover:bg-slate-800">
                <Localized value={IN.mapNext} /> →
              </button>
            </div>
          )}
          <Localized value={IN.mapSourceNote} as="p" className="mt-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400" />
          {THEMATIC_LAYERS.has(layer) && (
            <Localized
              value={layer === 'minerals' ? mineralVisual?.caption || IN.mapMineralCoverageNote : IN.mapThematicCoverageNote}
              as="p"
              className="mt-1 text-xs leading-relaxed text-amber-800 dark:text-amber-200"
            />
          )}
          {layer === 'minerals' && mineralVisual?.data?.highlight?.length > 0 && (
            <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs font-semibold text-slate-700 dark:text-slate-200">
              {mineralVisual.data.highlight.map((belt) => (
                <li key={belt.label?.en || belt.label?.bn} className="flex items-center gap-1.5">
                  <span aria-hidden="true" className="size-3 rounded-sm ring-1 ring-slate-500/30" style={{ backgroundColor: MINERAL_TONES[belt.tone] || MINERAL_TONES.rose }} />
                  <Localized value={belt.label} />
                </li>
              ))}
            </ul>
          )}
          <Localized value={IN.mapBoundaryNote} as="p" className="mt-1 text-xs leading-relaxed text-amber-800 dark:text-amber-200" />
        </div>

        <div aria-live="polite" className="min-h-56 rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-200 dark:bg-slate-950 dark:ring-slate-800">
          {layer === 'minerals' && <MineralLayerPanel profile={layerProfile} map={map} />}
          {selectedId || selectedFeature ? (
            <div className="flex h-full flex-col">
              <div className="mb-3 flex items-start justify-between gap-3">
                <div>
                  <Localized value={selectedFeature ? IN.mapFeatureFacts : IN.mapFacts} as="p" className="text-xs font-bold uppercase tracking-wide text-indigo-700 dark:text-indigo-300" />
                  <Localized value={selectedFeature?.name || selectedEntity?.name} as="h2" className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white" />
                </div>
                <Localized
                  value={selectedFeature
                    ? (KIND[selectedFeature.kind] || KIND[selectedFeature.type] || KIND.topic)
                    : selectedEntity?.kind === 'union_territory'
                      ? { bn: 'কেন্দ্রশাসিত অঞ্চল', en: 'Union Territory' }
                      : { bn: 'রাজ্য', en: 'State' }}
                  className="shrink-0 rounded-full bg-violet-100 px-2.5 py-1 text-xs font-bold text-violet-800 dark:bg-violet-500/20 dark:text-violet-200"
                />
              </div>
              {!selectedFeature && selectedEntity?.capital && (
                <p className="rounded-xl bg-white px-3 py-2 text-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
                  <span className="font-bold text-slate-600 dark:text-slate-300"><Localized value={IN.mapCapital} />:</span>{' '}
                  <Localized value={selectedEntity.capital} className="font-extrabold text-slate-900 dark:text-white" />
                </p>
              )}
              {!selectedFeature && selectedEntity?.summary && <Localized value={selectedEntity.summary} as="p" className="mt-3 text-sm leading-relaxed text-slate-700 dark:text-slate-200" />}
              {selectedFeature?.profile?.specific && profileEntity?.summary && <Localized value={profileEntity.summary} as="p" className="mt-3 text-sm leading-relaxed text-slate-700 dark:text-slate-200" />}
              {activeProfile && selectedProfile.status === 'loading' && <p className="mt-4 text-sm text-slate-500 dark:text-slate-400" role="status">তথ্য লোড হচ্ছে…</p>}
              {activeProfile && selectedProfile.status === 'error' && <LoadError error={selectedProfile.error} onRetry={selectedProfile.retry} />}
              {selectedFeature && !selectedFeature.profile && <Localized value={IN.mapNoProfile} as="p" className="mt-3 text-sm text-slate-600 dark:text-slate-300" />}
              {selectedFeature && selectedFeature.profile && selectedProfile.status === 'ready' && !profileEntity && <Localized value={IN.mapNoProfile} as="p" className="mt-3 text-sm text-slate-600 dark:text-slate-300" />}
              {selectedFeature && selectedProfile.status === 'ready' && profileEntity && (
                <div className="mt-4 rounded-xl bg-white p-3 ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
                  <Localized value={IN.mapFeatureDetails} as="h3" className="mb-2 text-sm font-extrabold text-slate-900 dark:text-white" />
                  {selectedFeature.profile?.mapSpecific && profileEntity.map && (
                    <HubVisual visual={profileEntity.map} sourceNumbers={mapSourceNumbers} map={map} />
                  )}
                  {featureFacts.length ? (
                    <dl className="space-y-2">
                      {featureFacts.map((item) => (
                        <div key={`${item.groupId}:${item.id}`} className="border-t border-slate-100 pt-2 first:border-0 first:pt-0 dark:border-slate-800">
                          <dt className="text-xs font-bold text-slate-500 dark:text-slate-400"><Localized value={item.label} /></dt>
                          <dd className="mt-0.5 text-sm leading-relaxed text-slate-800 dark:text-slate-200"><Localized value={item.value} /></dd>
                        </div>
                      ))}
                    </dl>
                  ) : (
                    <Localized value={IN.mapFeatureFactsMissing} as="p" className="text-sm leading-relaxed text-slate-600 dark:text-slate-300" />
                  )}
                </div>
              )}
              {selectedProfile.status === 'ready' && profileEntity && (
                <>
                  {!selectedFeature && THEMATIC_LAYERS.has(layer) && !selectedLayerGroups.length && (
                    <Localized value={layer === 'minerals' ? IN.mapMineralFactsMissing : IN.mapThematicFactsMissing} as="p" className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300" />
                  )}
                  {!selectedFeature && stateProfileGroups.map((group) => (
                    <details key={group.id} className="mt-3 rounded-xl bg-white ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
                      <summary className="cursor-pointer px-3 py-2 text-sm font-bold text-slate-800 dark:text-slate-100"><Localized value={group.title} /></summary>
                      <dl className="space-y-2 px-3 pb-3">
                        {group.items.map((item) => (
                          <div key={item.id} className="grid gap-0.5 border-t border-slate-100 pt-2 dark:border-slate-800">
                            <dt className="text-xs font-bold text-slate-500 dark:text-slate-400"><Localized value={item.label} /></dt>
                            <dd className="text-sm leading-relaxed text-slate-800 dark:text-slate-200"><Localized value={item.value} /></dd>
                          </div>
                        ))}
                      </dl>
                    </details>
                  ))}
                  {((!THEMATIC_LAYERS.has(layer) && !selectedFeature) || selectedFeature?.profile?.specific) && (profileEntity.images || []).length > 0 && (
                    <div className="mt-4 grid gap-3">
                      {profileEntity.images.map((image) => <HubPhoto key={image.src} image={image} />)}
                    </div>
                  )}
                  <div className="mt-auto pt-4">
                    <SourceList sources={profileEntity.sources || []} claims={profileEntity.claims || []} />
                    <Link to={indiaPaths.entity(activeProfile.section, activeProfile.id)} className="mt-4 flex min-h-11 items-center justify-center rounded-xl bg-indigo-600 px-4 text-center text-sm font-bold text-white hover:bg-indigo-500">
                      <Localized value={IN.mapExploreProfile} /> →
                    </Link>
                  </div>
                </>
              )}
            </div>
          ) : layer !== 'minerals' ? (
            <div className="grid min-h-48 place-items-center text-center">
              <Localized value={THEMATIC_LAYERS.has(layer) ? IN.mapThematicSelectPrompt : IN.mapSelectPrompt} as="p" className="max-w-xs text-sm font-semibold text-slate-600 dark:text-slate-300" />
            </div>
          ) : null}
        </div>
      </div>
      {layer === 'parks' && <WildlifeImageGallery resource={wildlifeGallery} />}
    </section>
  );
}
