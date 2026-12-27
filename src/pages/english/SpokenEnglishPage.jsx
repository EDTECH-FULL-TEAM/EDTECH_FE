import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import PageShell from '../../components/navigation/PageShell';
import { Localized } from '../../components/topic-hub/Localized';
import { useOptionalAuth } from '../../app/AuthContext';
import { useDataSource } from '../../app/DataSourceContext';
import { useResource } from '../../hooks/useResource';
import { canSpeak, speak } from '../../lib/pronounce';
import { EN, englishPaths } from '../../lib/englishCopy';
import { btnPrimary, btnSecondary, card, chip } from './shared';
import { CardGridSkeleton, LoadError } from '../funnel/FunnelLayout';

const sectionTitle = 'text-xl font-bold text-slate-900 dark:text-white';
const textInput = 'min-h-11 w-full rounded-xl border-0 bg-white px-4 text-slate-900 shadow-sm ring-1 ring-slate-200 focus:ring-2 focus:ring-indigo-500 dark:bg-slate-950 dark:text-white dark:ring-slate-700';

function spokenMatch(target, transcript) {
  const words = (value) => value.toLowerCase().replace(/[^a-z0-9']/g, ' ').split(/\s+/).filter(Boolean);
  const expected = words(target);
  const actual = new Set(words(transcript));
  return expected.length ? Math.round((expected.filter((word) => actual.has(word)).length / expected.length) * 100) : 0;
}

function SpeechButton({ text, className = btnSecondary }) {
  return (
    <button type="button" className={className} onClick={() => speak(text)} disabled={!canSpeak()}>
      <Localized value={EN.speakListen} /> 🔊
    </button>
  );
}

/** Hidden until opened, so the student tries first. */
function Reveal({ label, children }) {
  return (
    <details className="mt-2">
      <summary className="min-h-9 cursor-pointer text-sm font-semibold text-indigo-700 dark:text-indigo-300"><Localized value={label} /></summary>
      <div className="mt-1 space-y-2">{children}</div>
    </details>
  );
}

function DialogueLines({ lines, speakers }) {
  return (
    <ol className="mt-4 space-y-3">
      {lines.map((line, index) => (
        <li key={`${line.speaker}-${index}`} className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/70">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">{speakers[line.speaker].name}</span>
            <SpeechButton text={line.en} />
          </div>
          <p className="mt-2 font-semibold text-slate-900 dark:text-white">{line.en}</p>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{line.bn}</p>
        </li>
      ))}
    </ol>
  );
}

/** Replies in an order that is the same on every visit; in the content the right one usually comes first. */
function mixed(options, seed) {
  const start = [...seed].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 9973, 7) % options.length;
  return [...options.slice(start), ...options.slice(0, start)];
}

function SpokenCourse({ source }) {
  const course = useResource('english:spoken-course', () => source.getSpokenCourse());
  return (
    <PageShell className="max-w-4xl pb-16 pt-6 sm:pt-10">
      <Breadcrumb />
      <header className="mt-2">
        <Localized value={EN.speakTitle} as="h1" className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white" />
        <Localized value={EN.speakSub} as="p" className="mt-2 max-w-3xl text-slate-600 dark:text-slate-300" />
      </header>
      {course.status === 'error' && <div className="mt-6"><LoadError error={course.error} onRetry={course.retry} /></div>}
      {course.status === 'loading' && <div className="mt-6"><CardGridSkeleton count={4} height="h-28" /></div>}
      {course.data && (
        <>
          <section className={`${card} mt-6`} aria-live="polite">
            <Localized value={EN.speakModulesReady(course.data.totals.available, course.data.totals.modules)} className="font-semibold text-slate-700 dark:text-slate-200" />
          </section>
          <div className="mt-5 space-y-4">
            {course.data.levels.map((level) => (
              <section key={level.id} className={card}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wide text-indigo-700 dark:text-indigo-300">{level.id}</span>
                    <Localized value={level.title} as="h2" className="text-lg font-bold text-slate-900 dark:text-white" />
                  </div>
                  <span className={`${chip} bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300`}>
                    {level.modules.filter((mod) => mod.available).length} / {level.modules.length}
                  </span>
                </div>
                <ol className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
                  {level.modules.map((mod) => (
                    <li key={mod.id} className="py-3 first:pt-0 last:pb-0">
                      {mod.available ? (
                        <Link to={englishPaths.spokenLesson(mod.id)} className="flex min-h-11 flex-wrap items-center justify-between gap-2 rounded-lg text-indigo-700 hover:underline dark:text-indigo-300">
                          <span><span className="mr-2 text-xs font-bold">{mod.id}</span><Localized value={mod.title} className="font-semibold" /></span>
                          <span className="text-xs text-slate-500 dark:text-slate-400"><Localized value={EN.speakMinutes(mod.minutes)} /> →</span>
                        </Link>
                      ) : (
                        <div className="flex flex-wrap items-center justify-between gap-2 text-slate-500 dark:text-slate-400">
                          <span><span className="mr-2 text-xs font-bold">{mod.id}</span><Localized value={mod.title} /></span>
                          <Localized value={EN.comingSoon} className={`${chip} bg-slate-100 dark:bg-slate-800`} />
                        </div>
                      )}
                    </li>
                  ))}
                </ol>
              </section>
            ))}
          </div>
        </>
      )}
    </PageShell>
  );
}

function Breadcrumb({ title }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm">
      <Link to={englishPaths.home()} className="font-semibold text-indigo-700 hover:underline dark:text-indigo-300"><Localized value={EN.homeTitle} /></Link>
      <span className="px-2 text-slate-400">/</span>
      {title ? (
        <>
          <Link to={englishPaths.speak()} className="font-semibold text-indigo-700 hover:underline dark:text-indigo-300"><Localized value={EN.speakTitle} /></Link>
          <span className="px-2 text-slate-400">/</span>
          <Localized value={title} className="text-slate-600 dark:text-slate-300" />
        </>
      ) : <Localized value={EN.speakTitle} className="text-slate-600 dark:text-slate-300" />}
    </nav>
  );
}

function SpokenLesson({ id, source }) {
  const auth = useOptionalAuth();
  const signedIn = Boolean(auth?.user);
  const authReady = !auth || auth.status === 'ready';
  const lesson = useResource(`english:spoken:${id}`, () => source.getSpokenModule(id));
  const [progress, setProgress] = useState({});
  const [progressLoading, setProgressLoading] = useState(true);
  const [progressError, setProgressError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [consent, setConsent] = useState(false);
  const [speechResult, setSpeechResult] = useState(null);
  const [interactionError, setInteractionError] = useState(null);
  const [roleNode, setRoleNode] = useState(null);
  const [roleFeedback, setRoleFeedback] = useState(null);
  const [answers, setAnswers] = useState({});
  const [checks, setChecks] = useState({});
  const recognitionRef = useRef(null);

  useEffect(() => {
    let active = true;
    if (!authReady || !signedIn) {
      setProgress({});
      setProgressLoading(false);
      return undefined;
    }
    setProgressLoading(true);
    setProgressError(null);
    source.getSpokenProgress().then(
      (data) => {
        if (active) setProgress(data.lessons || {});
      },
      (error) => {
        if (active) setProgressError(error);
      },
    ).finally(() => {
      if (active) setProgressLoading(false);
    });
    return () => { active = false; };
  }, [source, signedIn, authReady]);

  useEffect(() => {
    setRoleNode(null);
    setRoleFeedback(null);
    setAnswers({});
    setChecks({});
    setSpeechResult(null);
    setProgressError(null);
    setInteractionError(null);
  }, [id]);

  useEffect(() => () => recognitionRef.current?.abort?.(), []);

  const mod = lesson.data;
  const roleplay = mod?.roleplay;
  const activeRoleNode = roleNode || roleplay?.start;
  const roleLine = roleplay?.nodes?.[activeRoleNode];
  const isDone = Boolean(progress[id]?.done);
  const recognitionAvailable = typeof window !== 'undefined' && Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);

  const save = async (change) => {
    if (!signedIn) return;
    setSaving(true);
    setProgressError(null);
    try {
      const result = await source.saveSpokenProgress({ lessons: [{ id, ...change }] });
      setProgress(result.lessons || {});
    } catch (error) {
      setProgressError(error);
    } finally {
      setSaving(false);
    }
  };

  const startSpeech = (target) => {
    setInteractionError(null);
    setSpeechResult(null);
    if (!consent) {
      setInteractionError(new Error('Please agree to speech recognition before starting.'));
      return;
    }
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognitionRef.current = recognition;
    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || '';
      const match = spokenMatch(target, transcript);
      setSpeechResult({ transcript, match });
      if (signedIn) {
        source.saveSpokenProgress({ lessons: [{ id, match }] }).then(
          (data) => setProgress(data.lessons || {}),
          (error) => setProgressError(error),
        );
      }
    };
    recognition.onerror = (event) => setInteractionError(new Error(`Speech recognition failed: ${event.error || 'unknown error'}`));
    try {
      recognition.start();
    } catch (error) {
      setInteractionError(error);
    }
  };

  const checkPractice = async (item) => {
    setInteractionError(null);
    try {
      const result = await source.checkSpokenPractice({ id: item.id, text: answers[item.id] || '' });
      setChecks((current) => ({ ...current, [item.id]: result }));
      if (signedIn) await save({ match: result.correct ? 100 : 0 });
    } catch (error) {
      setInteractionError(error);
    }
  };

  const handleRoleOption = (option) => {
    if (!option.ok) {
      setRoleFeedback({ correct: false, text: option.why_bn });
      return;
    }
    const next = roleplay.nodes[option.next];
    setRoleNode(option.next);
    setRoleFeedback({ correct: true, text: next?.say?.bn || '' });
  };

  if (lesson.status === 'loading') return <PageShell className="max-w-4xl pb-16 pt-6"><CardGridSkeleton count={3} /></PageShell>;
  if (lesson.status === 'error') {
    return <PageShell className="max-w-4xl pb-16 pt-6"><Breadcrumb /><div className="mt-6"><LoadError error={lesson.error} onRetry={lesson.retry} /></div></PageShell>;
  }
  if (!mod) return <PageShell className="max-w-4xl pb-16 pt-6"><Breadcrumb /><div role="alert" className={`${card} mt-6`}>This lesson is not available yet.</div></PageShell>;

  return (
    <PageShell className="max-w-4xl pb-16 pt-6 sm:pt-10">
      <Breadcrumb title={mod.title} />
      <header className={`${card} mt-4 border-l-4 border-indigo-500`}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-wide text-indigo-700 dark:text-indigo-300">{mod.id} · <Localized value={EN.speakMinutes(mod.minutes)} /></span>
            <Localized value={mod.title} as="h1" className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white" />
          </div>
          <button type="button" className={btnSecondary} disabled={!signedIn || saving || progressLoading} onClick={() => save({ done: !isDone })}>
            <Localized value={isDone ? EN.speakCompleted : EN.speakDone} />
          </button>
        </div>
        <Localized value={{ en: mod.goal_bn, bn: mod.goal_bn }} as="p" className="mt-3 text-slate-700 dark:text-slate-200" />
        <Localized value={{ en: mod.situation_bn, bn: mod.situation_bn }} as="p" className="mt-2 text-sm text-slate-600 dark:text-slate-300" />
        {!signedIn && <Localized value={EN.speakSignIn} as="p" className="mt-3 text-sm text-slate-500 dark:text-slate-400" />}
        {progressError && <p role="alert" className="mt-3 text-sm text-rose-700 dark:text-rose-300">{progressError.message}</p>}
        {interactionError && <p role="alert" className="mt-3 text-sm text-rose-700 dark:text-rose-300">{interactionError.message}</p>}
      </header>

      <section className={`${card} mt-5`} aria-labelledby="spoken-learning-path">
        <Localized value={EN.speakLearningPath} as="h2" id="spoken-learning-path" className={sectionTitle} />
        <ol className="mt-3 grid gap-2 sm:grid-cols-2">
          {[
            ['spoken-dialogue', EN.speakStepListen],
            ['spoken-expressions', EN.speakStepRepeat],
            ...(mod.patterns ? [['spoken-patterns', EN.speakStepPatterns]] : []),
            ['spoken-roleplay', EN.speakStepRoleplay],
            ...(mod.talk ? [['spoken-questions', EN.speakStepTalk]] : []),
            ['spoken-practice', EN.speakStepPractice],
          ].map(([target, label], index) => (
            <li key={target}>
              <a href={`#${target}`} className="flex min-h-11 items-start gap-3 rounded-xl bg-slate-50 p-3 text-sm text-indigo-700 hover:underline dark:bg-slate-800/70 dark:text-indigo-300">
                <span className="font-bold">{index + 1}.</span>
                <Localized value={label} />
              </a>
            </li>
          ))}
        </ol>
      </section>

      <section className={`${card} mt-5`} aria-labelledby="spoken-dialogue">
        <Localized value={EN.speakDialogue} as="h2" id="spoken-dialogue" className={sectionTitle} />
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300"><Localized value={{ en: mod.situation_bn, bn: mod.situation_bn }} /></p>
        <DialogueLines lines={mod.dialogue} speakers={mod.speakers} />
      </section>

      <section id="spoken-expressions" className={`${card} mt-5`}>
        <Localized value={EN.speakExpressions} as="h2" className={sectionTitle} />
        <ul className="mt-3 space-y-3">
          {mod.expressions.map((item, index) => <li key={`${item.en}-${index}`} className="border-b border-slate-100 pb-3 last:border-0 dark:border-slate-800">
            <p className="font-semibold text-slate-900 dark:text-white">{item.en} <span className="font-normal text-slate-600 dark:text-slate-300">— {item.bn}</span></p>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{item.use_bn}</p>
          </li>)}
        </ul>
      </section>

      <section className={`${card} mt-5`}>
        <Localized value={EN.speakVocabulary} as="h2" className={sectionTitle} />
        <ul className="mt-3 grid gap-3 sm:grid-cols-2">
          {mod.vocabulary.map((item) => <li key={item.en} className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/70">
            <p className="font-semibold text-slate-900 dark:text-white">{item.en} <span className="font-normal text-slate-600 dark:text-slate-300">— {item.bn}</span></p>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{item.example}{item.example_bn && <span lang="bn" className="block">{item.example_bn}</span>}</p>
          </li>)}
        </ul>
      </section>

      <section id="spoken-repeat" className={`${card} mt-5`}>
        <Localized value={EN.speakPronunciation} as="h2" className={sectionTitle} />
        <ul className="mt-3 space-y-3">
          {mod.pronunciation.map((item) => <li key={item.en} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 p-4 dark:bg-slate-800/70">
            <div><p className="font-semibold text-slate-900 dark:text-white">{item.en} <span className="font-normal text-indigo-700 dark:text-indigo-300">({item.say_bn})</span></p><p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{item.tip_bn}</p></div>
            <SpeechButton text={item.en} />
          </li>)}
        </ul>
      </section>

      <section className={`${card} mt-5`}>
        <Localized value={EN.speakMistakes} as="h2" className={sectionTitle} />
        <ul className="mt-3 space-y-3">
          {mod.mistakes.map((item, index) => <li key={`${item.wrong}-${index}`} className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/70">
            <p className="text-rose-700 dark:text-rose-300">✗ {item.wrong}</p><p className="mt-1 font-semibold text-emerald-700 dark:text-emerald-300">✓ {item.right}</p><p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{item.why_bn}</p>
          </li>)}
        </ul>
      </section>

      <section className={`${card} mt-5`}>
        <Localized value={EN.speakRepeat} as="h2" className={sectionTitle} />
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          {recognitionAvailable ? <Localized value={EN.speakSpeechNote} /> : <Localized value={EN.speakSpeechUnavailable} />}
        </p>
        {recognitionAvailable && <label className="mt-3 flex items-start gap-3 rounded-xl bg-slate-50 p-3 text-sm text-slate-700 dark:bg-slate-800 dark:text-slate-200">
          <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} className="mt-1 size-4 accent-indigo-600" />
          <Localized value={EN.speakSpeechConsent} />
        </label>}
        <ul className="mt-3 space-y-3">
          {mod.speak.map((item, index) => <li key={`${item.en}-${index}`} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 p-4 dark:bg-slate-800/70">
            <div><p className="font-semibold text-slate-900 dark:text-white">{item.en}</p><p className="text-sm text-slate-600 dark:text-slate-300">{item.bn}</p></div>
            <div className="flex flex-wrap gap-2">
              <SpeechButton text={item.en} />
              {recognitionAvailable && <button type="button" className={btnPrimary} onClick={() => startSpeech(item.en)}><Localized value={EN.speakStart} /></button>}
            </div>
          </li>)}
        </ul>
        {speechResult && <div className="mt-4 rounded-xl bg-indigo-50 p-4 text-sm dark:bg-indigo-950/40" aria-live="polite">
          <p><strong>Heard:</strong> {speechResult.transcript}</p><p className="mt-1"><strong>Word match:</strong> {speechResult.match}%</p>
        </div>}
      </section>

      {mod.dialogue2 && <section className={`${card} mt-5`} aria-labelledby="spoken-dialogue2">
        <Localized value={EN.speakDialogue2} as="h2" id="spoken-dialogue2" className={sectionTitle} />
        <p lang="bn" className="mt-1 text-sm text-slate-600 dark:text-slate-300"><strong>{mod.dialogue2.title_bn}</strong> · {mod.dialogue2.situation_bn}</p>
        <DialogueLines lines={mod.dialogue2.lines} speakers={mod.dialogue2.speakers} />
      </section>}

      {mod.patterns && <section id="spoken-patterns" className={`${card} mt-5`}>
        <Localized value={EN.speakPatterns} as="h2" className={sectionTitle} />
        <Localized value={EN.speakPatternsHint} as="p" className="mt-1 text-sm text-slate-600 dark:text-slate-300" />
        <ol className="mt-4 space-y-6">
          {mod.patterns.map((p) => <li key={p.pattern}>
            <p className="font-semibold text-slate-900 dark:text-white"><span lang="en">{p.pattern}</span> <span lang="bn" className="font-normal text-slate-600 dark:text-slate-300">— {p.bn}</span></p>
            <p lang="bn" className="mt-1 text-sm text-slate-600 dark:text-slate-300">{p.use_bn}</p>
            <ul className="mt-2 space-y-2">
              {p.items.map((x) => <li key={x.en} className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/70">
                <p lang="bn" className="text-slate-900 dark:text-white">{x.bn}</p>
                <Reveal label={EN.speakShow}><p lang="en" className="font-semibold text-slate-900 dark:text-white">{x.en}</p><SpeechButton text={x.en} /></Reveal>
              </li>)}
            </ul>
          </li>)}
        </ol>
      </section>}

      {roleplay && <section id="spoken-roleplay" className={`${card} mt-5`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Localized value={EN.speakRoleplay} as="h2" className={sectionTitle} />
          <button type="button" className={btnSecondary} onClick={() => { setRoleNode(roleplay.start); setRoleFeedback(null); }}><Localized value={EN.speakRoleplayRestart} /></button>
        </div>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{roleplay.setting_bn} · {roleplay.you_bn}</p>
        {roleLine?.end ? (
          <div className="mt-4 rounded-xl bg-emerald-50 p-4 dark:bg-emerald-950/30"><p className="font-semibold text-slate-900 dark:text-white">{roleLine.say.en}</p><p className="text-sm text-slate-600 dark:text-slate-300">{roleLine.say.bn}</p></div>
        ) : roleLine && <>
          <div className="mt-4 rounded-xl bg-indigo-50 p-4 dark:bg-indigo-950/40"><p className="font-semibold text-slate-900 dark:text-white">{roleLine.say.en}</p><p className="text-sm text-slate-600 dark:text-slate-300">{roleLine.say.bn}</p><SpeechButton text={roleLine.say.en} /></div>
          <div className="mt-3 grid gap-2">
            {mixed(roleLine.options, `${id}${activeRoleNode}`).map((option, index) => <button key={`${option.en}-${index}`} type="button" className={`${btnSecondary} justify-start text-left`} onClick={() => handleRoleOption(option)}>{option.en}</button>)}
          </div>
        </>}
        {roleFeedback && <p className={`mt-3 text-sm ${roleFeedback.correct ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'}`} aria-live="polite">{roleFeedback.text}</p>}
      </section>}

      {mod.questions && <section id="spoken-questions" className={`${card} mt-5`}>
        <Localized value={EN.speakQuestions} as="h2" className={sectionTitle} />
        <Localized value={EN.speakQuestionsHint} as="p" className="mt-1 text-sm text-slate-600 dark:text-slate-300" />
        <ol className="mt-4 space-y-3">
          {mod.questions.map((q) => <li key={q.en} className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/70">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div><p lang="en" className="font-semibold text-slate-900 dark:text-white">{q.en}</p><p lang="bn" className="text-sm text-slate-600 dark:text-slate-300">{q.bn}</p></div>
              <SpeechButton text={q.en} />
            </div>
            <Reveal label={EN.speakSample}><p lang="en" className="font-semibold text-slate-900 dark:text-white">{q.sample}</p><p lang="bn" className="text-sm text-slate-600 dark:text-slate-300">{q.sample_bn}</p></Reveal>
          </li>)}
        </ol>
      </section>}

      {mod.talk && <section className={`${card} mt-5`}>
        <Localized value={EN.speakTalk} as="h2" className={sectionTitle} />
        <p lang="bn" className="mt-2 text-slate-900 dark:text-white">{mod.talk.prompt_bn}</p>
        <Localized value={EN.speakTalkPoints} as="h3" className="mt-3 text-sm font-bold text-slate-700 dark:text-slate-200" />
        <ul lang="bn" className="mt-1 list-disc space-y-1 pl-5 text-slate-800 dark:text-slate-100">{mod.talk.points_bn.map((x) => <li key={x}>{x}</li>)}</ul>
        <Localized value={EN.speakTalkStart} as="h3" className="mt-3 text-sm font-bold text-slate-700 dark:text-slate-200" />
        <ul lang="en" className="mt-1 list-disc space-y-1 pl-5 text-slate-800 dark:text-slate-100">{mod.talk.starters.map((x) => <li key={x}>{x}</li>)}</ul>
        <Reveal label={EN.speakTalkSample}><p lang="en" className="leading-relaxed text-slate-900 dark:text-white">{mod.talk.sample}</p><p lang="bn" className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{mod.talk.sample_bn}</p><SpeechButton text={mod.talk.sample} /></Reveal>
      </section>}

      <section id="spoken-practice" className={`${card} mt-5`}>
        <Localized value={EN.speakPractice} as="h2" className={sectionTitle} />
        <ol className="mt-4 space-y-4">
          {mod.practice.map((item) => {
            const result = checks[item.id];
            return <li key={item.id} className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/70">
              <label className="block text-sm font-semibold text-slate-900 dark:text-white" htmlFor={item.id}>{item.prompt_bn}</label>
              <input id={item.id} value={answers[item.id] || ''} onChange={(event) => {
                setAnswers((current) => ({ ...current, [item.id]: event.target.value }));
                setChecks((current) => {
                  const updated = { ...current };
                  delete updated[item.id];
                  return updated;
                });
              }} className={`${textInput} mt-2`} />
              <button type="button" className={`${btnPrimary} mt-3`} disabled={saving} onClick={() => checkPractice(item)}><Localized value={EN.speakCheck} /></button>
              {result && <div className={`mt-3 rounded-xl p-3 text-sm ${result.correct ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-200' : 'bg-amber-50 text-amber-900 dark:bg-amber-950/30 dark:text-amber-100'}`} aria-live="polite">
                <Localized value={result.correct ? EN.speakFeedbackCorrect : result.skipped ? EN.speakFeedbackSkipped : EN.speakFeedbackTry} />
                <p className="mt-2"><strong><Localized value={EN.speakModelAnswer} />:</strong> {result.answer}</p>
                {!result.correct && result.nearest && <div className="mt-2">
                  <p><strong><Localized value={EN.speakClosestAnswer} />:</strong></p>
                  <p lang="en" className="mt-1 flex flex-wrap gap-1">
                    {result.diff?.map((part, index) => (
                      <span
                        key={`${part.word}-${index}`}
                        className={part.op === 'same' ? '' : part.op === 'missing' ? 'rounded bg-emerald-200 px-1 font-semibold text-emerald-950 dark:bg-emerald-500/30 dark:text-emerald-100' : 'rounded bg-rose-200 px-1 text-rose-950 line-through dark:bg-rose-500/30 dark:text-rose-100'}
                      >
                        {part.word}
                        {part.op !== 'same' && <span className="sr-only"> ({part.op === 'missing' ? 'missing word' : 'extra word'})</span>}
                      </span>
                    ))}
                  </p>
                </div>}
              </div>}
            </li>;
          })}
        </ol>
      </section>

      <nav className="mt-5 flex flex-wrap justify-between gap-3" aria-label="Lesson navigation">
        {mod.previous ? <Link className={btnSecondary} to={englishPaths.spokenLesson(mod.previous.id)}>← <Localized value={EN.speakPrevious} /></Link> : <span />}
        {mod.next ? <Link className={btnPrimary} to={englishPaths.spokenLesson(mod.next.id)}><Localized value={EN.speakNext} /> →</Link> : <Link className={btnPrimary} to={englishPaths.speak()}><Localized value={EN.speakTitle} /> →</Link>}
      </nav>
    </PageShell>
  );
}

export default function SpokenEnglishPage() {
  const { id } = useParams();
  const source = useDataSource();
  return id ? <SpokenLesson key={id} id={id} source={source} /> : <SpokenCourse source={source} />;
}
