import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useOptionalAuth } from '../../app/AuthContext';
import { useDataSource } from '../../app/DataSourceContext';
import PageShell from '../../components/navigation/PageShell';
import { Localized } from '../../components/topic-hub/Localized';
import { CardGridSkeleton, LoadError } from '../funnel/FunnelLayout';
import { ProgressBar } from '../learn/BookHomePage';
import { EN, englishPaths } from '../../lib/englishCopy';
import { btnPrimary, btnSecondary, card, chip } from './shared';
import { ItemFeedback, ItemInput, isAnswered } from './QuizItems';
import EnglishResultView from './EnglishResultView';
import PosSetup from './PosSetup';

const G = EN.games;
const ICONS = { detective: '🔍', builder: '🧱', translate: '🔤', forms: '⚡', change: '🔄', story: '📜', pos: '🕵️' };
const h2 = 'text-lg font-bold text-slate-900 dark:text-white';

// A guest's questions are remembered in this browser, so the next round is a new one (the server does it for students).
const KEY = 'edtech:english:games';
const SEEN = 270; // all the stories; the API takes at most 300
function readSeen() {
  try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; }
}
function addSeen(game, ids) {
  const all = readSeen();
  try { localStorage.setItem(KEY, JSON.stringify({ ...all, [game]: [...new Set([...ids, ...(all[game] || [])])].slice(0, SEEN) })); } catch { /* private mode */ }
}

function useAccount() {
  const auth = useOptionalAuth();
  return { userId: auth?.user?.id || null, ready: !auth || auth.status === 'ready' };
}

/** All games (/english/games): what each one trains, how long it takes, and rounds played. */
export default function EnglishGamesPage() {
  const source = useDataSource();
  const { userId, ready } = useAccount();
  const [res, setRes] = useState({ games: null, error: null });
  const [round, setRound] = useState(0);
  useEffect(() => {
    if (!ready) return undefined;
    let live = true;
    setRes({ games: null, error: null });
    source.getEnglishGames().then((d) => live && setRes({ games: d.games, error: null })).catch((error) => live && setRes({ games: null, error }));
    return () => { live = false; };
  }, [source, ready, userId, round]);

  return (
    <PageShell className="max-w-5xl pb-24 pt-4 sm:pt-8">
      <nav aria-label="Breadcrumb" className="text-sm">
        <Link to={englishPaths.home()} className="font-semibold text-indigo-700 hover:underline dark:text-indigo-300">← <Localized value={EN.homeTitle} /></Link>
      </nav>
      <header className="mt-3">
        <Localized value={G.title} as="h1" className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white" />
        <Localized value={G.sub} as="p" className="mt-1 text-slate-600 dark:text-slate-300" />
        {ready && !userId && <Localized value={G.guest} as="p" className="mt-1 text-sm text-slate-600 dark:text-slate-300" />}
      </header>
      {res.error && <div className="mt-6"><LoadError error={res.error} onRetry={() => setRound((r) => r + 1)} /></div>}
      {!res.error && !res.games && <div className="mt-6"><CardGridSkeleton count={6} /></div>}
      {res.games && (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {res.games.map((g) => (
            <li key={g.id}>
              <Link to={englishPaths.game(g.id)} className={`${card} flex h-full flex-col transition hover:-translate-y-0.5 hover:shadow-md motion-reduce:transition-none`}>
                <span className="flex items-center gap-3">
                  <span aria-hidden="true" className="text-3xl">{ICONS[g.id]}</span>
                  <Localized value={g.title} className={h2} />
                </span>
                <Localized value={g.goal} as="span" className="mt-2 block flex-1 text-slate-700 dark:text-slate-200" />
                <span className="mt-3 flex flex-wrap items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                  <Localized value={G.facts(g.minutes, g.size)} />
                  {g.total > 0 && <span>(<Localized value={G.total(g.total)} />)</span>}
                  {g.today
                    ? <Localized value={G.today} className={`${chip} bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200`} />
                    : g.rounds > 0 && <Localized value={G.rounds(g.rounds)} />}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </PageShell>
  );
}

/** One round (/english/games/:id): answer, see why, go on; everything is marked by the quiz API. */
export function EnglishGamePage() {
  const { id } = useParams();
  const source = useDataSource();
  const { userId, ready } = useAccount();
  const [res, setRes] = useState({ round: null, error: null });
  const [n, setN] = useState(0);
  const [options, setOptions] = useState(null); // Parts of Speech Detective: chosen on its start screen
  const choosing = id === 'pos' && !options;
  useEffect(() => { setOptions(null); }, [id]);
  const valid = Object.hasOwn(ICONS, id || '');
  useEffect(() => {
    setRes({ round: null, error: null });
    if (!valid || !ready || choosing) return undefined;
    let live = true;
    if (typeof window.scrollTo === 'function') window.scrollTo({ top: 0 });
    source.startEnglishGame(id, { ...(id === 'pos' && options), ...(!userId && { exclude: readSeen()[id] || [] }) })
      .then((round) => live && setRes({ round, error: null }))
      .catch((error) => live && setRes({ round: null, error }));
    return () => { live = false; };
  }, [source, id, valid, ready, userId, n, choosing, options]);

  return (
    <PageShell className="max-w-3xl pb-24 pt-4 sm:pt-8">
      <nav aria-label="Breadcrumb" className="text-sm">
        <Link to={englishPaths.games()} className="font-semibold text-indigo-700 hover:underline dark:text-indigo-300">← <Localized value={G.title} /></Link>
      </nav>
      {!valid && <p role="alert" className={`${card} mt-6`}><Localized value={G.notFound} /></p>}
      {valid && choosing && ready && <PosSetup source={source} userId={userId} onStart={setOptions} />}
      {valid && res.error && <div className="mt-6"><LoadError error={res.error} onRetry={() => setN((x) => x + 1)} /></div>}
      {valid && !(choosing && ready) && !res.error && !res.round && <div className="mt-6"><CardGridSkeleton count={1} height="h-64" /></div>}
      {valid && res.round?.game === id && <Round key={res.round.quizToken} round={res.round} source={source} userId={userId} onAgain={() => setN((x) => x + 1)} onChoose={id === 'pos' ? () => setOptions(null) : null} />}
    </PageShell>
  );
}

function Round({ round, source, userId, onAgain, onChoose }) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [checked, setChecked] = useState({});
  const [rules, setRules] = useState({}); // question id → the rule the student chose
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const nextRef = useRef(null);
  const topRef = useRef(null);

  // In a chain the sentence to change is the right answer of the step before.
  const items = round.items.map((it, i) => (it.type === 'change' && !it.prompt.en ? { ...it, prompt: { ...it.prompt, en: checked[round.items[i - 1].id]?.reveal.answer } } : it));
  const item = items[index];
  const done = checked[item.id];
  const last = index === items.length - 1;
  const chain = round.chains?.find((c) => c.steps.includes(item.id));
  const storyAt = round.stories ? round.stories.findIndex((s) => s.items.includes(item.id)) : -1;
  const pendingRule = Boolean(done?.rule && !rules[item.id]);

  useEffect(() => { if (done) nextRef.current?.focus({ preventScroll: true }); }, [done]);
  useEffect(() => { if (result) topRef.current?.focus(); }, [result]);
  const setAnswer = useCallback((value) => setAnswers((a) => ({ ...a, [item.id]: value })), [item.id]);

  const toResponse = (value) => {
    if (!value) return undefined;
    const { picked, ...rest } = value;
    return rest;
  };

  async function check(event) {
    event?.preventDefault();
    if (busy || done) return;
    const response = isAnswered(item, answers[item.id]) ? toResponse(answers[item.id]) : undefined;
    setBusy(true);
    setError(null);
    try {
      const r = await source.checkEnglishItem({ quizToken: round.quizToken, itemId: item.id, response });
      if (!response) setAnswers((a) => ({ ...a, [item.id]: undefined })); // shown, so it counts as skipped
      setChecked((c) => ({ ...c, [item.id]: r }));
    } catch (e) {
      setError(e);
    } finally {
      setBusy(false);
    }
  }

  async function finish() {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const responses = round.items.filter((it) => answers[it.id]).map((it) => ({ itemId: it.id, response: toResponse(answers[it.id]) }));
      const r = await source.submitEnglishQuiz({ quizToken: round.quizToken, responses });
      if (!userId) addSeen(round.game, round.items.map((it) => it.id));
      setResult(r);
    } catch (e) {
      setError(e);
    } finally {
      setBusy(false);
    }
  }

  const seconds = round.setup?.seconds || null;
  const finishRef = useRef(finish);
  useEffect(() => { finishRef.current = finish; });

  const header = (
    <header className="mt-3">
      <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white"><span aria-hidden="true">{ICONS[round.game]}</span> <Localized value={round.title} /></h1>
      {!result && <Localized value={G.how[round.game]} as="p" className="mt-1 text-slate-600 dark:text-slate-300" />}
    </header>
  );

  if (result) {
    return (
      <div ref={topRef} tabIndex={-1} className="scroll-mt-24 outline-none">
        {header}
        {onChoose && <button type="button" className={`${btnSecondary} mt-4`} onClick={onChoose}><Localized value={G.pos.change} /></button>}
        <EnglishResultView items={items} result={result} signedIn={Boolean(userId)} onRetry={onAgain} retryLabel={G.again} backTo={englishPaths.games()} backLabel={G.others} />
      </div>
    );
  }

  return (
    <>
      {header}
      <div className="mt-5">
        <div className="text-sm font-semibold text-slate-600 dark:text-slate-300"><Localized value={EN.quiz.questionOf(index + 1, items.length)} /></div>
        <div className="mt-2"><ProgressBar percent={Math.round(((index + (done ? 1 : 0)) / items.length) * 100)} label={EN.quiz.questionOf(index + 1, items.length).en} /></div>
      </div>
      {seconds && <Clock seconds={seconds} onEnd={() => finishRef.current()} />}
      {index === 0 && !done && round.setup && <RoundWhy why={round.setup.why} />}
      {storyAt >= 0 && <Story story={round.stories[storyAt]} at={storyAt + 1} of={round.stories.length} current={item.id} checked={checked} />}
      {chain && (
        <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">
          <Localized value={G.chain(round.chains.indexOf(chain) + 1, chain.steps.indexOf(item.id) + 1, chain.steps.length)} />
          {' · '}<Localized value={G.startedFrom} />: <span lang="en">{chain.start.en}</span> <span lang="bn">({chain.start.bn})</span>
        </p>
      )}
      <form onSubmit={check} className={`${card} mt-4`}>
        <ItemInput key={item.id} item={item} value={answers[item.id]} onChange={setAnswer} disabled={Boolean(done) || busy} />
        {done && <div className="mt-4"><ItemFeedback item={item} result={pendingRule ? { ...done, feedback: undefined, reveal: { ...done.reveal, explain: '' } } : done} /></div>}
        {done?.rule && <RuleChoice rule={done.rule} chosen={rules[item.id]} onChoose={(r) => setRules((x) => ({ ...x, [item.id]: r }))} />}
        <div className="mt-5 flex flex-wrap gap-3">
          {!done && (isAnswered(item, answers[item.id])
            ? <button type="submit" className={btnPrimary} disabled={busy}><Localized value={busy ? G.checking : EN.quiz.check} /></button>
            : <button type="submit" className={btnSecondary} disabled={busy}><Localized value={item.type === 'free' ? G.showSample : G.dontKnow} /></button>)}
          {done && !last && <button ref={nextRef} type="button" className={btnPrimary} onClick={() => { setError(null); setIndex(index + 1); }}><Localized value={EN.quiz.next} /> →</button>}
          {done && last && <button ref={nextRef} type="button" className={btnPrimary} disabled={busy} onClick={finish}><Localized value={busy ? EN.quiz.submitting : G.finish} /></button>}
        </div>
        {error && <div className="mt-4"><LoadError error={error} onRetry={done ? finish : check} /></div>}
      </form>
    </>
  );
}

/** Time left in a timed round; at zero the round is handed in as it is. */
function Clock({ seconds, onEnd }) {
  const [left, setLeft] = useState(seconds);
  const end = useRef(onEnd);
  useEffect(() => { end.current = onEnd; });
  useEffect(() => {
    const until = Date.now() + seconds * 1000;
    const id = setInterval(() => {
      const s = Math.max(0, Math.ceil((until - Date.now()) / 1000));
      setLeft(s);
      if (!s) { clearInterval(id); end.current(); }
    }, 500);
    return () => clearInterval(id);
  }, [seconds]);
  return (
    <p className={`mt-3 text-sm font-semibold ${left <= 30 ? 'text-rose-700 dark:text-rose-300' : 'text-slate-600 dark:text-slate-300'}`}>
      ⏱ <Localized value={G.pos.timeLeft} />: <span className="tabular-nums">{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</span>
    </p>
  );
}

/** Why these questions: earlier mistakes, mix-ups, weak and due parts. */
function RoundWhy({ why }) {
  const rows = Object.entries(G.pos.why).filter(([k]) => why[k] > 0);
  if (!rows.length) return null;
  return (
    <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
      <Localized value={G.pos.inThis} />: {rows.map(([k, text], i) => <span key={k}>{i > 0 && ', '}<Localized value={text(why[k])} /></span>)}
    </p>
  );
}

/** "Which rule was broken?": not counted, the explanation opens after the choice. */
function RuleChoice({ rule, chosen, onChoose }) {
  return (
    <fieldset className="mt-4" disabled={Boolean(chosen)}>
      <legend className="font-semibold text-slate-900 dark:text-white"><Localized value={G.whichRule} /></legend>
      <div className="mt-2 grid gap-2">
        {rule.options.map((o) => {
          const right = chosen && o.id === rule.answer;
          const wrong = chosen === o.id && !right;
          return (
            <button key={o.id} type="button" aria-pressed={chosen === o.id} onClick={() => onChoose(o.id)} className={`min-h-11 rounded-xl px-4 py-2 text-left ring-1 ${right ? 'bg-emerald-50 text-emerald-900 ring-emerald-400 dark:bg-emerald-500/15 dark:text-emerald-100' : wrong ? 'bg-rose-50 text-rose-900 ring-rose-300 dark:bg-rose-500/15 dark:text-rose-100' : 'bg-white text-slate-900 ring-slate-300 dark:bg-slate-900 dark:text-slate-100 dark:ring-slate-700'}`}>
              {right ? '✓ ' : wrong ? '✗ ' : ''}<Localized value={o.title} />
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

/** The whole story with the gaps filled so far; the current gap stands out. */
function Story({ story, at, of, current, checked }) {
  return (
    <section className={`${card} mt-4`} aria-label={story.title.en}>
      <Localized value={G.storyOf(at, of)} as="p" className="text-sm font-semibold text-slate-600 dark:text-slate-300" />
      <h2 className={h2}><span lang="en">{story.title.en}</span></h2>
      <p lang="en" className="mt-2 text-lg leading-loose text-slate-900 dark:text-slate-100">
        {story.text.split(/(\{\d+\})/).map((s, i) => {
          const gap = s.match(/^\{(\d+)\}$/);
          if (!gap) return s;
          const k = Number(gap[1]) - 1;
          const r = checked[story.items[k]];
          if (r) return <strong key={i} className="text-emerald-800 dark:text-emerald-300">{r.reveal.answer}</strong>;
          return <span key={i} className={`whitespace-nowrap rounded px-1 ${story.items[k] === current ? 'bg-amber-200 font-bold text-amber-950 dark:bg-amber-500/40 dark:text-amber-50' : 'text-slate-500 dark:text-slate-400'}`}>({k + 1}) ____</span>;
        })}
      </p>
    </section>
  );
}
