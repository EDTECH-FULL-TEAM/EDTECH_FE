import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useOptionalAuth } from '../../app/AuthContext';
import { useDataSource } from '../../app/DataSourceContext';
import PageShell from '../../components/navigation/PageShell';
import { Localized } from '../../components/topic-hub/Localized';
import { CardGridSkeleton, LoadError } from '../funnel/FunnelLayout';
import { EN, englishPaths } from '../../lib/englishCopy';
import { localDrafts } from '../../lib/englishWriting';
import { btnPrimary, card, chip, levelTone } from './shared';

const P = EN.path;
const green = 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200';
const amber = 'bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-100';

/**
 * The writing path (/english/write/path), open to everyone: seven stages from small sentences to an independent
 * report and a précis, full practice papers, and whole-passage translation. Nothing is locked; one task is suggested: an unfinished draft first, else the first
 * task not yet handed in.
 */
export default function EnglishWritingPathPage() {
  const source = useDataSource();
  const auth = useOptionalAuth();
  const userId = auth?.user?.id || null;
  const authReady = !auth || auth.status === 'ready';
  const [res, setRes] = useState({ data: null, error: null });
  const [round, setRound] = useState(0);

  useEffect(() => {
    if (!authReady) return undefined;
    let live = true;
    source.getEnglishWritingTasks().then((data) => live && setRes({ data, error: null })).catch((error) => live && setRes({ data: null, error }));
    return () => { live = false; };
  }, [source, authReady, userId, round]);

  const drafts = localDrafts(userId);
  const hasDraft = (x) => Boolean(x.state?.draft || drafts[x.id]);
  const tasks = res.data?.stages.flatMap((s) => s.tasks) || [];
  const drafted = tasks.find(hasDraft);
  const next = drafted || tasks.find((x) => !x.state?.attempts);

  return (
    <PageShell className="max-w-4xl pb-24 pt-4 sm:pt-8">
      <nav aria-label="Breadcrumb" className="text-sm">
        <Link to={englishPaths.home()} className="font-semibold text-indigo-700 hover:underline dark:text-indigo-300">← <Localized value={EN.nav} /></Link>
      </nav>
      <header className="mt-3">
        <Localized value={P.title} as="h1" className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white" />
        <Localized value={P.sub} as="p" className="mt-1 text-slate-600 dark:text-slate-300" />
        {authReady && !userId && <Localized value={P.guest} as="p" className="mt-2 text-sm text-slate-500 dark:text-slate-400" />}
      </header>

      {res.error && <div className="mt-6"><LoadError error={res.error} onRetry={() => { setRes({ data: null, error: null }); setRound((r) => r + 1); }} /></div>}
      {!res.data && !res.error && <div className="mt-6"><CardGridSkeleton count={4} /></div>}

      {next && (
        <section className={`${card} mt-6 border-l-4 border-indigo-500 sm:flex sm:items-center sm:justify-between sm:gap-4`} aria-labelledby="path-next">
          <div>
            <Localized value={drafted ? P.continueDraft : P.next} as="h2" id="path-next" className="text-sm font-bold text-indigo-700 dark:text-indigo-300" />
            <Localized value={next.title} as="p" className="mt-1 text-lg font-bold text-slate-900 dark:text-white" />
            <TaskFacts task={next} />
          </div>
          <Link to={englishPaths.writingTask(next.id)} className={`${btnPrimary} mt-3 shrink-0 sm:mt-0`}><Localized value={drafted ? P.continueDraft : P.start} /> →</Link>
        </section>
      )}

      {res.data?.stages.map((s) => (
        <section key={s.stage} className="mt-8" aria-labelledby={`stage-${s.stage}`}>
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400"><Localized value={P.stage(s.stage)} /> · <Localized value={P.beside(s.beside)} className="font-semibold" /></p>
          <Localized value={s.title} as="h2" id={`stage-${s.stage}`} className="text-xl font-bold text-slate-900 dark:text-white" />
          <p lang="bn" className="text-sm text-slate-600 dark:text-slate-300">{s.sub_bn}</p>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2">
            {s.tasks.map((x) => <li key={x.id}><TaskCard task={x} draft={hasDraft(x)} /></li>)}
          </ul>
        </section>
      ))}

      {res.data?.papers?.length > 0 && (
        <section className="mt-10" aria-labelledby="path-papers">
          <Localized value={P.papers} as="h2" id="path-papers" className="text-xl font-bold text-slate-900 dark:text-white" />
          <Localized value={P.papersSub} as="p" className="text-sm text-slate-600 dark:text-slate-300" />
          <ul className="mt-3 grid gap-3 sm:grid-cols-2">
            {res.data.papers.map((x) => {
              const open = x.state.draft || Object.keys(drafts).some((k) => k.startsWith(`${x.id}-`));
              return (
                <li key={x.id}>
                  <Link to={englishPaths.writingPaper(x.id)} className={`${card} flex h-full flex-col p-4 transition hover:ring-indigo-300 sm:p-4`}>
                    <span className="flex flex-wrap items-center gap-2">
                      <Localized value={x.title} className="font-bold text-slate-900 dark:text-white" />
                      {open && <Localized value={P.draft} className={`${chip} ${amber}`} />}
                      {!open && x.state.done > 0 && <Localized value={P.paperDone(x.state.done, x.sections)} className={`${chip} ${green}`} />}
                    </span>
                    <Localized value={P.paperFacts(x)} className="mt-1 block text-xs text-slate-500 dark:text-slate-400" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {res.data && (
        <section className="mt-10" aria-labelledby="path-passages">
          <Localized value={P.passages} as="h2" id="path-passages" className="text-xl font-bold text-slate-900 dark:text-white" />
          <Localized value={P.passagesSub} as="p" className="text-sm text-slate-600 dark:text-slate-300" />
          <ul className="mt-3 grid gap-3 sm:grid-cols-2">
            {[...res.data.passages].sort((a, b) => ORDER[a.level] - ORDER[b.level]).map((x) => <li key={x.id}><TaskCard task={x} draft={hasDraft(x)} passage /></li>)}
          </ul>
        </section>
      )}
    </PageShell>
  );
}

const ORDER = { easy: 0, medium: 1, hard: 2, exam: 3, passage: 4 };

function TaskFacts({ task }) {
  const facts = [
    P.kinds[task.kind],
    task.words ? P.words(task.words) : ['sentences', undefined].includes(task.kind) ? P.sentences(task.count) : null,
    task.minutes ? P.minutes(task.minutes) : null,
  ].filter(Boolean);
  return (
    <span className="mt-1 block text-xs text-slate-500 dark:text-slate-400">
      {facts.map((f, i) => <span key={f.en}>{i > 0 && ' · '}<Localized value={f} /></span>)}
    </span>
  );
}

function TaskCard({ task, draft, passage = false }) {
  return (
    <Link to={englishPaths.writingTask(task.id)} className={`${card} flex h-full flex-col p-4 transition hover:ring-indigo-300 sm:p-4`}>
      <span className="flex flex-wrap items-center gap-2">
        <Localized value={task.title} className="font-bold text-slate-900 dark:text-white" />
        {passage && <Localized value={EN.para.levels[task.level]} className={`${chip} ${levelTone[task.level]}`} />}
        {draft && <Localized value={P.draft} className={`${chip} ${amber}`} />}
        {!draft && task.state?.attempts > 0 && <Localized value={P.best(task.state.best ?? 0)} className={`${chip} ${green}`} />}
      </span>
      <TaskFacts task={task} />
    </Link>
  );
}
