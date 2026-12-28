import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDataSource } from '../../app/DataSourceContext';
import PageShell from '../../components/navigation/PageShell';
import { Localized } from '../../components/topic-hub/Localized';
import { CardGridSkeleton, LoadError } from '../funnel/FunnelLayout';
import useEnglishProgress from '../../hooks/useEnglishProgress';
import { EN, englishPaths } from '../../lib/englishCopy';
import { btnPrimary, btnSecondary, card, chip } from './shared';

const STATUSES = ['open', 'resolved', 'all'];
const NOTE_MAX = 500;

/**
 * Mistake notebook (/english/mistakes, signed in): wrong answers from lesson quizzes and revision tests, newest first,
 * with the right answer, the rule and the lesson to re-read. Filter by open / fixed and by topic; "practise these"
 * starts a revision quiz on the chosen topics. A later right answer in a quiz fixes an entry by itself.
 */
export default function EnglishMistakesPage() {
  const source = useDataSource();
  const { signedIn, ready } = useEnglishProgress();
  const [status, setStatus] = useState('open');
  const [concept, setConcept] = useState(null);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    if (!ready || !signedIn) return undefined;
    let live = true;
    setError(null);
    source
      .getEnglishMistakes({ status, ...(concept && { concept }) })
      .then((d) => live && setData(d))
      .catch((e) => live && setError(e));
    return () => {
      live = false;
    };
  }, [source, ready, signedIn, status, concept, reload]);

  const refresh = () => setReload((n) => n + 1);
  const topics = data?.concepts || [];
  const practise = concept ? [concept] : topics.map((k) => k.id).slice(0, 20);
  const empty = { open: EN.mistakes.emptyOpen, resolved: EN.mistakes.emptyResolved, all: EN.mistakes.emptyAll }[status];
  const label = (s) => (s === 'open' ? EN.mistakes.open(data?.counts.open ?? 0) : s === 'resolved' ? EN.mistakes.resolved(data?.counts.resolved ?? 0) : EN.mistakes.all);

  return (
    <PageShell className="max-w-3xl pb-24 pt-4 sm:pt-8">
      <nav aria-label="Breadcrumb" className="text-sm">
        <Link to={englishPaths.home()} className="font-semibold text-indigo-700 hover:underline dark:text-indigo-300">
          ← <Localized value={EN.nav} />
        </Link>
      </nav>
      <header className="mt-3">
        <Localized value={EN.mistakes.title} as="h1" className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white" />
        <Localized value={EN.mistakes.sub} as="p" className="mt-1 text-slate-600 dark:text-slate-300" />
      </header>

      {ready && !signedIn && (
        <div className={`${card} mt-6`}>
          <Localized value={EN.mistakes.signIn} as="p" className="text-slate-800 dark:text-slate-100" />
          <Link to={`/login?next=${encodeURIComponent(englishPaths.mistakes())}`} className={`${btnPrimary} mt-4`}><Localized value={EN.quiz.logIn} /></Link>
        </div>
      )}
      {error && <div className="mt-6"><LoadError error={error} onRetry={refresh} /></div>}
      {signedIn && !error && !data && <div className="mt-6" aria-busy="true"><CardGridSkeleton count={2} height="h-40" /></div>}

      {signedIn && data && (
        <>
          <div role="group" aria-label={EN.mistakes.filter.en} className="mt-6 flex flex-wrap gap-2">
            {STATUSES.map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={status === s}
                onClick={() => setStatus(s)}
                className={`${chip} min-h-9 px-3 text-sm ring-1 ${status === s ? 'bg-indigo-600 text-white ring-indigo-600' : 'bg-white text-slate-700 ring-slate-300 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-200 dark:ring-slate-700'}`}
              >
                <Localized value={label(s)} />
              </button>
            ))}
          </div>

          {topics.length > 0 && (
            <section className={`${card} mt-4`} aria-labelledby="topics-h">
              <h2 id="topics-h" className="text-lg font-bold text-slate-900 dark:text-white"><Localized value={EN.mistakes.byConcept} /></h2>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" aria-pressed={!concept} onClick={() => setConcept(null)} className={topicChip(!concept)}>
                  <Localized value={EN.mistakes.allTopics} />
                </button>
                {topics.map((k) => (
                  <button key={k.id} type="button" aria-pressed={concept === k.id} onClick={() => setConcept(concept === k.id ? null : k.id)} className={topicChip(concept === k.id)}>
                    <Localized value={k.title || { en: k.id, bn: k.id }} /> · <Localized value={EN.mistakes.mistakesOn(k.open)} />
                  </button>
                ))}
              </div>
              <Link to={englishPaths.revision({ concepts: practise, mode: 'practice' })} className={`${btnPrimary} mt-4`}>
                <Localized value={EN.mistakes.practiseThese} /> →
              </Link>
            </section>
          )}

          {data.items.length === 0 ? (
            <div className={`${card} mt-4`}>
              <Localized value={empty} as="p" className="text-slate-700 dark:text-slate-200" />
              <Link to={englishPaths.book()} className={`${btnSecondary} mt-4`}><Localized value={EN.openBook} /></Link>
            </div>
          ) : (
            <ul className="mt-4 space-y-3">
              {data.items.map((m) => <MistakeCard key={m.id} mistake={m} source={source} onChanged={refresh} />)}
            </ul>
          )}
        </>
      )}
    </PageShell>
  );
}

const topicChip = (on) =>
  `${chip} min-h-9 px-3 text-sm ring-1 ${on ? 'bg-indigo-100 text-indigo-900 ring-indigo-300 dark:bg-indigo-500/20 dark:text-indigo-100 dark:ring-indigo-500/40' : 'bg-white text-slate-700 ring-slate-300 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-200 dark:ring-slate-700'}`;

function MistakeCard({ mistake: m, source, onChanged }) {
  const [note, setNote] = useState(m.note || '');
  const [kept, setKept] = useState(m.note || '');
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState(null);
  const fixed = Boolean(m.resolvedAt);

  async function update(body, after) {
    setBusy(true);
    setError(null);
    try {
      await source.updateEnglishMistake(m.id, body);
      after?.();
    } catch (e) {
      setError(e);
    } finally {
      setBusy(false);
    }
  }

  return (
    <li className={`${card} ${fixed ? 'opacity-80' : ''}`}>
      <div className="flex flex-wrap items-center gap-2">
        <Localized value={m.concept?.title || { en: m.concept?.id, bn: m.concept?.id }} className={`${chip} bg-indigo-50 text-indigo-800 dark:bg-indigo-500/15 dark:text-indigo-200`} />
        {m.count > 1 && <Localized value={EN.mistakes.times(m.count)} className={`${chip} bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-200`} />}
        {fixed && <Localized value={EN.mistakes.fixedOn} className={`${chip} bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200`} />}
      </div>
      {m.prompt?.bn && <p lang="bn" className="mt-3 font-semibold text-slate-900 dark:text-white">{m.prompt.bn.replaceAll('**', '')}</p>}
      {m.prompt?.en && <p lang="en" className="mt-1 text-slate-900 dark:text-white">{m.prompt.en}</p>}
      <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-[auto,1fr] sm:gap-x-4">
        <dt className="font-semibold text-slate-500 dark:text-slate-400"><Localized value={EN.quiz.yourAnswer} /></dt>
        <dd lang="en" className="text-rose-700 line-through decoration-rose-400 dark:text-rose-300">{m.wrong || '—'}</dd>
        <dt className="font-semibold text-slate-500 dark:text-slate-400"><Localized value={EN.quiz.rightAnswer} /></dt>
        <dd lang="en" className="font-semibold text-emerald-700 dark:text-emerald-300">{m.right}</dd>
        {m.explain && (
          <>
            <dt className="font-semibold text-slate-500 dark:text-slate-400"><Localized value={EN.mistakes.rule} /></dt>
            <dd lang="bn" className="text-slate-800 dark:text-slate-100">{m.explain}</dd>
          </>
        )}
      </dl>

      <label className="mt-4 block text-sm font-semibold text-slate-700 dark:text-slate-200">
        <Localized value={EN.mistakes.note} />
        <textarea
          value={note}
          maxLength={NOTE_MAX}
          rows={2}
          placeholder={EN.mistakes.notePlaceholder.bn}
          onChange={(e) => {
            setNote(e.target.value);
            setSaved(false);
          }}
          className="mt-1 block w-full rounded-xl border-0 bg-slate-50 p-3 text-sm font-normal text-slate-900 ring-1 ring-slate-300 focus:ring-2 focus:ring-indigo-500 dark:bg-slate-800 dark:text-white dark:ring-slate-700"
        />
      </label>
      {error && <p role="alert" className="mt-2 text-sm text-rose-700 dark:text-rose-300">{error.message}</p>}

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button type="button" className={btnSecondary} disabled={busy || note.trim() === kept} onClick={() => update({ note }, () => {
          setKept(note.trim());
          setSaved(true);
        })}>
          <Localized value={saved ? EN.mistakes.saved : EN.mistakes.saveNote} />
        </button>
        <button type="button" className={btnSecondary} disabled={busy} onClick={() => update({ resolved: !fixed }, onChanged)}>
          <Localized value={fixed ? EN.mistakes.reopen : EN.mistakes.markFixed} />
        </button>
        {m.lesson && (
          <Link to={englishPaths.part(m.lesson.partId)} className="text-sm font-bold text-indigo-700 hover:underline dark:text-indigo-300">
            <Localized value={EN.quiz.readAgain} /> →
          </Link>
        )}
      </div>
    </li>
  );
}
