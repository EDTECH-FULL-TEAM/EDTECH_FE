import { BookEntryCard } from './BookHomePage';
import { BOOK_FOR_CARD, bookChapterPath } from '../../lib/bookCopy';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { useDataSource } from '../../app/DataSourceContext';
import { useOptionalAuth } from '../../app/AuthContext';
import { useResource } from '../../hooks/useResource';
import { useLanguagePreference } from '../../hooks/useLanguagePreference';
import { GK, PACK } from '../../lib/gkCopy';
import { QUIZ_LEVELS, TONES } from '../../lib/learnCopy';
import { codeFromSlug, learnPaths } from '../../lib/routes';
import { rememberChapter } from '../../lib/learnProgress';
import PageShell from '../../components/navigation/PageShell';
import PracticeArena from '../../components/practice/PracticeArena';
import GkMockDialog from '../../components/gk/GkMockDialog';
import YearAtAGlance from '../../components/gk/YearAtAGlance';
import { Localized } from '../../components/topic-hub/Localized';
import FactStatement from '../../components/gk/FactStatement';
import { ArrowRightIcon } from '../../components/topic-hub/icons';
import { CardGridSkeleton, LoadError } from '../funnel/FunnelLayout';
import { CompletionBar, GK_REVISION_PATH } from './GkDashboardPage';
import { subtopicIcon, toneAt } from '../../lib/subtopicLook';

const PAGE = 20;
const card = 'rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-6 dark:bg-slate-900 dark:ring-slate-800';
const chip = (on) => `min-h-10 rounded-full px-3.5 text-sm font-semibold ring-1 transition-colors ${on ? 'bg-indigo-600 text-white ring-indigo-600' : 'bg-white text-slate-700 ring-slate-200 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-200 dark:ring-slate-700'}`;
const select = 'min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 font-normal dark:border-slate-700 dark:bg-slate-950';
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const BN_MONTHS = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
// Exam categories a practice set can be drawn from (each question lists the categories it serves).
const EXAM_TYPES = [
  { code: 'WBPSC', label: { en: 'WBPSC (Clerkship, WBCS, Misc)', bn: 'WBPSC (ক্লার্কশিপ, WBCS, মিসলেনিয়াস)' } },
  { code: 'SSC', label: { en: 'SSC', bn: 'SSC' } },
  { code: 'BANK', label: { en: 'Banking', bn: 'ব্যাংকিং' } },
  { code: 'WB_POST', label: { en: 'WB Post Office', bn: 'পশ্চিমবঙ্গ ডাক বিভাগ' } },
  { code: 'WB_POLICE', label: { en: 'WB Police (WBP, Kolkata Police)', bn: 'পশ্চিমবঙ্গ পুলিশ (WBP, কলকাতা পুলিশ)' } },
  { code: 'WBSETCL', label: { en: 'WBSETCL Office Executive', bn: 'WBSETCL অফিস এক্সিকিউটিভ' } },
  { code: 'ASRB', label: { en: 'ASRB T-3 / T-4', bn: 'ASRB T-3 / T-4' } },
];
const fmtDate = (iso) => (iso ? new Date(iso.length === 10 ? `${iso}T00:00:00Z` : iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }) : null);
const fmtMilestone = (d) => (/^\d{4}-\d{2}-\d{2}$/.test(d) ? fmtDate(d) : d);
const txt = (v, lang) => v?.[lang] ?? v?.en ?? '';

function useDebounced(value, ms) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setV(value), ms);
    return () => clearTimeout(id);
  }, [value, ms]);
  return v;
}

/** The signed-in student's buttons on a fact: bookmark, "I knew this", "Revise again". */
export function FactActions({ fact, onChange }) {
  const source = useDataSource();
  const [busy, setBusy] = useState(false);
  const mine = fact.mine;
  const act = async (fn) => {
    setBusy(true);
    try {
      onChange({ ...fact, mine: { ...mine, ...(await fn()) } });
    } catch {
      /* the button simply stays as it was; nothing is claimed */
    } finally {
      setBusy(false);
    }
  };
  const btn = 'inline-flex min-h-10 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold ring-1 disabled:opacity-60';
  return (
    <div className="mt-3 flex flex-wrap items-center gap-2">
      <button
        type="button"
        disabled={busy}
        aria-pressed={mine.bookmarked}
        onClick={() => act(() => source.setGkFactBookmark(fact.code, !mine.bookmarked))}
        className={`${btn} ${mine.bookmarked ? 'bg-amber-100 text-amber-900 ring-amber-300 dark:bg-amber-500/15 dark:text-amber-200' : 'bg-white text-slate-700 ring-slate-200 dark:bg-slate-900 dark:text-slate-200 dark:ring-slate-700'}`}
      >
        <span aria-hidden="true">{mine.bookmarked ? '★' : '☆'}</span>
        <Localized value={mine.bookmarked ? GK.bookmarked : GK.bookmark} />
      </button>
      <button type="button" disabled={busy} onClick={() => act(() => source.reviewGkFact(fact.code, 'known'))} className={`${btn} bg-emerald-50 text-emerald-800 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-200 dark:ring-emerald-500/30`}>
        <span aria-hidden="true">✓</span>
        <Localized value={GK.knewIt} />
      </button>
      <button type="button" disabled={busy} onClick={() => act(() => source.reviewGkFact(fact.code, 'again'))} className={`${btn} bg-rose-50 text-rose-800 ring-rose-200 dark:bg-rose-500/10 dark:text-rose-200 dark:ring-rose-500/30`}>
        <span aria-hidden="true">↻</span>
        <Localized value={GK.reviseAgain} />
      </button>
      {mine.status === 'mastered' && <Localized value={GK.mastered} className="text-xs font-bold text-emerald-700 dark:text-emerald-300" />}
      {mine.status === 'learning' && mine.dueAt && <Localized value={GK.nextReview(fmtDate(mine.dueAt))} className="text-xs text-slate-500 dark:text-slate-400" />}
    </div>
  );
}

/** One fact: statement first, then the detail a student can open. Labels never claim more than the data says. */
/** /learn/gk/topic/<code>: one topic (pack) or fact on its own page. */
export const gkTopicPath = (code) => `/learn/gk/topic/${code}`;

// Short exam names for the "useful for" chips.
const EXAM_SHORT = { WBCS: 'WBCS', WBPSC_CLERKSHIP: 'Clerkship', WBPSC_MISC: 'WBPSC Misc', SSC: 'SSC', RAILWAY: 'Railway', BANK: 'Bank', WB_POLICE: 'WB Police', WB_POST: 'WB Post' };
const DIFF = { 1: 'easy', 2: 'easy', 3: 'medium', 4: 'hard', 5: 'hard' };
const DIFF_TONE = {
  easy: 'bg-emerald-50 text-emerald-800 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-200 dark:ring-emerald-500/30',
  medium: 'bg-amber-50 text-amber-900 ring-amber-200 dark:bg-amber-500/10 dark:text-amber-200 dark:ring-amber-500/30',
  hard: 'bg-rose-50 text-rose-800 ring-rose-200 dark:bg-rose-500/10 dark:text-rose-200 dark:ring-rose-500/30',
};

/**
 * One fact, built for revising: topic and level on top, the title, then the statement laid out for scanning (a
 * timeline for dated runs). In recall mode the statement stays hidden until tapped. Internal labels (fact ID, source
 * check, Bengali review) sit with the sources under "Details and sources". Labels never claim more than the data says.
 */
export function FactCard({ fact, onChange, recall = false, subtopicTitle = null, bookLink = null }) {
  const [open, setOpen] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const verified = fact.verification.status === 'VERIFIED';
  const reviewDue = fact.dates.reviewBy && new Date(`${fact.dates.reviewBy.slice(0, 10)}T23:59:59Z`).getTime() < Date.now();
  const hidden = recall && !revealed;
  const diff = DIFF[fact.difficulty];
  const exams = [...new Set((fact.examRelevance || []).map((e) => EXAM_SHORT[e] || e.replace(/_/g, ' ')))];
  return (
    <li className={`${card} relative overflow-hidden border-l-4 border-indigo-400 dark:border-indigo-500/60`}>
      <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold">
        {subtopicTitle && <Localized value={subtopicTitle} className="rounded-full bg-indigo-50 px-2.5 py-1 text-indigo-800 ring-1 ring-indigo-200 dark:bg-indigo-500/10 dark:text-indigo-200 dark:ring-indigo-500/30" />}
        {diff && <Localized value={GK[diff]} className={`rounded-full px-2.5 py-1 ring-1 ${DIFF_TONE[diff]}`} />}
        {fact.factKind === 'CHANGING' && (
          <span className="rounded-full bg-sky-50 px-2.5 py-1 text-sky-900 ring-1 ring-sky-200 dark:bg-sky-500/10 dark:text-sky-200 dark:ring-sky-500/30">
            <Localized value={GK.changing} />
          </span>
        )}
        {verified && <span title={GK.verified.en} aria-label={GK.verified.en} className="ml-auto text-emerald-600 dark:text-emerald-400">✓</span>}
      </div>
      <Localized value={fact.title} as="h3" className="mt-2 text-lg font-bold text-slate-900 dark:text-white" />
      {hidden ? (
        <button type="button" onClick={() => setRevealed(true)} className="mt-2 w-full rounded-xl border-2 border-dashed border-indigo-300 px-4 py-3 text-left text-sm font-semibold text-indigo-700 hover:bg-indigo-50 dark:border-indigo-500/40 dark:text-indigo-200 dark:hover:bg-indigo-500/10">
          👁 <Localized value={GK.tapToReveal} />
        </button>
      ) : (
        <FactStatement value={fact.statement} className="leading-relaxed text-slate-800 dark:text-slate-100" />
      )}
      {exams.length > 0 && (
        <p className="mt-3 flex flex-wrap items-center gap-1.5 text-xs">
          <Localized value={GK.askedFor} className="font-semibold text-slate-500 dark:text-slate-400" />
          {exams.map((e) => <span key={e} className="rounded-md bg-slate-100 px-1.5 py-0.5 font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">{e}</span>)}
        </p>
      )}
      {fact.topic === 'current_affairs' && (
        <div className="mt-3 space-y-1.5 rounded-xl bg-slate-50 p-3 text-xs text-slate-600 dark:bg-slate-950 dark:text-slate-300">
          <div className="flex flex-wrap gap-x-4 gap-y-1">
            {fact.dates.eventDate && <span><Localized value={GK.eventDate} />: {fmtDate(fact.dates.eventDate)}</span>}
            {verified && fact.verification.verifiedAt && <span><Localized value={GK.verifiedOn(fmtDate(fact.verification.verifiedAt))} /></span>}
          </div>
          {fact.sources?.[0] && (
            <a href={fact.sources[0].url} target="_blank" rel="noopener noreferrer" className="inline-flex font-semibold text-indigo-700 underline underline-offset-2 hover:text-indigo-500 dark:text-indigo-300">
              <span className="sr-only"><Localized value={GK.sources} />: </span>
              {fact.sources[0].publisher ? `${fact.sources[0].publisher} · ` : ''}{fact.sources[0].title}
            </a>
          )}
          <Localized value={GK.stageMappingPending} as="p" />
          {reviewDue && <Localized value={GK.reviewDue} as="p" className="font-semibold text-amber-800 dark:text-amber-300" />}
        </div>
      )}
      {(fact.dates.eventDate || fact.dates.validFrom || fact.referenceYear) && fact.topic !== 'current_affairs' && (
        <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
          {fact.dates.eventDate && <span><Localized value={GK.eventDate} />: {fmtDate(fact.dates.eventDate)}</span>}
          {fact.dates.validFrom && <span><Localized value={GK.validFrom} />: {fmtDate(fact.dates.validFrom)}</span>}
          {fact.referenceYear && <Localized value={GK.referenceYear(fact.referenceYear)} />}
        </p>
      )}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {fact.pack && (
          <Link to={gkTopicPath(fact.code)} className="inline-flex min-h-10 items-center gap-1 rounded-lg bg-indigo-600 px-3 text-sm font-bold text-white hover:bg-indigo-500">
            📚 <Localized value={PACK.openTopic} /> →
          </Link>
        )}
        {bookLink && (
          <Link to={bookLink.to} className="inline-flex min-h-10 items-center gap-1 rounded-lg bg-violet-50 px-3 text-sm font-semibold text-violet-800 ring-1 ring-violet-200 hover:bg-violet-100 dark:bg-violet-500/10 dark:text-violet-200 dark:ring-violet-500/30">
            📖 <span><Localized value={GK.readInBook} />:</span> <span lang="bn" className="max-w-[14rem] truncate">{bookLink.title}</span>
          </Link>
        )}
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="inline-flex min-h-10 items-center rounded-lg bg-slate-50 px-3 text-sm font-semibold text-indigo-700 ring-1 ring-slate-200 hover:bg-indigo-50 dark:bg-slate-950 dark:text-indigo-300 dark:ring-slate-700"
        >
          <Localized value={GK.moreAndSources} /> <span aria-hidden="true" className="ml-1">{open ? '▴' : '▾'}</span>
        </button>
      </div>
      {fact.relatedPacks?.length > 0 && (
        <p className="mt-3 flex flex-wrap items-center gap-2 rounded-lg bg-indigo-50 px-3 py-2 text-sm dark:bg-indigo-500/10">
          <span className="font-semibold text-indigo-900 dark:text-indigo-200">🔗 <Localized value={PACK.alsoLearn} />:</span>
          {fact.relatedPacks.map((p) => (
            <Link key={p.code} to={gkTopicPath(p.code)} className="font-semibold text-indigo-700 underline underline-offset-2 hover:text-indigo-500 dark:text-indigo-300">
              <Localized value={p.title} />
            </Link>
          ))}
        </p>
      )}
      {open && (
        <div className="mt-3 space-y-3 rounded-xl bg-slate-50 p-3 text-sm dark:bg-slate-950/60">
          {fact.explanation && <Localized value={fact.explanation} markdown as="div" className="leading-relaxed text-slate-700 dark:text-slate-200" />}
          {fact.milestones.length > 0 && (
            <div>
              <Localized value={GK.milestones} as="p" className="font-semibold text-slate-900 dark:text-white" />
              <ol className="mt-1 space-y-1">
                {fact.milestones.map((m, i) => (
                  <li key={i} className="flex flex-wrap gap-x-2 text-slate-700 dark:text-slate-200">
                    <span className="font-semibold tabular-nums">{fmtMilestone(m.date)}</span>
                    <Localized value={GK.milestoneKinds[m.kind] ?? { en: m.kind }} />
                    {m.note && <Localized value={m.note} className="text-slate-500 dark:text-slate-400" />}
                  </li>
                ))}
              </ol>
            </div>
          )}
          <div>
            <Localized value={GK.sources} as="p" className="font-semibold text-slate-900 dark:text-white" />
            <ul className="mt-1 space-y-1">
              {fact.sources.map((s) => (
                <li key={s.url}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className="font-medium text-indigo-600 underline underline-offset-2 hover:text-indigo-500 dark:text-indigo-400">
                    {s.title}
                  </a>
                  {s.publisher && <span className="text-slate-500 dark:text-slate-400"> · {s.publisher}</span>}
                </li>
              ))}
            </ul>
            <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
              <span><Localized value={GK.factId} />: <span className="font-mono">{fact.code}</span></span>
              {verified && <span className="font-semibold text-emerald-700 dark:text-emerald-300">✓ <Localized value={GK.verified} />{fact.verification.verifiedAt ? ` · ${fmtDate(fact.verification.verifiedAt)}` : ''}</span>}
              {fact.bengaliReview !== 'REVIEWED' && <Localized value={GK.bengaliPending} />}
              {fact.dates.reviewBy && <span><Localized value={GK.reviewBy} />: {fmtDate(fact.dates.reviewBy)}</span>}
            </p>
          </div>
        </div>
      )}
      {fact.mine && onChange && <FactActions fact={fact} onChange={onChange} />}
    </li>
  );
}

/** The chapter's topic packs in study order: Ancient India → … as connected whole topics. */
function KnowledgeMap({ cardInfo }) {
  const source = useDataSource();
  const res = useResource(`gk:packs:${cardInfo.code}`, () => source.getGkCardPacks(cardInfo.code));
  const packs = res.data?.packs ?? [];
  if (!packs.length) return null;
  const subtitle = (code) => cardInfo.subtopics?.find((x) => x.code === code)?.title;
  return (
    <section aria-labelledby="gk-map" className={`mt-8 ${card}`}>
      <h2 id="gk-map" className="text-xl font-bold text-slate-900 dark:text-white">🗺️ <Localized value={PACK.mapTitle} /></h2>
      <Localized value={PACK.mapSub} as="p" className="mt-1 text-sm text-slate-600 dark:text-slate-300" />
      <ol className="mt-4 flex flex-wrap items-stretch gap-2">
        {packs.map((p, i) => (
          <li key={p.code} className="flex items-center gap-2">
            {i > 0 && <span aria-hidden="true" className="text-slate-400">→</span>}
            <Link to={gkTopicPath(p.code)} className="block rounded-xl bg-indigo-50 px-3 py-2 ring-1 ring-indigo-200 hover:bg-indigo-100 dark:bg-indigo-500/10 dark:ring-indigo-500/30">
              {subtitle(p.subtopic) && <Localized value={subtitle(p.subtopic)} as="span" className="block text-[11px] font-semibold uppercase tracking-wide text-indigo-600 dark:text-indigo-300" />}
              <Localized value={p.title} as="span" className="font-semibold text-slate-900 dark:text-white" />
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}

function CurrentAffairsExamFilter({ exam, onChange, signedIn, examOptions, lang }) {
  const selected = examOptions.data?.find((item) => item.code === exam);
  return (
    <section aria-labelledby="gk-ca-exam" className="mt-4 rounded-2xl bg-indigo-50 p-4 ring-1 ring-indigo-100 dark:bg-indigo-950/30 dark:ring-indigo-900">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 id="gk-ca-exam" className="font-bold text-slate-900 dark:text-white"><Localized value={GK.wbpscExam} /></h3>
          <Localized value={GK.examFilterHint} as="p" className="mt-1 max-w-3xl text-xs leading-relaxed text-slate-600 dark:text-slate-300" />
          <Localized value={GK.stageMappingPending} as="p" className="mt-1 max-w-3xl text-xs leading-relaxed text-slate-600 dark:text-slate-300" />
        </div>
        <Link to="/choose-exam" className="text-sm font-semibold text-indigo-700 underline underline-offset-2 hover:text-indigo-500 dark:text-indigo-300">
          <Localized value={GK.changeTargetExam} />
        </Link>
      </div>
      <label className="mt-3 block max-w-md text-sm font-semibold text-slate-700 dark:text-slate-200">
        <Localized value={GK.wbpscExam} />
        <select value={exam} onChange={(event) => onChange(event.target.value)} className={`mt-1 ${select}`}>
          <option value="">{txt(GK.allWbpscExams, lang)}</option>
          {GK.wbpscExams.map((option) => (
            <option key={option.code} value={option.code}>{txt(option.name, lang)}</option>
          ))}
        </select>
      </label>
      {exam && (
        <div className="mt-3 space-y-2 border-t border-indigo-200 pt-3 text-sm dark:border-indigo-900">
          {selected ? (
            <>
              {selected.patternAsOf && (
                <p className="text-slate-700 dark:text-slate-200">
                  <Localized value={GK.catalogueEdition} />: <span className="font-semibold">{selected.patternAsOf}</span>
                </p>
              )}
              {selected.sourceUrl && (
                <a href={selected.sourceUrl} target="_blank" rel="noopener noreferrer" className="inline-flex font-semibold text-indigo-700 underline underline-offset-2 hover:text-indigo-500 dark:text-indigo-300">
                  <Localized value={GK.officialExamBasis} />
                </a>
              )}
              {selected.stages?.length > 0 && (
                <div>
                  <Localized value={GK.examStages} as="p" className="font-semibold text-slate-700 dark:text-slate-200" />
                  <ul className="mt-1 flex flex-wrap gap-2">
                    {selected.stages.map((stage, index) => (
                      <li key={`${stage.tier ?? 'next'}-${index}`} className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-700 ring-1 ring-indigo-200 dark:bg-slate-900 dark:text-slate-200 dark:ring-indigo-800">
                        {stage.tier && <span className="mr-1 uppercase">{stage.tier.replace(/_/g, ' ')}</span>}
                        <Localized value={stage.name} />
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          ) : signedIn ? (
            examOptions.status === 'error'
              ? <LoadError error={examOptions.error} onRetry={examOptions.retry} />
              : <Localized value={examOptions.status === 'loading' ? GK.loadingExamReferences : GK.examReferencesMissing} as="p" className="text-slate-600 dark:text-slate-300" />
          ) : (
            <Localized value={GK.examOptionsUnavailable} as="p" className="text-slate-600 dark:text-slate-300" />
          )}
        </div>
      )}
    </section>
  );
}

function CurrentAffairsArchive({ months, selectedMonth, onSelectMonth, subtopics, selectedSubtopic, onSelectSubtopic, lang }) {
  if (!months.length) return null;
  const selected = months.find((item) => `${item.year}-${item.month}` === selectedMonth);
  const categoryTitle = (code) => subtopics.find((item) => item.code === code)?.title ?? {
    en: code.replace(/_/g, ' '),
    bn: code.replace(/_/g, ' '),
  };
  return (
    <section aria-labelledby="gk-ca-archive" className="mt-4 rounded-2xl bg-sky-50 p-4 ring-1 ring-sky-100 dark:bg-sky-950/30 dark:ring-sky-900">
      <div>
        <h3 id="gk-ca-archive" className="font-bold text-slate-900 dark:text-white"><Localized value={GK.archiveTitle} /></h3>
        <Localized value={GK.archiveSub} as="p" className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300" />
      </div>
      <div className="mt-3">
        <Localized value={GK.recentMonths} as="p" className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400" />
        <div className="flex flex-wrap gap-2">
          {months.slice(0, 4).map((item) => {
            const value = `${item.year}-${item.month}`;
            const label = `${lang === 'bn' ? BN_MONTHS[item.month - 1] : MONTHS[item.month - 1]} ${item.year} · ${item.factCount}`;
            return (
              <button key={value} type="button" className={chip(selectedMonth === value)} aria-pressed={selectedMonth === value} onClick={() => onSelectMonth(value)}>
                {label}
              </button>
            );
          })}
        </div>
      </div>
      {selected?.categories?.length > 0 && (
        <div className="mt-3 border-t border-sky-200 pt-3 dark:border-sky-900">
          <Localized value={GK.monthTopics} as="p" className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400" />
          <div className="flex flex-wrap gap-2">
            <button type="button" className={chip(!selectedSubtopic)} aria-pressed={!selectedSubtopic} onClick={() => onSelectSubtopic('')}>
              <Localized value={GK.allTopics} /> · {selected.factCount}
            </button>
            {selected.categories.map((category) => (
              <button key={category.code} type="button" className={chip(selectedSubtopic === category.code)} aria-pressed={selectedSubtopic === category.code} onClick={() => onSelectSubtopic(category.code)}>
                <Localized value={categoryTitle(category.code)} /> · {category.factCount}
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

function FactList({ cardInfo, signedIn, targetExam }) {
  const source = useDataSource();
  const { lang } = useLanguagePreference();
  const targetWbpscExam = GK.wbpscExams.some((option) => option.code === targetExam?.code) ? targetExam.code : '';
  const [exam, setExam] = useState(targetWbpscExam);
  const [subtopic, setSubtopic] = useState('');
  const [query, setQuery] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [month, setMonth] = useState('');
  const [mine, setMine] = useState('');
  const q = useDebounced(query.trim(), 300);
  const months = useResource(cardInfo.dated ? 'gk:ca-months' : null, () => source.getGkCurrentAffairsMonths());
  const examOptions = useResource(cardInfo.dated && signedIn && exam ? 'target-exam:options' : null, () => source.getTargetExamOptions());
  const [state, setState] = useState({ status: 'loading', facts: [], total: 0 });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    setExam(targetWbpscExam);
  }, [targetWbpscExam]);

  const filters = useMemo(() => {
    const [year, m] = month ? month.split('-').map(Number) : [];
    return { card: cardInfo.code, subtopic: subtopic || undefined, q: q || undefined, difficulty: difficulty || undefined, exam: exam || undefined, year, month: m, mine: (signedIn && mine) || undefined };
  }, [cardInfo.code, subtopic, q, difficulty, exam, month, mine, signedIn]);
  const selectMonth = (value) => {
    setMonth(value);
    setSubtopic('');
  };

  // New filters: start again from the first page.
  useEffect(() => {
    let alive = true;
    setState((s) => ({ ...s, status: 'loading' }));
    source.listGkFacts({ ...filters, offset: 0, limit: PAGE }).then(
      (d) => alive && setState({ status: 'ready', facts: d.facts, total: d.pagination.total, hasMore: d.pagination.hasMore }),
      (error) => alive && setState({ status: 'error', error, facts: [], total: 0 }),
    );
    return () => {
      alive = false;
    };
  }, [source, filters, attempt]);

  const loadMore = useCallback(async () => {
    setState((s) => ({ ...s, loadingMore: true }));
    try {
      const d = await source.listGkFacts({ ...filters, offset: state.facts.length, limit: PAGE });
      setState((s) => ({ ...s, loadingMore: false, facts: [...s.facts, ...d.facts], hasMore: d.pagination.hasMore, total: d.pagination.total }));
    } catch (error) {
      setState((s) => ({ ...s, loadingMore: false, moreError: error }));
    }
  }, [source, filters, state.facts.length]);

  const replaceFact = useCallback((f) => setState((s) => ({ ...s, facts: s.facts.map((x) => (x.id === f.id ? f : x)) })), []);
  const subtopics = cardInfo.subtopics.filter((s) => s.factCount > 0);
  const [recall, setRecall] = useState(false);
  const subtopicTitle = useMemo(() => Object.fromEntries(cardInfo.subtopics.map((s) => [s.code, s.title])), [cardInfo.subtopics]);
  // The book chapter that teaches each subtopic (first readable chapter listing it), for "read in the book".
  const bookCode = BOOK_FOR_CARD[cardInfo.code];
  const book = useResource(bookCode ? `book:list:${bookCode}` : null, () => source.getBook(bookCode));
  const chapterFor = useMemo(() => {
    const m = {};
    for (const c of book.data?.chapters || []) {
      if (!c.available) continue;
      for (const st of c.subtopics || []) if (!m[st]) m[st] = { to: bookChapterPath(cardInfo.code, c.code), title: c.title };
    }
    return m;
  }, [book.data, cardInfo.code]);

  return (
    <section aria-labelledby="gk-read" className="mt-10">
      <h2 id="gk-read" className="text-xl font-bold text-slate-900 dark:text-white"><Localized value={GK.readTitle} /></h2>
      {cardInfo.dated && months.status === 'error' && <div className="mt-3"><LoadError error={months.error} onRetry={months.retry} /></div>}
      {cardInfo.dated && (
        <CurrentAffairsExamFilter
          exam={exam}
          onChange={setExam}
          signedIn={signedIn}
          examOptions={examOptions}
          lang={lang}
        />
      )}
      {cardInfo.dated && (
        <CurrentAffairsArchive
          months={months.data?.months ?? []}
          selectedMonth={month}
          onSelectMonth={selectMonth}
          subtopics={cardInfo.subtopics}
          selectedSubtopic={subtopic}
          onSelectSubtopic={setSubtopic}
          lang={lang}
        />
      )}
      {signedIn ? (
        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label={GK.show.en}>
          {[['', GK.allFacts], ['bookmarked', GK.myBookmarks], ['due', GK.dueNow], ['unseen', GK.notSeen]].map(([v, label]) => (
            <button key={v || 'all'} type="button" className={chip(mine === v)} aria-pressed={mine === v} onClick={() => setMine(v)}>
              <Localized value={label} />
            </button>
          ))}
        </div>
      ) : (
        <Localized value={GK.signInToSave} as="p" className="mt-2 text-sm text-slate-500 dark:text-slate-400" />
      )}
      {subtopics.length > 1 && (
        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Subcategory">
          <button type="button" className={chip(!subtopic)} aria-pressed={!subtopic} onClick={() => setSubtopic('')}>
            <Localized value={GK.all} />
          </button>
          {subtopics.map((s) => (
            <button key={s.code} type="button" className={chip(subtopic === s.code)} aria-pressed={subtopic === s.code} onClick={() => setSubtopic(s.code)}>
              <Localized value={s.title} /> <span className="tabular-nums opacity-70">({s.factCount})</span>
            </button>
          ))}
        </div>
      )}
      <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_auto_auto]">
        <label className="relative block">
          <span className="sr-only">{txt(GK.search, lang)}</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={txt(GK.searchPlaceholder, lang)}
            className="min-h-11 w-full rounded-xl border-0 bg-white px-4 text-base text-slate-900 ring-1 ring-slate-200 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:bg-slate-900 dark:text-white dark:ring-slate-700"
          />
        </label>
        <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
          <Localized value={GK.difficulty} />
          <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)} className="min-h-11 rounded-xl border border-slate-300 bg-white px-3 font-normal dark:border-slate-700 dark:bg-slate-950">
            <option value="">{txt(GK.all, lang)}</option>
            <option value="easy">{txt(GK.easy, lang)}</option>
            <option value="medium">{txt(GK.medium, lang)}</option>
            <option value="hard">{txt(GK.hard, lang)}</option>
          </select>
        </label>
        {cardInfo.dated && (
          <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
            <Localized value={GK.month} />
            <select value={month} onChange={(e) => selectMonth(e.target.value)} className="min-h-11 rounded-xl border border-slate-300 bg-white px-3 font-normal dark:border-slate-700 dark:bg-slate-950">
              <option value="">{txt(GK.anyMonth, lang)}</option>
              {(months.data?.months || []).map((m) => (
                <option key={`${m.year}-${m.month}`} value={`${m.year}-${m.month}`}>
                  {lang === 'bn' ? `${BN_MONTHS[m.month - 1]} ${m.year}` : `${MONTHS[m.month - 1]} ${m.year}`} ({m.factCount})
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      <div className="mt-4" aria-live="polite">
        {state.status === 'loading' && state.facts.length === 0 && <CardGridSkeleton count={3} height="h-32" />}
        {state.status === 'error' && <LoadError error={state.error} onRetry={() => setAttempt((n) => n + 1)} />}
        {state.status === 'ready' && state.total === 0 && (
          <Localized value={cardInfo.dated && exam ? GK.noExamMatch : cardInfo.factCount ? GK.noMatch : GK.noFactsYet} as="p" className="rounded-2xl bg-white p-8 text-center text-slate-500 ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800" />
        )}
        {state.facts.length > 0 && (
          <>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <Localized value={GK.showing(state.facts.length, state.total)} as="p" className="text-sm text-slate-500 dark:text-slate-400" />
              <label className="flex cursor-pointer items-center gap-2 rounded-full bg-indigo-50 px-3 py-1.5 text-sm font-semibold text-indigo-900 ring-1 ring-indigo-200 dark:bg-indigo-500/10 dark:text-indigo-100 dark:ring-indigo-500/30">
                <input type="checkbox" checked={recall} onChange={(e) => setRecall(e.target.checked)} className="size-4 accent-indigo-600" />
                <Localized value={GK.recallMode} />
              </label>
            </div>
            {recall && <Localized value={GK.recallHint} as="p" className="mb-2 text-xs text-slate-600 dark:text-slate-300" />}
            <ul className={`space-y-3 ${state.status === 'loading' ? 'opacity-60' : ''}`}>
              {state.facts.map((f) => (
                <FactCard
                  key={recall ? `r-${f.id}` : f.id}
                  fact={f}
                  onChange={signedIn ? replaceFact : undefined}
                  recall={recall}
                  subtopicTitle={subtopics.length > 1 && !subtopic ? subtopicTitle[f.subtopic] : null}
                  bookLink={chapterFor[f.subtopic] || null}
                />
              ))}
            </ul>
            {state.hasMore && (
              <button
                type="button"
                onClick={loadMore}
                disabled={state.loadingMore}
                className="mt-4 flex min-h-11 w-full items-center justify-center rounded-xl bg-white font-semibold text-indigo-700 ring-1 ring-slate-200 hover:bg-indigo-50 disabled:opacity-60 dark:bg-slate-900 dark:text-indigo-300 dark:ring-slate-700"
              >
                <Localized value={GK.loadMore} />
              </button>
            )}
          </>
        )}
      </div>
    </section>
  );
}

/** Questions per subcategory and the student's completion in each. */
function TopicProgress({ cardInfo, signedIn }) {
  const rows = cardInfo.subtopics.filter((s) => s.questionCount > 0);
  const other = cardInfo.otherQuestions;
  if (!rows.length && !other?.questionCount) return null;
  const Row = ({ code, index, title, count, progress }) => {
    const tone = toneAt(index);
    const tried = signedIn && progress?.questionsAttempted > 0;
    const done = tried && count ? Math.round((progress.completedCorrectly / count) * 100) : 0;
    return (
      <li className={`group relative overflow-hidden rounded-2xl bg-linear-to-br to-white p-3 ring-1 transition sm:p-4 hover:-translate-y-0.5 hover:shadow-md motion-reduce:transition-none dark:to-slate-900 ${tone.tile}`}>
        <div className="flex flex-col items-start gap-2 sm:flex-row sm:gap-3">
          <span aria-hidden="true" className={`grid size-9 shrink-0 place-items-center rounded-xl text-lg shadow-sm sm:size-11 sm:text-xl ${tone.icon}`}>
            <span className="drop-shadow-sm">{subtopicIcon(code, cardInfo.emoji || '📘')}</span>
          </span>
          <div className="min-w-0 flex-1 self-stretch">
            <Localized value={title} as="p" className="text-[13px] font-bold sm:text-sm leading-snug text-slate-900 dark:text-white" />
            <Localized value={GK.questionsShort(count)} className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${tone.pill}`} />
          </div>
          {tried && <span className="absolute right-3 top-3 shrink-0 text-sm font-bold sm:static tabular-nums text-slate-700 dark:text-slate-200">{done}%</span>}
        </div>
        {signedIn && (
          <div className="mt-3">
            {tried ? (
              <CompletionBar progress={progress} total={count} signedIn={signedIn} compact />
            ) : (
              <div className="flex flex-col items-start gap-1 sm:flex-row sm:items-center sm:gap-2">
                <div className="h-1.5 w-full rounded-full sm:w-auto sm:flex-1 bg-slate-200/70 dark:bg-slate-700/60" />
                <Localized value={GK.notStarted} className="shrink-0 text-[11px] font-medium text-slate-500 dark:text-slate-400" />
              </div>
            )}
          </div>
        )}
      </li>
    );
  };
  return (
    <section aria-labelledby="gk-topic-progress" className={`mt-8 ${card}`}>
      <div className="flex items-start gap-3">
        <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-2xl bg-linear-to-br from-indigo-500 via-violet-500 to-fuchsia-500 text-xl shadow-md">📊</span>
        <div>
          <h2 id="gk-topic-progress" className="text-xl font-bold text-slate-900 dark:text-white"><Localized value={GK.topicProgress} /></h2>
          <Localized value={GK.topicProgressHint} as="p" className="mt-1 text-sm text-slate-600 dark:text-slate-300" />
        </div>
      </div>
      <ul className="mt-5 grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-3">
        {rows.map((s, i) => <Row key={s.code} code={s.code} index={i} title={s.title} count={s.questionCount} progress={s.progress} />)}
        {other?.questionCount > 0 && <Row code="misc" index={rows.length} title={GK.other} count={other.questionCount} progress={other.progress} />}
      </ul>
    </section>
  );
}

/** Filters, then the existing one-question-at-a-time arena (answer, explanation, bookmark, report). */
function PracticePanel({ cardInfo, onMock }) {
  const source = useDataSource();
  const { lang } = useLanguagePreference();
  const [category, setCategory] = useState('WBPSC');
  const [topic, setTopic] = useState(cardInfo.topics[0]);
  const [subtopic, setSubtopic] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [running, setRunning] = useState(false);
  const [count, setCount] = useState(null);
  const filters = useMemo(() => ({ category, topic, subtopic: subtopic || undefined, difficulty: difficulty || undefined, verifiedOnly }), [category, topic, subtopic, difficulty, verifiedOnly]);

  useEffect(() => {
    let alive = true;
    setCount(null);
    source.countGkQuestions(filters).then((d) => alive && setCount(d.count), () => alive && setCount(null));
    return () => {
      alive = false;
    };
  }, [source, filters]);

  const practiceSource = useMemo(() => (running ? source.practiceSource({ ...filters, subject: 'gs' }) : null), [running, source, filters]);
  const subtopics = cardInfo.subtopics.filter((s) => s.questionCount > 0);

  return (
    <section aria-labelledby="gk-practice" className={`mt-8 ${card}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="gk-practice" className="text-xl font-bold text-slate-900 dark:text-white"><Localized value={GK.practiceOneByOne} /></h2>
          <Localized value={GK.practiceSub} as="p" className="mt-1 text-sm text-slate-600 dark:text-slate-300" />
        </div>
        <button type="button" onClick={onMock} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-emerald-600 px-4 text-sm font-bold text-white hover:bg-emerald-500">
          <span aria-hidden="true">⏱️</span>
          <Localized value={GK.mockCard} />
        </button>
      </div>

      {!running && (
        <>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
              <Localized value={GK.examType} />
              <select value={category} onChange={(e) => setCategory(e.target.value)} className={`mt-1 ${select}`}>
                {EXAM_TYPES.map((x) => <option key={x.code} value={x.code}>{txt(x.label, lang)}</option>)}
              </select>
            </label>
            {cardInfo.topics.length > 1 && (
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
                <Localized value={GK.chapter} />
                <select value={topic} onChange={(e) => { setTopic(e.target.value); setSubtopic(''); }} className={`mt-1 ${select}`}>
                  {cardInfo.topics.map((t) => <option key={t} value={t}>{t.replace(/_/g, ' ')}</option>)}
                </select>
              </label>
            )}
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
              <Localized value={GK.subcategory} />
              <select value={subtopic} onChange={(e) => setSubtopic(e.target.value)} className={`mt-1 ${select}`}>
                <option value="">{txt(GK.all, lang)}</option>
                {subtopics.map((s) => <option key={s.code} value={s.code}>{txt(s.title, lang)} ({s.questionCount})</option>)}
              </select>
            </label>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
              <Localized value={GK.difficulty} />
              <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)} className={`mt-1 ${select}`}>
                <option value="">{txt(GK.anyLevel, lang)}</option>
                <option value="easy">{txt(GK.easy, lang)}</option>
                <option value="medium">{txt(GK.medium, lang)}</option>
                <option value="hard">{txt(GK.hard, lang)}</option>
              </select>
            </label>
          </div>
          <label className="mt-3 flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
            <input type="checkbox" checked={verifiedOnly} onChange={(e) => setVerifiedOnly(e.target.checked)} className="size-5" />
            <Localized value={GK.verifiedOnly} />
          </label>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={!count}
              onClick={() => setRunning(true)}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-indigo-600 px-5 text-sm font-bold text-white hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Localized value={GK.startPractice} />
              <ArrowRightIcon />
            </button>
            <span aria-live="polite" className="text-sm text-slate-600 dark:text-slate-300">
              {count == null ? '…' : count === 0 ? <Localized value={GK.noQuestions} /> : <Localized value={GK.matching(count)} />}
            </span>
          </div>
        </>
      )}

      {running && practiceSource && (
        <div className="mt-4">
          <button type="button" onClick={() => setRunning(false)} className="mb-3 inline-flex min-h-10 items-center rounded-lg px-3 text-sm font-semibold text-indigo-700 ring-1 ring-slate-200 hover:bg-indigo-50 dark:text-indigo-300 dark:ring-slate-700">
            ← <Localized value={GK.changeFilters} />
          </button>
          <PracticeArena
            key={JSON.stringify(filters)}
            source={practiceSource}
            topicName={cardInfo.title}
            onLaunchMock={onMock}
          />
        </div>
      )}
    </section>
  );
}

/** Level quizzes of one question-bank chapter, served by the existing Learn quiz engine. */
function ChapterQuizzes({ topic }) {
  const source = useDataSource();
  const res = useResource(`learn:chapter:gs:${topic}`, () => source.getLearnChapter('gs', topic));
  if (res.status === 'loading') return <div className="h-20 animate-pulse rounded-xl bg-slate-100 motion-reduce:animate-none dark:bg-slate-800" />;
  if (res.status === 'error') return <LoadError error={res.error} onRetry={res.retry} />;
  return (
    <div>
      <Localized value={res.data.title} as="h3" className="font-semibold text-slate-900 dark:text-white" />
      <ul className="mt-2 grid gap-2 sm:grid-cols-3">
        {QUIZ_LEVELS.map((l) => {
          const info = res.data.levels.find((x) => x.level === l.level);
          const available = Boolean(info?.count);
          const cls = `flex min-h-12 items-center justify-between gap-2 rounded-xl px-4 text-sm font-bold ring-1 ${TONES[l.tone].ring}`;
          return (
            <li key={l.level}>
              {available ? (
                <Link to={learnPaths.quiz('gs', topic, l.level)} className={`${cls} bg-white text-slate-900 hover:bg-slate-50 dark:bg-slate-900 dark:text-white`}>
                  <span><span aria-hidden="true">{l.icon}</span> <Localized value={l.label} /></span>
                  <ArrowRightIcon />
                </Link>
              ) : (
                <span className={`${cls} cursor-not-allowed bg-slate-50 text-slate-400 dark:bg-slate-900/50`}>
                  <span><span aria-hidden="true">{l.icon}</span> <Localized value={l.label} /></span>
                  <span className="text-xs font-semibold">0</span>
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** /learn/gk/:chapter: one GK card. The slug is a card code or one of its question-bank chapters. */
export default function GkChapterPage() {
  const { chapter: slug } = useParams();
  const code = codeFromSlug(slug);
  const source = useDataSource();
  const auth = useOptionalAuth();
  const userKey = auth?.user?.id ?? 'guest';
  const [mockOpen, setMockOpen] = useState(false);
  // Fresh on every visit: topic-wise progress changes after practice.
  const [state, setState] = useState({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let alive = true;
    source.getGkCards().then(
      (data) => alive && setState({ status: 'ready', data }),
      (error) => alive && setState({ status: 'error', error }),
    );
    return () => {
      alive = false;
    };
  }, [source, userKey, attempt]);
  const { status, data, error } = state;
  const cardInfo = status === 'ready' ? data.cards.find((c) => c.code === code || c.topics.includes(code)) : null;
  const signedIn = Boolean(data?.signedIn);

  useEffect(() => {
    if (cardInfo) rememberChapter('gs', cardInfo.code, cardInfo.title);
  }, [cardInfo]);

  if (!code) return <Navigate to="/learn/gk" replace />;
  if (status === 'ready' && !cardInfo) return <Navigate to="/learn/gk" replace />;

  return (
    <PageShell className="max-w-5xl pb-16 pt-6 sm:pt-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link to="/learn/gk" className="inline-flex min-h-10 items-center gap-1 text-sm font-semibold text-indigo-700 hover:underline dark:text-indigo-300">
          ← <Localized value={GK.back} />
        </Link>
        <Link to={GK_REVISION_PATH} className="inline-flex min-h-10 items-center gap-1 text-sm font-semibold text-teal-700 hover:underline dark:text-teal-300">
          🔁 <Localized value={GK.revisionCentre} />
        </Link>
      </div>
      {status === 'loading' && <CardGridSkeleton count={2} height="h-32" />}
      {status === 'error' && <LoadError error={error} onRetry={() => setAttempt((n) => n + 1)} />}
      {cardInfo && (
        <>
          <header className="mt-3 flex items-start gap-3">
            <span aria-hidden="true" className="grid size-14 shrink-0 place-items-center rounded-2xl bg-indigo-50 text-3xl dark:bg-indigo-500/10">{cardInfo.emoji}</span>
            <div className="min-w-0">
              <Localized value={cardInfo.title} as="h1" className="text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white" />
              <Localized value={cardInfo.description} as="p" className="mt-1 text-slate-600 dark:text-slate-300" />
              <Localized value={GK.sectionTotal(cardInfo.questionCount, cardInfo.factCount)} as="p" className="mt-1 text-sm font-bold text-indigo-700 dark:text-indigo-300" />
              <div className="mt-2 max-w-md">
                <CompletionBar progress={cardInfo.progress} total={cardInfo.questionCount} signedIn={signedIn} />
              </div>
            </div>
          </header>

          {BOOK_FOR_CARD[cardInfo.code] && <BookEntryCard card={cardInfo.code} className="mt-5 block" />}
          {cardInfo.code === 'important_days' && <YearAtAGlance />}
          <KnowledgeMap cardInfo={cardInfo} />
          <TopicProgress cardInfo={cardInfo} signedIn={signedIn} />
          {cardInfo.questionCount > 0 && <PracticePanel cardInfo={cardInfo} onMock={() => setMockOpen(true)} />}

          <section aria-labelledby="gk-quizzes" className={`mt-8 ${card}`}>
            <h2 id="gk-quizzes" className="text-xl font-bold text-slate-900 dark:text-white"><Localized value={GK.practiceTitle} /></h2>
            <div className="mt-4 space-y-5">
              {cardInfo.topics.map((t) => <ChapterQuizzes key={t} topic={t} />)}
            </div>
          </section>

          <FactList cardInfo={cardInfo} signedIn={signedIn} targetExam={auth?.user?.targetExam ?? null} />

          {mockOpen && (
            <GkMockDialog
              open
              onClose={() => setMockOpen(false)}
              topics={cardInfo.topics}
              name={cardInfo.title}
              topicNames={Object.fromEntries(cardInfo.topics.map((t) => [t, cardInfo.title]))}
            />
          )}
        </>
      )}
    </PageShell>
  );
}
