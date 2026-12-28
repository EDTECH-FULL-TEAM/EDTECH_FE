import { useEffect, useState } from 'react';
import { Localized } from '../../components/topic-hub/Localized';
import { EN } from '../../lib/englishCopy';
import { btnPrimary, btnSecondary, card } from './shared';
import { POS, PosChip } from './PosItems';

const P = EN.games.pos;
const PARTS = ['n', 'pr', 'v', 'adj', 'adv', 'prep', 'conj', 'intj', 'det'];
const h2 = 'text-lg font-bold text-slate-900 dark:text-white';

function Option({ on, onClick, disabled, children, tone }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      disabled={disabled}
      onClick={onClick}
      className={`min-h-11 rounded-xl px-3 text-sm font-semibold ring-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-40 ${on ? tone || 'bg-indigo-600 text-white ring-indigo-600' : 'bg-white text-slate-800 ring-slate-300 hover:bg-indigo-50 dark:bg-slate-900 dark:text-slate-100 dark:ring-slate-700 dark:hover:bg-slate-800'}`}
    >
      {children}
    </button>
  );
}
const Group = ({ title, children }) => (
  <fieldset>
    <legend className="font-semibold text-slate-900 dark:text-white"><Localized value={title} /></legend>
    <div className="mt-2 flex flex-wrap gap-2">{children}</div>
  </fieldset>
);

/** Before a round of Parts of Speech Detective: start at once, or choose the parts, level, kind and source. */
export default function PosSetup({ source, userId, onStart }) {
  const [mine, setMine] = useState(null);
  const [parts, setParts] = useState([]);
  const [level, setLevel] = useState(0);
  const [mode, setMode] = useState('');
  const [focus, setFocus] = useState('auto');
  const [timed, setTimed] = useState(false);
  useEffect(() => {
    if (!userId) { setMine(null); return undefined; }
    let live = true;
    source.getPosProfile().then((d) => live && setMine(d)).catch(() => {}); // only a help: the game works without it
    return () => { live = false; };
  }, [source, userId]);

  const toggle = (p) => setParts((x) => (x.includes(p) ? x.filter((k) => k !== p) : [...x, p]));
  const start = () => onStart({ ...(parts.length && { parts }), ...(level && { level }), ...(mode && { mode }), ...(focus !== 'auto' && { focus }), ...(timed && { timed }) });
  const played = mine?.rounds > 0;
  const can = { auto: true, mixed: true, weak: Boolean(mine?.weak.length || mine?.due.length || mine?.pairs.length), wrong: mine?.wrong > 0 };

  return (
    <>
      <header className="mt-3">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white"><span aria-hidden="true">🕵️</span> <Localized value={{ en: 'Parts of Speech Detective', bn: 'পদ চেনার খেলা' }} /></h1>
        <Localized value={EN.games.how.pos} as="p" className="mt-1 text-slate-600 dark:text-slate-300" />
      </header>

      <section className={`${card} mt-5`}>
        <button type="button" className={`${btnPrimary} w-full sm:w-auto`} onClick={() => onStart({})}>▶ <Localized value={P.quick} /></button>
        <Localized value={played ? P.quickMine : P.quickNew} as="p" className="mt-2 text-sm text-slate-600 dark:text-slate-300" />
        {played && (
          <div className="mt-4">
            <Localized value={P.mine} as="h2" className={h2} />
            <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-2">
              {mine.parts.map((r) => (
                <li key={r.part} className="flex items-center gap-1.5 text-sm">
                  <PosChip label={r.part} />
                  <span className="font-semibold tabular-nums text-slate-900 dark:text-white">{r.accuracy}%</span>
                  {mine.weak.includes(r.part)
                    ? <Localized value={P.weakChip} className="text-rose-700 dark:text-rose-300" />
                    : mine.due.includes(r.part) && <Localized value={P.due} className="text-violet-700 dark:text-violet-300" />}
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <section className={`${card} mt-4 space-y-5`} aria-labelledby="pos-choose">
        <h2 id="pos-choose" className={h2}><Localized value={P.choose} /></h2>
        <Group title={P.parts}>
          <Option on={!parts.length} onClick={() => setParts([])}><Localized value={P.partsAll} /></Option>
          {PARTS.map((p) => <Option key={p} on={parts.includes(p)} tone={`ring-2 ${POS[p].tone}`} onClick={() => toggle(p)}><span lang="en">{POS[p].title.en}</span></Option>)}
        </Group>
        <Group title={P.level}>
          <Option on={!level} onClick={() => setLevel(0)}><Localized value={P.levelAuto} /></Option>
          {[1, 2, 3, 4].map((l) => <Option key={l} on={level === l} onClick={() => setLevel(l)}><Localized value={P.levels[l]} /></Option>)}
        </Group>
        <Group title={P.mode}>
          <Option on={!mode} onClick={() => setMode('')}><Localized value={P.modeAll} /></Option>
          {Object.entries(P.modes).map(([m, title]) => <Option key={m} on={mode === m} onClick={() => setMode(m)}><Localized value={title} /></Option>)}
        </Group>
        <Group title={P.focus}>
          {Object.entries(P.focuses).map(([f, title]) => <Option key={f} on={focus === f} disabled={!can[f]} onClick={() => setFocus(f)}><Localized value={title} /></Option>)}
        </Group>
        {!played && <Localized value={P.needRounds} as="p" className="text-sm text-slate-600 dark:text-slate-300" />}
        <label className="flex min-h-11 items-center gap-3 font-semibold text-slate-900 dark:text-white">
          <input type="checkbox" className="size-5 accent-indigo-600" checked={timed} onChange={(e) => setTimed(e.target.checked)} />
          ⏱ <Localized value={P.timed} />
        </label>
        <button type="button" className={btnSecondary} onClick={start}><Localized value={P.start} /> →</button>
      </section>
    </>
  );
}
