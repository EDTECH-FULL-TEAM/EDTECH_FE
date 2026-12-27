import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDataSource } from '../../app/DataSourceContext';
import PageShell from '../../components/navigation/PageShell';
import { Localized } from '../../components/topic-hub/Localized';
import { CardGridSkeleton, LoadError } from '../funnel/FunnelLayout';
import { ProgressBar } from '../learn/BookHomePage';
import useEnglishProgress from '../../hooks/useEnglishProgress';
import { bnNum } from '../../lib/bookCopy';
import { EN, englishPaths } from '../../lib/englishCopy';
import { btnPrimary, btnSecondary, card, chip } from './shared';

const R = EN.ready;
const h2 = 'text-xl font-extrabold tracking-tight text-slate-900 dark:text-white';
const soft = 'text-sm text-slate-600 dark:text-slate-300';
const percent = (n) => ({ en: `${n}%`, bn: `${bnNum(n)}%` });
const WORKS = new Set(['report', 'precis', 'reading']);

/** Where to practise a skill. */
const TODO = {
  translation: englishPaths.game('translate'),
  passage: englishPaths.writingPath(),
  report: englishPaths.writingPath(),
  precis: englishPaths.writingPath(),
  sentence: englishPaths.game('builder'),
  grammar: englishPaths.game('detective'),
  vocabulary: englishPaths.chapter('L5-02'),
  memory: englishPaths.revision(),
  reading: englishPaths.reading(),
};
const todoOf = (skill) => (skill.note === 'passage' ? 'passage' : skill.id);

const causePath = (topic) => ({
  not_understood: topic.lesson ? englishPaths.part(topic.lesson.partId) : englishPaths.book(),
  forgotten: englishPaths.revision({ concepts: [topic.concept.id], mode: 'practice' }),
  apply: englishPaths.game('translate'),
  spelling: englishPaths.mistakes(),
  word: englishPaths.chapter('L5-09'),
  in_text: englishPaths.writingPath(),
})[topic.cause];

/**
 * "আমি কতটা তৈরি?" (/english/readiness, signed in; improvement plan §8): an estimate for the chosen exam's English
 * paper, skill by skill, and why some topics keep going wrong. Without enough evidence it says so and shows what to do.
 */
export default function EnglishReadinessPage() {
  const source = useDataSource();
  const { signedIn, ready } = useEnglishProgress();
  const [exam, setExam] = useState(null);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    if (!ready || !signedIn) return undefined;
    let live = true;
    setError(null);
    source.getEnglishReadiness(exam).then((d) => live && setData(d)).catch((e) => live && setError(e));
    return () => { live = false; };
  }, [source, ready, signedIn, exam, reload]);

  const next = data?.skills.find((s) => s.id === data.next);
  return (
    <PageShell className="max-w-4xl pb-24 pt-4 sm:pt-8">
      <nav aria-label="Breadcrumb" className="text-sm">
        <Link to={englishPaths.home()} className="font-semibold text-indigo-700 hover:underline dark:text-indigo-300">← <Localized value={EN.homeTitle} /></Link>
      </nav>
      <header className="mt-3">
        <Localized value={R.title} as="h1" className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white" />
        <Localized value={R.sub} as="p" className="mt-1 text-slate-600 dark:text-slate-300" />
      </header>

      {ready && !signedIn && (
        <div className={`${card} mt-6`}>
          <Localized value={R.signIn} as="p" className="text-slate-800 dark:text-slate-100" />
          <Link to={`/login?next=${encodeURIComponent(englishPaths.readiness())}`} className={`${btnPrimary} mt-4`}><Localized value={EN.quiz.logIn} /></Link>
        </div>
      )}
      {error && <div className="mt-6"><LoadError error={error} onRetry={() => setReload((n) => n + 1)} /></div>}
      {signedIn && !error && !data && <div className="mt-6" aria-busy="true"><CardGridSkeleton count={2} height="h-40" /></div>}

      {signedIn && data && !error && (
        <>
          <div role="group" aria-label={R.exam.en} className="mt-6 flex flex-wrap gap-2">
            {data.exams.map((e) => (
              <button key={e.id} type="button" aria-pressed={data.exam.id === e.id} onClick={() => setExam(e.id)} className={`${chip} min-h-11 px-4 text-sm ring-1 ${data.exam.id === e.id ? 'bg-indigo-600 text-white ring-indigo-600' : 'bg-white text-slate-700 ring-slate-300 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-200 dark:ring-slate-700'}`}>
                {data.exam.id === e.id && <span aria-hidden="true" className="mr-1.5">✓</span>}<Localized value={e.title} />
              </button>
            ))}
          </div>

          <section className={`${card} mt-4`} aria-labelledby="ready-overall">
            <h2 id="ready-overall" className="font-bold text-slate-700 dark:text-slate-200"><Localized value={R.overall} /></h2>
            {data.overall === null ? (
              <>
                <Localized value={R.notEnough} as="p" className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white" />
                <Localized value={R.tested(data.marks.tested, data.marks.total)} as="p" className={`mt-1 ${soft}`} />
              </>
            ) : <Localized value={percent(data.overall)} as="p" className="mt-1 text-4xl font-extrabold tabular-nums text-slate-900 dark:text-white" />}
            <Localized value={R.estimate} as="p" className={`mt-2 ${soft}`} />
            {next && (
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <span className="font-semibold text-slate-900 dark:text-white"><Localized value={R.next} />:</span>
                <Link to={TODO[todoOf(next)]} className={btnPrimary}><Localized value={R.todo[todoOf(next)]} /> →</Link>
              </div>
            )}
          </section>

          <section className="mt-8" aria-labelledby="ready-skills">
            <h2 id="ready-skills" className={h2}><Localized value={R.skillsTitle} /></h2>
            <ul className="mt-4 grid gap-4 md:grid-cols-2">
              {data.skills.map((s) => <Skill key={s.id} skill={s} />)}
            </ul>
          </section>

          <section className="mt-8" aria-labelledby="ready-why">
            <h2 id="ready-why" className={h2}><Localized value={R.whyTitle} /></h2>
            <Localized value={R.whySub} as="p" className={`mt-1 ${soft}`} />
            {data.diagnosis.topics.length === 0
              ? <Localized value={R.whyNone} as="p" className={`${card} mt-4 text-slate-700 dark:text-slate-200`} />
              : <ul className="mt-4 grid gap-4">{data.diagnosis.topics.map((t) => <Topic key={t.concept.id} topic={t} />)}</ul>}
            {data.diagnosis.waiting > 0 && <Localized value={R.waiting(data.diagnosis.waiting)} as="p" className={`mt-3 ${soft}`} />}
          </section>
        </>
      )}
    </PageShell>
  );
}

function Skill({ skill }) {
  const todo = todoOf(skill);
  const left = Math.max(0, skill.need - skill.have);
  const missing = left > 0 ? (WORKS.has(skill.id) ? R.worksLeft(left) : R.answersLeft(left)) : skill.note === 'passage' ? R.passageLeft : null;
  const { evidence } = skill;
  const some = evidence && (evidence.answers?.length > 0 || evidence.works?.length > 0);
  return (
    <li className={`${card} flex flex-col`} data-testid={`skill-${skill.id}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white"><Localized value={R.skill[skill.id]} /></h3>
        {skill.marks > 0 && <Localized value={R.marks(skill.marks)} className={`${chip} bg-indigo-100 text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-200`} />}
      </div>
      {skill.ready ? (
        <div className="mt-2">
          <Localized value={percent(skill.percent)} as="p" className="text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white" />
          <div className="mt-1"><ProgressBar percent={skill.percent} label={`${R.skill[skill.id].en}: ${skill.percent}%`} /></div>
        </div>
      ) : (
        <p className="mt-2 font-semibold text-amber-800 dark:text-amber-200"><Localized value={R.notEnough} />{missing && <> · <Localized value={missing} /></>}</p>
      )}
      <Localized value={R.from[skill.id]} as="p" className={`mt-2 ${soft}`} />
      {some && (
        <details className="mt-3">
          <summary className="min-h-11 cursor-pointer py-2 text-sm font-semibold text-indigo-700 dark:text-indigo-300"><Localized value={R.evidence} /></summary>
          <Evidence evidence={evidence} reading={skill.id === 'reading'} />
        </details>
      )}
      <div className="mt-auto pt-3"><Link to={TODO[todo]} className={btnSecondary}><Localized value={R.todo[todo]} /> →</Link></div>
    </li>
  );
}

function Evidence({ evidence, reading }) {
  return (
    <div className="space-y-3 text-sm text-slate-700 dark:text-slate-200">
      {evidence.total > 0 && <Localized value={R.rightOf(evidence.right, evidence.total)} as="p" className="font-semibold" />}
      {evidence.long?.total > 0 && <Localized value={R.longGap(evidence.long.right, evidence.long.total)} as="p" />}
      {evidence.works?.length > 0 && (
        <div>
          <Localized value={reading ? R.reads : R.works} as="p" className="font-semibold" />
          <ul className="mt-1 space-y-1">
            {evidence.works.map((w, i) => (
              <li key={i}>
                <Link to={reading ? englishPaths.readingPassage(w.task) : englishPaths.writingTask(w.task)} className="font-semibold text-indigo-700 hover:underline dark:text-indigo-300"><Localized value={w.title} /></Link>
                {': '}{w.not ? <Localized value={R.not[w.not]} /> : <Localized value={percent(w.score)} />}
              </li>
            ))}
          </ul>
        </div>
      )}
      {evidence.answers?.length > 0 && (
        <div>
          <Localized value={R.latest} as="p" className="font-semibold" />
          <ul className="mt-1 space-y-2">
            {evidence.answers.map((a, i) => (
              <li key={i}>
                {(a.prompt?.en || a.prompt?.bn) && <span className="block text-slate-500 dark:text-slate-400">{a.prompt.en || a.prompt.bn}</span>}
                <span aria-hidden="true">{a.ok ? '✓' : '✗'}</span>{' '}
                {a.given ? <span lang="en">{a.given}</span> : <Localized value={R.skipped} />}
                {!a.ok && a.right && <> → <b lang="en" className="text-emerald-800 dark:text-emerald-300">{a.right}</b></>}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function Topic({ topic }) {
  const c = R.cause[topic.cause];
  const { chosen, written, inText, examples } = topic.evidence;
  return (
    <li className={card} data-testid={`topic-${topic.concept.id}`}>
      <Localized value={c.name} className={`${chip} bg-rose-100 text-sm text-rose-800 dark:bg-rose-500/20 dark:text-rose-200`} />
      <h3 className="mt-2 text-lg font-bold text-slate-900 dark:text-white"><Localized value={topic.concept.title || { en: topic.concept.id, bn: topic.concept.id }} /></h3>
      <Localized value={c.why} as="p" className="mt-1 text-slate-700 dark:text-slate-200" />
      <ul className={`mt-2 flex flex-wrap gap-x-4 gap-y-1 ${soft}`}>
        {chosen.total > 0 && <li><Localized value={R.withOptions(chosen.right, chosen.total)} /></li>}
        {written.total > 0 && <li><Localized value={R.byWriting(written.right, written.total)} /></li>}
        {inText > 0 && <li><Localized value={R.inText(inText)} /></li>}
      </ul>
      {examples.length > 0 && (
        <ul lang="en" className="mt-2 space-y-1 text-sm">
          {examples.map((x, i) => (
            <li key={i}><span className="text-rose-800 dark:text-rose-300">{x.given}</span>{x.right && <> → <b className="text-emerald-800 dark:text-emerald-300">{x.right}</b></>}</li>
          ))}
        </ul>
      )}
      <Link to={causePath(topic)} className={`${btnSecondary} mt-3`}><Localized value={c.todo} /> →</Link>
    </li>
  );
}
