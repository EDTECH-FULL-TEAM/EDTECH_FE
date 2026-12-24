import { useEffect, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import PageShell from '../../components/navigation/PageShell';
import InteractiveIndiaMap from '../../components/india/InteractiveIndiaMap';
import MapQuiz from '../../components/india/MapQuiz';
import { Localized } from '../../components/topic-hub/Localized';
import { CardGridSkeleton, LoadError } from '../funnel/FunnelLayout';
import { useDataSource } from '../../app/DataSourceContext';
import { useResource } from '../../hooks/useResource';
import { IN } from '../../lib/indiaCopy';
import { Breadcrumb } from './shared';

export default function IndiaMapPage() {
  const source = useDataSource();
  const [selection, setSelection] = useState(null);
  const [params] = useSearchParams();
  const { hash } = useLocation();
  // ?layer=rivers opens the map on that layer (links from the hub home); #india-map-quiz scrolls to the quiz.
  const [layer, setLayer] = useState(() => (['political', 'physical', 'rivers', 'mountains', 'minerals', 'parks', 'economic', 'historical'].includes(params.get('layer')) ? params.get('layer') : 'political'));
  const selectedId = selection?.type === 'state' ? selection.id : null;
  const selectedFeature = selection?.selectionType === 'feature' ? selection : null;
  const profileTarget = selectedFeature?.profile || (selectedId ? { section: 'states', id: selectedId } : null);
  const layerProfileTarget = layer === 'minerals' ? { section: 'minerals', id: 'mineral_belts' } : null;
  const wildlifeGallery = useResource(
    layer === 'parks' ? 'india:section:wildlife' : null,
    () => source.getIndiaSection('wildlife'),
  );
  const mapData = useResource('india:interactive-map', async () => {
    const [map, section] = await Promise.all([
      source.getIndiaMap(),
      source.getIndiaSection('states'),
    ]);
    if (!map || !section?.entities) throw new Error('India map or state data is unavailable');
    return { map, entities: section.entities };
  });
  const profile = useResource(
    profileTarget ? `india:entity:${profileTarget.section}:${profileTarget.id}` : null,
    () => source.getIndiaEntity(profileTarget.section, profileTarget.id),
  );
  const layerProfile = useResource(
    layerProfileTarget ? `india:entity:${layerProfileTarget.section}:${layerProfileTarget.id}` : null,
    () => source.getIndiaEntity(layerProfileTarget.section, layerProfileTarget.id),
  );

  useEffect(() => {
    if (hash === '#india-map-quiz' && mapData.status === 'ready') document.getElementById('india-map-quiz')?.scrollIntoView?.({ block: 'start' });
  }, [hash, mapData.status]);

  return (
    <PageShell className="max-w-7xl pb-16 pt-6 sm:pt-8">
      <Breadcrumb current={IN.interactiveMap} />
      <header className="mt-4">
        <Localized value={IN.interactiveMap} as="h1" className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white" />
        <Localized value={IN.mapSubtitle} as="p" className="mt-2 max-w-3xl text-slate-600 dark:text-slate-300" />
      </header>
      {mapData.status === 'loading' && <div className="mt-6"><CardGridSkeleton count={1} height="h-[32rem]" /></div>}
      {mapData.status === 'error' && <div className="mt-6"><LoadError error={mapData.error} onRetry={mapData.retry} /></div>}
      {mapData.status === 'ready' && (
        <div className="mt-6">
          <InteractiveIndiaMap
            map={mapData.data.map}
            entities={mapData.data.entities}
            layer={layer}
            onLayerChange={setLayer}
            selectedId={selectedId}
            selectedFeature={selectedFeature}
            onSelect={(id) => setSelection(id ? { type: 'state', id } : null)}
            onFeatureSelect={(feature) => setSelection((current) => (
              feature ? { ...feature, selectionType: 'feature' }
                : current?.selectionType === 'feature' ? null : current
            ))}
            selectedProfile={profile}
            layerProfile={layerProfile}
            wildlifeGallery={wildlifeGallery}
          />
          <MapQuiz map={mapData.data.map} entities={mapData.data.entities} />
        </div>
      )}
    </PageShell>
  );
}
