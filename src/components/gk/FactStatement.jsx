import { useMemo } from 'react';
import { useLanguagePreference } from '../../hooks/useLanguagePreference';
import { MathMarkdown } from '../topic-hub/Localized';
import { StructuredText } from '../topic-hub/StructuredText';
import { factPoints } from '../../lib/factPoints';

/**
 * A fact's statement, laid out for scanning: a run of dated clauses becomes a small timeline, other runs of
 * clauses a bullet list; anything else is shown as StructuredText (tables for "A – B" rows, or a sentence).
 */
export default function FactStatement({ value, className = '' }) {
  const { lang } = useLanguagePreference();
  const text = value?.[lang] || value?.en || value?.bn || '';
  const textLang = value?.[lang] ? lang : value?.en ? 'en' : 'bn';
  const points = useMemo(() => factPoints(text), [text]);
  if (!points) return <StructuredText value={value} className={className} />;
  const timeline = points.every((p) => p.year);
  if (timeline) {
    return (
      <ol lang={textLang} className={`relative mt-2 space-y-2 border-l-2 border-indigo-200 pl-4 dark:border-indigo-500/40 ${className}`}>
        {points.map((p, i) => (
          <li key={i} className="relative">
            <span aria-hidden="true" className="absolute -left-[1.4rem] top-1.5 size-2.5 rounded-full bg-indigo-500 ring-4 ring-white dark:ring-slate-900" />
            <span className="mr-2 inline-block rounded-md bg-indigo-600 px-1.5 py-0.5 text-xs font-bold tabular-nums text-white">{p.year}</span>
            <MathMarkdown source={p.text} inline />
          </li>
        ))}
      </ol>
    );
  }
  return (
    <ul lang={textLang} className={`mt-2 space-y-1.5 ${className}`}>
      {points.map((p, i) => (
        <li key={i} className="flex gap-2">
          <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-indigo-500" />
          <span><MathMarkdown source={p.text} inline /></span>
        </li>
      ))}
    </ul>
  );
}
