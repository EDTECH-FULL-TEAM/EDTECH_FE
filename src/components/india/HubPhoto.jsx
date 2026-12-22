import { useState } from 'react';
import { Localized } from '../topic-hub/Localized';
import { IN } from '../../lib/indiaCopy';

/**
 * A page photo from Wikimedia Commons with its caption, credit and licence; opens the Commons page (full size,
 * licence) in a new tab. If the picture cannot load (offline), the figure is left out instead of a broken image.
 */
export default function HubPhoto({ image }) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return (
    <figure className="overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
      <a href={image.page} target="_blank" rel="noopener noreferrer" className="block bg-slate-100 dark:bg-slate-800" title={IN.photoOpen.en}>
        <img src={image.src} alt={image.alt?.bn || ''} lang="bn" loading="lazy" decoding="async" onError={() => setFailed(true)} className="aspect-[4/3] w-full object-cover" />
      </a>
      <figcaption className="space-y-1 px-3 py-2">
        <Localized value={image.caption} as="p" className="text-sm leading-snug text-slate-800 dark:text-slate-100" />
        <p className="text-[11px] text-slate-500 dark:text-slate-400">
          <Localized value={IN.photoCredit} />: {image.credit} · {image.license} ·{' '}
          <a href={image.page} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">Wikimedia Commons</a>
        </p>
      </figcaption>
    </figure>
  );
}
