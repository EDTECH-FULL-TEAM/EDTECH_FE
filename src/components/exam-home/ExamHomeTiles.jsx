import { Link } from 'react-router-dom';
import { useOptionalAuth } from '../../app/AuthContext';
import { useDataSource } from '../../app/DataSourceContext';
import { useResource } from '../../hooks/useResource';
import { EH } from '../../lib/examHomeCopy';
import { Localized } from '../topic-hub/Localized';
import { ArrowRightIcon } from '../topic-hub/icons';

const tileCls =
  'group relative flex h-full min-h-44 flex-col overflow-hidden rounded-3xl bg-gradient-to-br p-5 text-white shadow-lg transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:p-6';
const ctaCls = 'mt-auto inline-flex min-h-11 items-center gap-2 self-start rounded-xl bg-white px-4 text-sm font-bold shadow-sm';
const chipCls = 'rounded-full bg-black/20 px-2.5 py-1 text-xs font-semibold tabular-nums';

/** Answer sheet with a pencil. */
function PaperArt() {
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true" className="pointer-events-none absolute -right-3 -bottom-4 size-32 opacity-90 sm:size-36">
      <g transform="rotate(10 60 60)">
        <rect x="30" y="16" width="58" height="80" rx="7" fill="#fff" opacity=".28" />
        <rect x="24" y="22" width="58" height="80" rx="7" fill="#fff" opacity=".95" />
        {[36, 50, 64, 78].map((y, i) => (
          <g key={y}>
            {[34, 46, 58, 70].map((x, j) => <circle key={x} cx={x} cy={y} r="4" fill={j === [1, 3, 0, 2][i] ? '#7c3aed' : 'none'} stroke="#7c3aed" strokeWidth="1.5" />)}
          </g>
        ))}
        <path d="M32 91h30" stroke="#c4b5fd" strokeWidth="4" strokeLinecap="round" />
      </g>
      <g transform="rotate(38 88 78)">
        <rect x="84" y="46" width="9" height="42" rx="1.5" fill="#fbbf24" />
        <path d="M84 88h9l-4.5 11Z" fill="#fde68a" />
        <path d="M87 95h3l-1.5 4Z" fill="#1e293b" />
        <rect x="84" y="41" width="9" height="7" rx="2" fill="#fb7185" />
      </g>
    </svg>
  );
}

/** A stack of old papers with a clock. */
function ArchiveArt() {
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true" className="pointer-events-none absolute -right-3 -bottom-4 size-32 opacity-90 sm:size-36">
      <rect x="22" y="72" width="70" height="26" rx="5" fill="#fff" opacity=".95" />
      <rect x="28" y="50" width="70" height="26" rx="5" fill="#fff7ed" opacity=".9" />
      <rect x="22" y="28" width="70" height="26" rx="5" fill="#fff" opacity=".95" />
      {[41, 63, 85].map((y, i) => <path key={y} d={`M${i === 1 ? 38 : 32} ${y}h28`} stroke="#fb923c" strokeWidth="4" strokeLinecap="round" />)}
      <circle cx="84" cy="80" r="21" fill="#fff" stroke="#be123c" strokeWidth="4" />
      <path d="M84 68v12l8 6" fill="none" stroke="#be123c" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ModelTile({ set }) {
  const source = useDataSource();
  const auth = useOptionalAuth();
  // The same cache entry as /model-papers, so one request serves both pages.
  const { data } = useResource(`model-papers:${set}:${auth?.user?.id ?? 'guest'}`, () => source.listModelPapers({ exam: set }));
  const papers = data?.papers ?? [];
  const done = papers.filter((p) => p.attempts > 0).length;
  const levels = (data?.levels ?? []).map((l) => ({ ...l, n: papers.filter((p) => p.level === l.code).length })).filter((l) => l.n);
  return (
    <Link to={`/model-papers?exam=${set}`} className={`${tileCls} from-indigo-600 via-violet-600 to-fuchsia-600`}>
      <PaperArt />
      <Localized value={EH.modelKicker} as="p" className="text-xs font-semibold text-violet-100" />
      <Localized value={EH.modelTitle[set]} as="h2" className="mt-1 pr-20 text-2xl font-extrabold tracking-tight" />
      <div className="relative mt-3 mb-5 flex max-w-[72%] flex-wrap gap-1.5">
        {papers.length > 0 && <span className={chipCls}><Localized value={EH.paperCount(papers.length)} /></span>}
        {levels.map((l) => <span key={l.code} className={chipCls}><Localized value={l.name} /> {l.n}</span>)}
        {papers.length > 0 && <span className={chipCls}><Localized value={EH.modelFacts(papers[0].questionCount, papers[0].minutes)} /></span>}
        {done > 0 && <span className="rounded-full bg-emerald-300 px-2.5 py-1 text-xs font-bold text-emerald-950"><Localized value={EH.modelDone(done, papers.length)} /></span>}
      </div>
      <span className={`${ctaCls} relative text-violet-800`}>
        <Localized value={EH.modelOpen} /> <ArrowRightIcon className="transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
      </span>
    </Link>
  );
}

function PastTileBody({ chips, hint, cta }) {
  return (
    <>
      <ArchiveArt />
      <Localized value={EH.pastKicker} as="p" className="text-xs font-semibold text-orange-50" />
      <Localized value={EH.pastTitle} as="h2" className="mt-1 pr-20 text-2xl font-extrabold tracking-tight" />
      <div className="relative mt-3 mb-5 flex max-w-[72%] flex-wrap gap-1.5">
        {chips.map((c) => <span key={c.en} className={chipCls}><Localized value={c} /></span>)}
        <span className={chipCls}><Localized value={hint} /></span>
      </div>
      <span className={`${ctaCls} relative text-rose-800`}>
        <Localized value={cta} /> <ArrowRightIcon className="transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
      </span>
    </>
  );
}

/** The two big ways in at the top of an exam's page: model papers, and earlier years' papers. */
export default function ExamHomeTiles({ home, pastPapers }) {
  const pastCls = `${tileCls} from-orange-600 via-rose-600 to-rose-700`;
  const years = [...new Set(pastPapers.map((p) => p.heldOn && new Date(p.heldOn).getUTCFullYear()).filter(Boolean))].sort((a, b) => b - a);
  return (
    <div className={`mb-6 grid gap-4 ${home.models.length + (home.past || home.pyq ? 1 : 0) > 1 ? 'md:grid-cols-2' : ''}`}>
      {home.models.map((set) => <ModelTile key={set} set={set} />)}
      {home.past && (
        <a href="#past-papers" className={pastCls}>
          <PastTileBody
            chips={pastPapers.length ? [EH.pastCount(pastPapers.length), ...years.map((y) => ({ en: String(y), bn: String(y).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d]) }))] : []}
            hint={EH.pastTileHint}
            cta={EH.pastOpen}
          />
        </a>
      )}
      {home.pyq && (
        <Link to="/pyq" className={pastCls}>
          <PastTileBody chips={[]} hint={EH.pyqHint} cta={EH.pyqOpen} />
        </Link>
      )}
    </div>
  );
}
