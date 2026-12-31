import { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { EH, PYQ_NAME, sectionLook } from '../../lib/examHomeCopy';
import { CardGridSkeleton, LoadError } from '../../pages/funnel/FunnelLayout';
import { Localized } from '../topic-hub/Localized';

const GROUP_LOOK = [
  { head: 'from-rose-600 to-orange-600', badge: 'bg-white text-rose-800', band: 'from-rose-500 to-orange-500', btn: 'bg-rose-700 hover:bg-rose-600' },
  { head: 'from-sky-700 to-teal-700', badge: 'bg-white text-sky-900', band: 'from-sky-500 to-teal-500', btn: 'bg-sky-700 hover:bg-sky-600' },
];
const linkCls = 'inline-flex min-h-10 items-center rounded-lg px-2 text-sm font-semibold text-indigo-700 underline-offset-2 hover:underline dark:text-indigo-300';

function PaperCard({ paper, look }) {
  const total = paper.sections.reduce((a, s) => a + s.count, 0) || 1;
  const mine = paper.myAttempts;
  const pyq = PYQ_NAME[paper.exam];
  const year = paper.heldOn ? new Date(paper.heldOn).getUTCFullYear() : null;
  return (
    <li className="flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
      <span aria-hidden="true" className={`h-1.5 bg-gradient-to-r ${look.band}`} />
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <h4 className="text-lg font-extrabold leading-tight text-slate-900 dark:text-white">
            <Localized value={EH.sitting(paper.sitting)} />
            {paper.heldOn && <Localized value={EH.heldOn(paper.heldOn)} as="span" className="mt-0.5 block text-sm font-medium text-slate-500 dark:text-slate-400" />}
          </h4>
          {mine?.bestScore != null && (
            <span className="shrink-0 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold tabular-nums text-emerald-900 dark:bg-emerald-500/20 dark:text-emerald-100">
              <Localized value={EH.best(mine.bestScore, paper.totalMarks)} />
            </span>
          )}
        </div>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          <Localized value={EH.facts(paper.questionCount, paper.timeLimitMin)} /> · <Localized value={EH.negative(paper.marking?.negative)} />
        </p>
        <div className="mt-3 flex h-2 overflow-hidden rounded-full" aria-hidden="true">
          {paper.sections.map((s) => <span key={s.name} className={sectionLook(s.name).tone} style={{ width: `${(s.count / total) * 100}%` }} />)}
        </div>
        <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-600 dark:text-slate-300">
          {paper.sections.map((s) => {
            const l = sectionLook(s.name);
            return (
              <li key={s.name} className="inline-flex items-center gap-1.5">
                <span aria-hidden="true" className={`size-2 rounded-full ${l.tone}`} />
                <Localized value={l.name} /> <span className="tabular-nums">{s.count}</span>
              </li>
            );
          })}
        </ul>
        {paper.reviewCount > 0 && <Localized value={EH.noMarks(paper.reviewCount)} as="p" className="mt-2 text-xs text-slate-500 dark:text-slate-400" />}
        <div className="mt-auto pt-4">
          <Link to={`/mocks/${paper.id}`} aria-label={`${EH.take.en}: ${paper.title}`} className={`flex min-h-11 items-center justify-center rounded-xl px-4 text-sm font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 ${look.btn}`}>
            <Localized value={mine?.count > 0 ? EH.takeAgain : EH.take} />
          </Link>
          <div className="mt-1 flex flex-wrap justify-between gap-x-2">
            {pyq && year && (
              <Link to={`/pyq?${new URLSearchParams({ exam: pyq, year, ...(paper.sitting && { shift: paper.sitting }) })}`} className={linkCls}>
                <Localized value={EH.oneByOne} />
              </Link>
            )}
            {paper.source?.fileUrl && (
              <a href={paper.source.fileUrl} target="_blank" rel="noreferrer noopener" className={linkCls}>
                <Localized value={EH.pdf} /> <span aria-hidden="true">&nbsp;↗</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </li>
  );
}

/** Every real paper of the exam (and of its closest relative), one card a session. */
export default function PastPapers({ exams, res }) {
  const ref = useRef(null);
  const { hash } = useLocation();
  // Coming from another page's link: the section is only at its place once the papers are here.
  useEffect(() => {
    if (hash === '#past-papers' && res.status === 'ready') ref.current?.scrollIntoView?.();
  }, [hash, res.status]);
  const papers = res.data?.papers ?? [];
  const groups = exams.map((code) => ({ code, papers: papers.filter((p) => p.exam === code) })).filter((g) => g.papers.length);
  return (
    <section ref={ref} id="past-papers" aria-labelledby="past-papers-title" className="mt-10 scroll-mt-20">
      <h2 id="past-papers-title" className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
        <Localized value={EH.pastTitle} />
      </h2>
      <Localized value={EH.pastIntro} as="p" className="mt-1 max-w-3xl text-slate-600 dark:text-slate-300" />
      {res.status === 'loading' && <div className="mt-4"><CardGridSkeleton count={3} /></div>}
      {res.status === 'error' && <div className="mt-4"><LoadError error={res.error} onRetry={res.retry} /></div>}
      {res.status === 'ready' && !groups.length && <Localized value={EH.empty} as="p" className="mt-4 text-slate-600 dark:text-slate-300" />}
      {groups.map(({ code, papers: list }) => {
        const look = GROUP_LOOK[exams.indexOf(code) % GROUP_LOOK.length];
        const g = EH.groups[code];
        return (
          <div key={code} className="mt-6">
            <div className={`rounded-2xl bg-gradient-to-r p-4 text-white sm:px-5 ${look.head}`}>
              <div className="flex flex-wrap items-center gap-2">
                <Localized value={g?.name ?? { en: code }} as="h3" className="text-lg font-extrabold" />
                {g?.badge && <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${look.badge}`}><Localized value={g.badge} /></span>}
              </div>
              {g?.note && <Localized value={g.note} as="p" className="mt-1.5 max-w-4xl text-sm leading-relaxed" />}
            </div>
            <ul className="mt-3 grid gap-3 sm:grid-cols-2">
              {list.map((p) => <PaperCard key={p.id} paper={p} look={look} />)}
            </ul>
          </div>
        );
      })}
    </section>
  );
}
