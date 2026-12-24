import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Localized } from '../topic-hub/Localized';
import { useDataSource } from '../../app/DataSourceContext';
import { useLanguagePreference } from '../../hooks/useLanguagePreference';
import { IN, indiaPaths } from '../../lib/indiaCopy';

/**
 * Search across the whole hub (GET /india/search): every word must appear on the page; each result shows the fact
 * that matched, so "Farakka" answers itself before the page is opened.
 */
export default function HubSearch() {
  const source = useDataSource();
  const { lang } = useLanguagePreference();
  const [query, setQuery] = useState('');
  const [found, setFound] = useState(null);
  const q = query.trim();

  useEffect(() => {
    if (q.length < 2 || !source.searchIndia) {
      setFound(null);
      return undefined;
    }
    let live = true;
    const timer = setTimeout(() => {
      source.searchIndia(q).then((data) => live && setFound(data), () => live && setFound({ query: q, results: [] }));
    }, 250);
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [q, source]);

  return (
    <section aria-labelledby="india-search" className="mt-6">
      <h2 id="india-search" className="sr-only"><Localized value={IN.hubSearch} /></h2>
      <label className="flex items-center gap-2 rounded-2xl bg-white px-4 shadow-sm ring-1 ring-slate-200 focus-within:ring-2 focus-within:ring-indigo-500 dark:bg-slate-900 dark:ring-slate-700">
        <span aria-hidden="true">🔍</span>
        <span className="sr-only">{IN.hubSearch[lang] ?? IN.hubSearch.en}</span>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={IN.hubSearchPlaceholder[lang] ?? IN.hubSearchPlaceholder.en}
          className="min-h-12 w-full bg-transparent text-base outline-none"
        />
      </label>
      {found && found.query === q && (
        <div className="mt-3 rounded-2xl bg-white p-3 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
          {found.results.length === 0 ? (
            <Localized value={IN.hubSearchNone} as="p" className="p-2 text-sm text-slate-600 dark:text-slate-300" />
          ) : (
            <>
              <Localized value={IN.hubSearchCount(found.results.length)} as="p" role="status" className="px-2 pb-2 text-xs font-semibold text-slate-500 dark:text-slate-400" />
              <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {found.results.map((r) => (
                  <li key={`${r.section}/${r.id}`}>
                    <Link to={indiaPaths.entity(r.section, r.id)} className="flex gap-3 rounded-xl p-2 hover:bg-indigo-50 dark:hover:bg-indigo-500/10">
                      {r.image ? (
                        <img src={r.image.src} alt="" loading="lazy" className="h-12 w-12 shrink-0 rounded-lg object-cover" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
                      ) : (
                        <span aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-2xl dark:bg-slate-800">{r.emoji}</span>
                      )}
                      <span className="min-w-0">
                        <span className="block font-bold text-slate-900 dark:text-white"><Localized value={r.name} /></span>
                        <span className="block text-xs text-slate-500 dark:text-slate-400"><span aria-hidden="true">{r.emoji} </span><Localized value={r.sectionTitle} /></span>
                        {r.fact && (
                          <span className="mt-1 block text-sm text-slate-700 dark:text-slate-300">
                            <Localized value={r.fact.label} className="font-semibold" />: <Localized value={r.fact.value} markdown inline highlight={[]} />
                          </span>
                        )}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}
    </section>
  );
}
