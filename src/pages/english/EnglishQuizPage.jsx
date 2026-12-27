import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useDataSource } from '../../app/DataSourceContext';
import PageShell from '../../components/navigation/PageShell';
import { Localized } from '../../components/topic-hub/Localized';
import { CardGridSkeleton, LoadError } from '../funnel/FunnelLayout';
import { ProgressBar } from '../learn/BookHomePage';
import useEnglishProgress from '../../hooks/useEnglishProgress';
import { finishedLessons, readLocal } from '../../lib/englishProgress';
import { EN, englishPaths } from '../../lib/englishCopy';
import { btnPrimary, btnSecondary, card, chip } from './shared';
import { ItemFeedback, ItemInput, isAnswered } from './QuizItems';
import EnglishResultView from './EnglishResultView';
import { WriteResult } from './EnglishWritePage';

/** Written answers that can be right in more ways than the accepted list: the AI can be asked (practice, signed in). */
const AI_CHECK_TYPES = new Set(['translate', 'build', 'correct']);

const CHAPTER_ID = /^L[0-6]-\d{2}$/;
const PART_ID = /^L[0-6]-\d{2}-p\d{2}$/;
const CONCEPT_ID = /^[a-z0-9_]+(\.[a-z0-9_]+)*$/;

/** What is sent for an answer (the order tiles' positions stay in the browser). */
const toResponse = (value) => {
  if (!value) return undefined;
  const { picked, ...rest } = value;
  return rest;
};

/**
 * Practice / test / recall for one lesson (/english/book/:chapterId/:partId/practice[?mode=test|recall]) (&size=10: a short practice), the
 * chapter test (/english/book/:chapterId/test[?mode=practice]), and the revision test across
 * lessons (/english/revision[?concepts=a,b&mode=practice], signed in; the notebook's "practise these" sends concepts). One question at a time. Practice: "Check" shows the answer straight away.
 * Test: answers are shown after submitting. Marking happens on the server.
 */
export default function EnglishQuizPage({ kind = 'part' }) {
  const { chapterId, partId } = useParams();
  const [params] = useSearchParams();
  const source = useDataSource();
  const { signedIn, ready: authReady } = useEnglishProgress();
  const conceptKey = kind === 'revision' ? (params.get('concepts') || '').split(',').filter((c) => CONCEPT_ID.test(c) && c.length <= 80).slice(0, 20).join(',') : '';
  const focused = conceptKey !== '';
  const recall = kind === 'part' && params.get('mode') === 'recall'; // 3 questions from memory, marked at the end
  const size = Number(params.get('size')) === 10 ? 10 : null;
  const mode = recall ? 'test' : kind !== 'part' ? (params.get('mode') === 'practice' ? 'practice' : 'test') : params.get('mode') === 'test' ? 'test' : 'practice';
  const valid = kind === 'revision' || (kind === 'chapter' && CHAPTER_ID.test(chapterId || '')) || (PART_ID.test(partId || '') && partId.startsWith(`${chapterId}-`));

  const [quiz, setQuiz] = useState(null);
  const [error, setError] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [checked, setChecked] = useState({});
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const [aiChecks, setAiChecks] = useState({});

  const needsSignIn = kind === 'revision' && authReady && !signedIn;

  useEffect(() => {
    if (!valid || needsSignIn || (kind === 'revision' && !authReady)) return undefined;
    let live = true;
    setQuiz(null);
    setError(null);
    setResult(null);
    setAnswers({});
    setChecked({});
    setAiChecks({});
    setIndex(0);
    const done = recall || kind === 'revision' ? [] : finishedLessons(readLocal(), partId || chapterId); // a guest's; the server knows a student's
    const studied = done.length > 0 && { studied: done };
    const start = kind === 'revision'
      ? source.startEnglishRevision(focused ? { mode, concepts: conceptKey.split(',') } : { mode })
      : kind === 'chapter'
        ? source.startEnglishChapterQuiz({ chapterId, mode, ...studied })
        : source.startEnglishQuiz({ partId, mode, ...(recall && { recall: true }), ...(size && { size }), ...studied });
    start.then((q) => live && setQuiz(q)).catch((e) => live && setError(e));
    return () => {
      live = false;
    };
  }, [source, kind, chapterId, partId, mode, size, recall, conceptKey, focused, valid, needsSignIn, authReady, attempt]);

  const items = quiz?.items || [];
  const item = items[index];
  const answeredCount = useMemo(() => items.filter((it) => isAnswered(it, answers[it.id])).length, [items, answers]);
  const setAnswer = useCallback((id, value) => setAnswers((a) => ({ ...a, [id]: value })), []);

  async function check() {
    if (!item || !isAnswered(item, answers[item.id])) return;
    setBusy(true);
    try {
      const r = await source.checkEnglishItem({ quizToken: quiz.quizToken, itemId: item.id, response: toResponse(answers[item.id]) });
      setChecked((c) => ({ ...c, [item.id]: r }));
    } catch (e) {
      setError(e);
    } finally {
      setBusy(false);
    }
  }

  async function aiCheck() {
    const id = item.id;
    setAiChecks((a) => ({ ...a, [id]: { busy: true } }));
    try {
      const r = await source.aiCheckEnglishItem({ quizToken: quiz.quizToken, itemId: id, text: answers[id].text.trim() });
      setAiChecks((a) => ({ ...a, [id]: { result: r } }));
    } catch (e) {
      setAiChecks((a) => ({ ...a, [id]: { error: e } }));
    }
  }

  async function submit() {
    setBusy(true);
    try {
      const responses = items.filter((it) => isAnswered(it, answers[it.id])).map((it) => ({ itemId: it.id, response: toResponse(answers[it.id]) }));
      const r = await source.submitEnglishQuiz({ quizToken: quiz.quizToken, responses });
      setResult(r);
      if (typeof window.scrollTo === 'function') window.scrollTo({ top: 0 });
    } catch (e) {
      setError(e);
    } finally {
      setBusy(false);
    }
  }

  const title = focused ? EN.mistakes.practiseTitle : kind === 'chapter' ? EN.chapterTest.title : kind === 'revision' ? EN.quiz.revisionTitle : recall ? EN.quiz.recallTitle : mode === 'test' ? EN.quiz.testTitle : EN.quiz.practiceTitle;
  const back = focused ? englishPaths.mistakes() : kind === 'revision' ? englishPaths.book() : kind === 'chapter' ? englishPaths.chapter(chapterId) : englishPaths.part(partId || '');
  const nothing = error?.code === 'NOTHING_TO_REVISE';
  const notFound = !valid || error?.status === 404;

  return (
    <PageShell className="max-w-3xl pb-24 pt-4 sm:pt-8">
      <nav aria-label="Breadcrumb" className="text-sm">
        <Link to={back} className="font-semibold text-indigo-700 hover:underline dark:text-indigo-300">
          ← <Localized value={focused ? EN.mistakes.title : kind === 'revision' ? EN.backToBook : kind === 'chapter' ? EN.chapterTest.back : EN.quiz.backToLesson} />
        </Link>
      </nav>
      <header className="mt-3">
        <Localized value={title} as="h1" className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white" />
        {quiz?.title && <Localized value={quiz.title} as="p" className="mt-1 text-slate-600 dark:text-slate-300" />}
        {recall && <Localized value={EN.quiz.recallSub} as="p" className="mt-1 text-slate-600 dark:text-slate-300" />}
        {kind === 'revision' && <Localized value={focused ? EN.mistakes.practiseSub : EN.quiz.revisionSub} as="p" className="mt-1 text-slate-600 dark:text-slate-300" />}
      </header>

      {needsSignIn && (
        <div className={`${card} mt-6`}>
          <Localized value={EN.quiz.revisionSignIn} as="p" className="text-slate-800 dark:text-slate-100" />
          <Link to={`/login?next=${encodeURIComponent(englishPaths.revision())}`} className={`${btnPrimary} mt-4`}><Localized value={EN.quiz.logIn} /></Link>
        </div>
      )}
      {notFound && <p role="alert" className={`${card} mt-6`}><Localized value={kind === 'chapter' ? EN.notFound : EN.partNotFound} /></p>}
      {nothing && (
        <div role="alert" className={`${card} mt-6`}>
          <Localized value={EN.quiz.nothingToRevise} as="p" />
          <Link to={englishPaths.book()} className={`${btnSecondary} mt-4`}><Localized value={EN.openBook} /></Link>
        </div>
      )}
      {error && !notFound && !nothing && (
        <div className="mt-6"><LoadError error={error} onRetry={() => setAttempt((n) => n + 1)} /></div>
      )}
      {valid && !needsSignIn && !error && !quiz && (
        <div className="mt-6" aria-busy="true">
          <Localized value={EN.quiz.loading} as="p" className="mb-3 text-slate-600 dark:text-slate-300" />
          <CardGridSkeleton count={1} height="h-64" />
        </div>
      )}

      {quiz && result && (
        <EnglishResultView
          items={items}
          result={result}
          signedIn={signedIn}
          onRetry={() => setAttempt((n) => n + 1)}
          backTo={back}
          {...(kind === 'chapter' && { backLabel: EN.chapterTest.back })}
        />
      )}

      {quiz && !result && item && (
        <section className="mt-6 space-y-5" aria-label="Question">
          <div>
            <div className="flex items-center justify-between text-sm font-semibold text-slate-600 dark:text-slate-300">
              <Localized value={EN.quiz.questionOf(index + 1, items.length)} />
              <Localized value={EN.quiz.answered(answeredCount, items.length)} />
            </div>
            <div className="mt-2"><ProgressBar percent={Math.round(((index + 1) / items.length) * 100)} label={EN.quiz.questionOf(index + 1, items.length).en} /></div>
          </div>

          <div className={card}>
            <div className="mb-3 flex flex-wrap gap-1.5">
              <span className={`${chip} bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300`}>{'★'.repeat(item.difficulty)}</span>
              {item.review && <Localized value={EN.quiz.fromEarlier} className={`${chip} bg-violet-100 text-violet-800 dark:bg-violet-500/20 dark:text-violet-200`} />}
            </div>
            <ItemInput key={item.id} item={item} value={answers[item.id]} onChange={(v) => setAnswer(item.id, v)} disabled={Boolean(checked[item.id]) || busy} />
            {checked[item.id] && <div className="mt-4"><ItemFeedback item={item} result={checked[item.id]} /></div>}
            {signedIn && checked[item.id] && !checked[item.id].correct && !checked[item.id].skipped && AI_CHECK_TYPES.has(item.type) && answers[item.id]?.text && (
              <div className="mt-4">
                {!aiChecks[item.id]?.result && (
                  <div className="flex flex-wrap items-center gap-3">
                    <button type="button" className={btnSecondary} disabled={aiChecks[item.id]?.busy} onClick={aiCheck}>
                      <Localized value={aiChecks[item.id]?.busy ? EN.quiz.aiChecking : EN.quiz.aiCheck} />
                    </button>
                    <Localized value={EN.quiz.aiCheckNote} className="text-xs text-slate-500 dark:text-slate-400" />
                  </div>
                )}
                {aiChecks[item.id]?.error && <p role="alert" className="mt-2 text-sm text-rose-700 dark:text-rose-300">{aiChecks[item.id].error.message}</p>}
                {aiChecks[item.id]?.result && <WriteResult result={aiChecks[item.id].result} />}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button type="button" className={btnSecondary} disabled={index === 0} onClick={() => setIndex((i) => i - 1)}>
              ← <Localized value={EN.quiz.previous} />
            </button>
            <div className="flex flex-wrap gap-3">
              {mode === 'practice' && !checked[item.id] && (
                <button type="button" className={btnSecondary} disabled={busy || !isAnswered(item, answers[item.id])} onClick={check}>
                  <Localized value={EN.quiz.check} />
                </button>
              )}
              {index < items.length - 1 ? (
                <button type="button" className={btnPrimary} onClick={() => setIndex((i) => i + 1)}>
                  <Localized value={EN.quiz.next} /> →
                </button>
              ) : (
                <button type="button" className={btnPrimary} disabled={busy} onClick={submit}>
                  <Localized value={busy ? EN.quiz.submitting : EN.quiz.submit} />
                </button>
              )}
            </div>
          </div>
          {index === items.length - 1 && answeredCount < items.length && (
            <Localized value={EN.quiz.unansweredWarn(items.length - answeredCount)} as="p" className="text-sm text-amber-800 dark:text-amber-200" />
          )}
        </section>
      )}
    </PageShell>
  );
}
