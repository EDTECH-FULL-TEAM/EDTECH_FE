import { Localized } from '../../topic-hub/Localized';
import { SourceRefs } from '../FactRow';
import BarsVisual from './BarsVisual';
import ClockVisual from './ClockVisual';
import CompareVisual from './CompareVisual';
import CompassVisual from './CompassVisual';
import ExtentVisual from './ExtentVisual';
import IndiaMapVisual from './IndiaMapVisual';
import TimelineVisual from './TimelineVisual';
import ZonesVisual from './ZonesVisual';

/** Visual types the backend validator knows (src/services/india.validate.js VISUALS). */
const DRAWINGS = { zones: ZonesVisual, extent: ExtentVisual, clocks: ClockVisual, compass: CompassVisual, bars: BarsVisual, india_map: IndiaMapVisual, compare: CompareVisual, timeline: TimelineVisual };

/**
 * A group's picture: an SVG drawn from the group's sourced data, its alt text for screen readers, a caption and
 * the numbered source links. An unknown type draws nothing, so an older app never breaks on new content.
 */
export default function HubVisual({ visual, sourceNumbers = [], map = null }) {
  const Drawing = DRAWINGS[visual?.type];
  if (!Drawing) return null;
  return (
    <figure className="rounded-2xl bg-gradient-to-br from-slate-50 via-white to-indigo-50/60 p-3 ring-1 ring-slate-200 sm:p-4 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800 dark:ring-slate-800">
      <Drawing data={visual.data} map={map} />
      {visual.alt && <Localized value={visual.alt} as="p" className="sr-only" />}
      {(visual.caption || sourceNumbers.length > 0) && (
        <figcaption className="mt-2 text-center text-xs font-medium text-slate-500 dark:text-slate-400">
          {visual.caption && <Localized value={visual.caption} />}
          <SourceRefs sourceNumbers={sourceNumbers} />
        </figcaption>
      )}
    </figure>
  );
}
