import { lazy, Suspense, useEffect, useMemo } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './app/AuthContext';
import { DataSourceProvider } from './app/DataSourceContext';
import { createHttpDataSource } from './lib/httpDataSource';
/**
 * A page loaded on first visit (its own chunk). Once its code has arrived it renders at once, with no loading
 * step: so preloaded pages (below, and in tests) open instantly.
 */
const PAGES = [];
function lazyPage(load) {
  let Loaded = null;
  const remember = (m) => {
    Loaded = m.default;
    return m;
  };
  const Lazy = lazy(() => load().then(remember));
  function Page(props) {
    return Loaded ? <Loaded {...props} /> : <Lazy {...props} />;
  }
  Page.preload = () => (Loaded ? Promise.resolve() : load().then(remember));
  PAGES.push(Page);
  return Page;
}
/** Loads every page's code (tests; not used by the site, which loads pages as they are opened). */
export const preloadAllPages = () => Promise.all(PAGES.map((P) => P.preload()));

const CategorySelect = lazyPage(() => import('./pages/funnel/CategorySelect'));
const SubjectSelect = lazyPage(() => import('./pages/funnel/SubjectSelect'));
const TopicList = lazyPage(() => import('./pages/funnel/TopicList'));
const StudyPage = lazyPage(() => import('./pages/StudyPage'));
const MockTestPage = lazyPage(() => import('./pages/MockTestPage'));
const RetryPracticePage = lazyPage(() => import('./pages/RetryPracticePage'));
const CustomPracticePage = lazyPage(() => import('./pages/CustomPracticePage'));
const AuthPage = lazyPage(() => import('./pages/AuthPage'));
const PerformancePage = lazyPage(() => import('./pages/PerformancePage'));
const HomePage = lazyPage(() => import('./pages/HomePage'));
const TipsPage = lazyPage(() => import('./pages/TipsPage'));
const PrivacyPage = lazyPage(() => import('./pages/PrivacyPage'));
const SubjectPage = lazyPage(() => import('./pages/learn/SubjectPage'));
const GkDashboardPage = lazyPage(() => import('./pages/learn/GkDashboardPage'));
const GkChapterPage = lazyPage(() => import('./pages/learn/GkChapterPage'));
const GkRevisionPage = lazyPage(() => import('./pages/learn/GkRevisionPage'));
const ChapterPage = lazyPage(() => import('./pages/learn/ChapterPage'));
const QuizPage = lazyPage(() => import('./pages/learn/QuizPage'));
const AdminPage = lazyPage(() => import('./pages/AdminPage'));
const AdminLogin = lazyPage(() => import('./pages/AdminLogin'));
const BookmarksPage = lazyPage(() => import('./pages/BookmarksPage'));
const RevisePage = lazyPage(() => import('./pages/RevisePage'));
const RevisionPage = lazyPage(() => import('./pages/RevisionPage'));
const MyCoursePage = lazyPage(() => import('./pages/MyCoursePage'));
const CourseReaderPage = lazyPage(() => import('./pages/CourseReaderPage'));
const MistakesPage = lazyPage(() => import('./pages/MistakesPage'));
const StuckProblemsPage = lazyPage(() => import('./pages/StuckProblemsPage'));
const MockPapersPage = lazyPage(() => import('./pages/MockPapersPage'));
const MockPaperDetailPage = lazyPage(() => import('./pages/MockPaperDetailPage'));
const MockPaperAttemptPage = lazyPage(() => import('./pages/MockPaperAttemptPage'));
const MasteryPage = lazyPage(() => import('./pages/MasteryPage'));
const AnalysisPage = lazyPage(() => import('./pages/AnalysisPage'));
const SubjectAnalysisPage = lazyPage(() => import('./pages/SubjectAnalysisPage'));
const ChallengePage = lazyPage(() => import('./pages/ChallengePage'));
const LeaderboardPage = lazyPage(() => import('./pages/LeaderboardPage'));
const VocabularyPage = lazyPage(() => import('./pages/VocabularyPage'));
const PyqPage = lazyPage(() => import('./pages/PyqPage'));
const ModelPapersPage = lazyPage(() => import('./pages/ModelPapersPage'));
const PlanPage = lazyPage(() => import('./pages/PlanPage'));
const TargetExamPicker = lazyPage(() => import('./pages/TargetExamPicker'));
const MySyllabusPage = lazyPage(() => import('./pages/MySyllabusPage'));
const SyllabusMapPage = lazyPage(() => import('./pages/SyllabusMapPage'));
const RoadmapPage = lazyPage(() => import('./pages/RoadmapPage'));
const DiagnosticPage = lazyPage(() => import('./pages/DiagnosticPage'));
const IdoDashboardPage = lazyPage(() => import('./pages/IdoDashboardPage'));
const IdoPlanPage = lazyPage(() => import('./pages/IdoPlanPage'));
const GkTopicPage = lazyPage(() => import('./pages/learn/GkTopicPage'));
const GkDrillPage = lazyPage(() => import('./pages/learn/GkDrillPage'));
const BookHomePage = lazyPage(() => import('./pages/learn/BookHomePage'));
const BookChapterPage = lazyPage(() => import('./pages/learn/BookChapterPage'));
import CookieConsent from './components/auth/CookieConsent';
import { CardGridSkeleton } from './pages/funnel/FunnelLayout';

// English module (/english).
const EnglishHomePage = lazyPage(() => import('./pages/english/EnglishHomePage'));
const EnglishBookPage = lazyPage(() => import('./pages/english/EnglishBookPage'));
const EnglishChapterPage = lazyPage(() => import('./pages/english/EnglishChapterPage'));
const EnglishPartPage = lazyPage(() => import('./pages/english/EnglishPartPage'));
const EnglishQuizPage = lazyPage(() => import('./pages/english/EnglishQuizPage'));
const EnglishMistakesPage = lazyPage(() => import('./pages/english/EnglishMistakesPage'));
const EnglishWritePage = lazyPage(() => import('./pages/english/EnglishWritePage'));
const EnglishParagraphPage = lazyPage(() => import('./pages/english/EnglishParagraphPage'));
const EnglishWritingPathPage = lazyPage(() => import('./pages/english/EnglishWritingPathPage'));
const EnglishWritingPaperPage = lazyPage(() => import('./pages/english/EnglishWritingPaperPage'));
const EnglishWritingTaskPage = lazyPage(() => import('./pages/english/EnglishWritingTaskPage'));
const EnglishReadingPage = lazyPage(() => import('./pages/english/EnglishReadingPage'));
const EnglishReadingTestPage = lazyPage(() => import('./pages/english/EnglishReadingPage').then((m) => ({ default: m.EnglishReadingTestPage })));
const EnglishGamesPage = lazyPage(() => import('./pages/english/EnglishGamesPage'));
const EnglishGamePage = lazyPage(() => import('./pages/english/EnglishGamesPage').then((m) => ({ default: m.EnglishGamePage })));
const EnglishReadinessPage = lazyPage(() => import('./pages/english/EnglishReadinessPage'));
const SpokenEnglishPage = lazyPage(() => import('./pages/english/SpokenEnglishPage'));
const EnglishChapterTestPage = () => <EnglishQuizPage kind="chapter" />;
const EnglishRevisionPage = () => <EnglishQuizPage kind="revision" />;
// India Knowledge Hub (/learn/gk/india).
const IndiaHubPage = lazyPage(() => import('./pages/india/IndiaHubPage'));
const IndiaMapPage = lazyPage(() => import('./pages/india/IndiaMapPage'));
const IndiaSectionPage = lazyPage(() => import('./pages/india/IndiaSectionPage'));
const IndiaEntityPage = lazyPage(() => import('./pages/india/IndiaEntityPage'));
const PAGE_FALLBACK = (
  <div className="mx-auto max-w-4xl px-4 pt-10">
    <CardGridSkeleton count={3} />
  </div>
);

const USE_FIXTURES = import.meta.env.VITE_USE_FIXTURES === 'true';
// Offline fixtures only when asked for: otherwise they are left out of the build.
const fixtureSource = USE_FIXTURES ? (await import('./lib/dataSource')).createFixtureDataSource() : null;

/**
 * The selection funnel. The URL is the selection state: refresh, Back/Forward
 * and shared links all land on the same step. Unknown or missing segments
 * redirect to the nearest valid step (each page guards its own params), and
 * nothing defaults to a hard-coded topic.
 *
 *   /                                       Home: pick Math or English
 *   /learn                                  Learn Basics, Math tab (same page as /learn/math)
 *   /learn/:subject                         Math | English tabs, with that subject's chapters
 *   /learn/:subject/:chapter                lesson (basic -> advanced) + level quizzes
 *   /learn/:subject/:chapter/quiz/:level    quiz (beginner | intermediate | advanced), then answer review
 *
 * Exam-category funnel (no longer in the site navigation):
 *   /exams                                  1. CategorySelect
 *   /exams/:category                        2. SubjectSelect (+ language)
 *   /exams/:category/:subject               3. TopicList
 *   /exams/:category/:subject/:topicSlug    4. StudyPage (concept hub + practice)
 *   /mock/:sessionId                        CBT mock test (survives refresh), then the analytics dashboard
 *   /mock/:sessionId/retry                  5-question retry of the test's wrong answers
 *   /login, /register                       accounts (?next= returns to the page that sent the student)
 *   /me                                     My performance (signed-in only)
 *   /revision                               My revision list: bookmarked questions (signed-in only)
 *   /revise                                 Revise today: spaced-repetition queue of mistakes + bookmarks (signed-in)
 *   /mistakes                               Mistake notebook: still wrong / fixed (signed-in)
 *   /mastery                                Mastery map: every chapter as a coloured tile (signed-in)
 *   /challenge                              Daily challenge: same 5 mixed questions for everyone
 *   /leaderboard                            Weekly leaderboard, opt-in only (signed-in)
 */
export function AppRoutes() {
  return (
    // Every page is its own chunk, fetched when first opened: the first visit downloads only the page it shows.
    <Suspense fallback={PAGE_FALLBACK}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/tips" element={<TipsPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        {/* Rendered directly, not redirected: a <Navigate> paints one empty frame first. */}
        <Route path="/learn" element={<SubjectPage />} />
        <Route path="/learn/gk" element={<GkDashboardPage />} />
        <Route path="/learn/gk/revision" element={<GkRevisionPage />} />
        <Route path="/learn/gk/topic/:code" element={<GkTopicPage />} />
        <Route path="/learn/gk/drill/:id" element={<GkDrillPage />} />
        {/* Static "india" outranks the :chapter routes below (tested in india.test.jsx). */}
        <Route path="/learn/gk/india" element={<IndiaHubPage />} />
        <Route path="/learn/gk/india/map" element={<IndiaMapPage />} />
        <Route path="/learn/gk/india/:section" element={<IndiaSectionPage />} />
        <Route path="/learn/gk/india/:section/:id" element={<IndiaEntityPage />} />
        <Route path="/learn/gk/:chapter/book" element={<BookHomePage />} />
        <Route path="/learn/gk/:chapter/book/:code" element={<BookChapterPage />} />
        <Route path="/learn/gk/:chapter" element={<GkChapterPage />} />
        <Route path="/learn/:subject" element={<SubjectPage />} />
        <Route path="/learn/:subject/:chapter" element={<ChapterPage />} />
        <Route path="/learn/:subject/:chapter/quiz/:level" element={<QuizPage />} />
        <Route path="/english" element={<EnglishHomePage />} />
        <Route path="/english/book" element={<EnglishBookPage />} />
        <Route path="/english/book/:chapterId" element={<EnglishChapterPage />} />
        <Route path="/english/book/:chapterId/test" element={<EnglishChapterTestPage />} />
        <Route path="/english/book/:chapterId/:partId" element={<EnglishPartPage />} />
        <Route path="/english/book/:chapterId/:partId/practice" element={<EnglishQuizPage />} />
        <Route path="/english/revision" element={<EnglishRevisionPage />} />
        <Route path="/english/mistakes" element={<EnglishMistakesPage />} />
        <Route path="/english/write" element={<EnglishWritePage />} />
        <Route path="/english/write/p/:id" element={<EnglishParagraphPage />} />
        <Route path="/english/write/path" element={<EnglishWritingPathPage />} />
        <Route path="/english/write/paper/:id" element={<EnglishWritingPaperPage />} />
        <Route path="/english/write/t/:id" element={<EnglishWritingTaskPage />} />
        <Route path="/english/reading" element={<EnglishReadingPage />} />
        <Route path="/english/reading/:id" element={<EnglishReadingTestPage />} />
        <Route path="/english/games" element={<EnglishGamesPage />} />
        <Route path="/english/games/:id" element={<EnglishGamePage />} />
        <Route path="/english/readiness" element={<EnglishReadinessPage />} />
        <Route path="/english/speak" element={<SpokenEnglishPage />} />
        <Route path="/english/speak/:id" element={<SpokenEnglishPage />} />
        <Route path="/vocabulary" element={<VocabularyPage />} />
        <Route path="/pyq" element={<PyqPage />} />
        <Route path="/model-papers" element={<ModelPapersPage />} />
        <Route path="/plan" element={<PlanPage />} />
        <Route path="/choose-exam" element={<TargetExamPicker />} />
        <Route path="/my-syllabus" element={<MySyllabusPage />} />
        <Route path="/syllabus-map/:examCode" element={<SyllabusMapPage />} />
        <Route path="/roadmap/:examCode" element={<RoadmapPage />} />
        <Route path="/starting-level" element={<DiagnosticPage />} />
        <Route path="/ido" element={<IdoDashboardPage />} />
        <Route path="/plan/ido" element={<IdoPlanPage />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/:tab?" element={<AdminPage />} />
        <Route path="/exams">
          <Route index element={<CategorySelect />} />
          <Route path=":category" element={<SubjectSelect />} />
          <Route path=":category/:subject" element={<TopicList />} />
          <Route path=":category/:subject/:topicSlug" element={<StudyPage />} />
        </Route>
        <Route path="/mock/:sessionId" element={<MockTestPage />} />
        <Route path="/mock/:sessionId/retry" element={<RetryPracticePage />} />
        <Route path="/practice/custom/:sessionId" element={<CustomPracticePage />} />
        <Route path="/login" element={<AuthPage mode="login" />} />
        <Route path="/register" element={<AuthPage mode="register" />} />
        <Route path="/me" element={<PerformancePage />} />
        {/* F13: /revision is the ONE revision page; the bookmark list moved under it. */}
        <Route path="/revision" element={<RevisionPage />} />
        <Route path="/my-course" element={<MyCoursePage />} />
        <Route path="/my-course/:id" element={<CourseReaderPage />} />
        <Route path="/revision/bookmarks" element={<BookmarksPage />} />
        <Route path="/revise" element={<RevisePage />} />
        <Route path="/mistakes" element={<MistakesPage />} />
        <Route path="/math/stuck" element={<StuckProblemsPage />} />
        <Route path="/mocks" element={<MockPapersPage />} />
        <Route path="/mocks/:paperId" element={<MockPaperDetailPage />} />
        <Route path="/mocks/:paperId/attempt/:attemptId" element={<MockPaperAttemptPage />} />
        <Route path="/mastery" element={<MasteryPage />} />
        <Route path="/analysis" element={<AnalysisPage />} />
        <Route path="/analysis/:subject" element={<SubjectAnalysisPage />} />
        <Route path="/challenge" element={<ChallengePage />} />
        <Route path="/leaderboard" element={<LeaderboardPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}

export default function App() {
  const source = useMemo(() => fixtureSource || createHttpDataSource(), []);
  // Once the first page is up and the browser is idle, fetch the pages of the main menu, so opening them is instant.
  useEffect(() => {
    const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 1500));
    idle(() => [HomePage, SubjectPage, GkDashboardPage, RevisionPage, PyqPage, BookHomePage, BookChapterPage, PerformancePage].forEach((P) => P.preload().catch(() => {})));
  }, []);
  return (
    <DataSourceProvider source={source}>
      <AuthProvider>
        {/* Page changes keep the current page on screen until the next one has loaded (no skeleton flash). */}
        <BrowserRouter future={{ v7_startTransition: true }}>
          <AppRoutes />
          <CookieConsent />
        </BrowserRouter>
      </AuthProvider>
    </DataSourceProvider>
  );
}
