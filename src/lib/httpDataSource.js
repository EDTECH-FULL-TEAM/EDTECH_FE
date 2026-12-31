import { ApiError, request } from './api';
import { createGkFactPracticeSource, createGkDrillPracticeSource, createHttpPracticeSource, createPyqPracticeSource } from './practiceSource';
import { bookApi, createBookPracticeSource } from './bookSource';
import { englishApi } from './englishSource';
import { indiaApi } from './indiaSource';

/**
 * Everything the pages read, behind one interface, so pages never know
 * whether they talk to the API or to the offline fixtures:
 *
 *   listCategories(language)                      -> { categories }
 *   getCategory(category, language)               -> { category, subjects }
 *   getSubject(category, subject, language)       -> { category, subject, topics }
 *   getTopicSummary({ category, subject, topic }) -> summary | null (no sheet yet)
 *   getTopicPatterns({ subject, topic })          -> { patterns } question patterns ([] when none yet)
 *   practiceSource({ category, subject, topic })  -> practice source for the arena
 *   getPyqFilters()                               -> { exams: [{ name, count, years, papers }], topics }
 *   getPyqProgress(subject)                       -> { topics: { polity: { total, attempted, solved } } } (signed in)
 *   getStudyPlan(budget) / getPlanProgress() / startPlan({ startDate, reset, budget, examDate }) / setPlanTasks({ done, undone }) -> 60-day Clerkship plan
 *   createPlanTest(day, { budget, language }) / checkPlanTest(day, { testToken, answers }) -> plan tests
 *   peekPlanTest(day, { testToken, questionId, selectedOptionId }) / peekIdoTest(body) / peekLearnQuiz(body)
 *                                                 -> one question's answer + explanation mid-test (not recorded)
 *   getPriorities()                               -> { paperCount, rule, subjects: { gs: { topics: { polity: { share, papers, level } } } } }
 *   pyqPracticeSource({ exam, year, subject, topic }) -> arena source over previous-year questions
 *   createMock(payload)                           -> mock session (questions without answers)
 *   getMockSession(sessionId)                     -> active session, or its result once submitted
 *   submitMock({ sessionId, responses })          -> result
 *   getMockAnalytics(sessionId)                   -> result + review + topics + peers + cut-offs + lossReasons
 *   setLossReason(sessionId, { seq, reason })     -> { lossReasons } ("Why did I lose marks?" tag; null clears)
 *   getCustomTestOptions(subject, language) / previewCustomTest(body) / createCustomTest(body)
 *   checkCustomAnswer(sessionId, { questionId, selectedOptionId }) / getCustomTestReport(sessionId)
 *   getCustomTestHistory(subject)                 -> custom chapter tests (signed-in, http only)
 *   getLearningOverview(language)                 -> Math + English learning health and current focus (signed in)
 *   getLearningAnalysis(subject, language)        -> one subject's full learning analysis (quant | english)
 *   logStudyTime({ subject, topic, seconds, section, sectionsTotal }) -> lesson reading heartbeat
 *   setSkipReason(questionId, reason)             -> the student's own reason for a skipped question
 *   getMe()                                       -> { user } (user is null when signed out)
 *   setTargetExam({ examCode, examDate, dailyStudyMinutes, preferredLanguage })
 *                                              -> { user } (PUT /me/target-exam)
 *   getTargetExamOptions()                        -> [{ code, name, category, support, hasPlan, planCode, planRoute, pyqCount, hasPattern, patternAsOf, sourceUrl, stages }]
 *   getDiagnostic() / startDiagnostic({ language }) / submitDiagnostic({ testToken, answers }) / skipDiagnostic()
 *                                                 -> F7 starting-level diagnostic: offer/state, test, result
 *   getTargetExamSyllabus()                       -> { exam, pattern, subjects, readiness, countdown } (422 NO_TARGET_EXAM when none set)
 *   login({ email, password })                    -> { user }
 *   register({ name, email, password })           -> { user }
 *   logout()
 *   getPerformance()                              -> practice + mock history of the signed-in student
 *   listBookmarks({ subject?, topic?, offset })   -> revision list: { total, hasMore, groups, items }
 *   verifyAnswer({ questionId, selectedOptionId }) -> verify-answer payload (answer + explanation)
 *   setBookmark(questionId, on)                    -> bookmark / remove
 *   getReviewSummary()                             -> { dueToday, active, mastered, mistakesActive, nextDueAt }
 *   getReviewDue()                                 -> { items } today's revision queue (no answers)
 *   answerReview({ questionId, selectedOptionId }) -> verify payload + { review: { status, streak, nextDueAt } }
 *   getMistakes({ status, subject?, topic?, offset }) -> mistake notebook page
 *   getStuckProblems()                            -> Math "I'm Stuck": My Stuck Problems (signed-in)
 *   getStuckSummary()                             -> the home card: top gap, most stuck chapters, next action
 *   listModelPapers() / startModelPaper(code, { language })  -> fixed full-length exam-pattern papers
 *   listMockPapers() / getMockPaper(paperId) / listMyMockPaperAttempts(paperId) / startMockPaperAttempt(paperId)
 *   getMockPaperAttempt(attemptId) / submitMockPaperAttempt(attemptId, { answers }) -> Mock Papers (signed-in)
 *   listAdminMockPapers() / createMockPaper(body) / getAdminMockPaper(paperId) / updateMockPaper(paperId, body)
 *   publishMockPaper(paperId) / unpublishMockPaper(paperId) / deleteMockPaper(paperId) -> Mock Papers admin
 *   getInsights()                                  -> { mastery, counts, weakPatterns, badges, streak }
 *   getLeaderboard() / setLeaderboardOptIn(optIn)  -> weekly opt-in leaderboard
 *   getChallenge()                                 -> today's daily challenge { day, questions, done }
 *   submitChallenge({ answers })                   -> { results, score, firstAttempt }
 *   listLearnSubjects()                           -> { subjects }   Learn section: Math, English
 *   getLearnSubject(subject)                      -> { subject, chapters }
 *   getLearnChapter(subject, topic)               -> { subject, topic, title, lesson, levels, previous, next }
 *   createLearnQuiz({ subject, topic, level, exclude }) -> quiz (questions without answers)
 *   checkLearnQuiz({ subject, topic, answers })   -> { results, score }
 *   getLearnProgress() / putLearnProgress(entries) -> { progress } the signed-in student's Learn progress
 *   getGkCards()                                  -> { signedIn, cards } GK dashboard (real counts; progress when signed in)
 *   listGkFacts({ card, subtopic, q, difficulty, exam, year, month, offset, limit }) -> { facts, pagination }
 *   getGkCurrentAffairsMonths()                   -> { months: [{ year, month, factCount, categories: [{ code, factCount }] }] }
 *   getGkFact(code) / getGkCardPacks(card) / getGkFactPyqs(code) / gkFactPracticeSource(code) -> GK topic packs
 *   getGkDrills() / gkDrillPracticeSource(id) -> GK confusion drills
 *   getImportantDays()                            -> { months: [{ month, rows, sources }], similarNames, confusedPairs }
 *   listVocabularyWords(filters)                  -> { words, total, offset, limit }
 *   createVocabularyPracticeSession({ mode })     -> { sessionToken, questions }
 *   createVocabularyReviewQuiz(type, count)       -> spaced revision as MCQs (Bengali meaning / synonym / antonym);
 *                                                    answer with answerVocabularyPractice (result has `review`)
 *   getBook(book) / getBookChapter(book, code) / getBookProgress(book) / saveBookReading / saveBookResult
 *   bookPracticeSource(book, code, { mode, sections, preview, onChecked }) -> study books (lib/bookSource.js)
 *   getEnglishCourse() / getEnglishToday() / getEnglishChapter(id) / getEnglishPart(id) / getEnglishProgress() / saveEnglishProgress(body)
 *   getIndiaHub() / getIndiaMap() / searchIndia(q) / getIndiaSection(section) / getIndiaEntity(section, id) / getIndiaProgress() / saveIndiaProgress(section, id, body)
 *   startEnglishQuiz / startEnglishChapterQuiz / startEnglishRevision / checkEnglishItem / submitEnglishQuiz / getEnglishResults / getEnglishResult /
 *   getEnglishMistakes / updateEnglishMistake / analyzeEnglishWriting / getEnglishWriteHistory / getEnglishWriting /
 *   getEnglishWriteStats / getEnglishParagraphs / getEnglishParagraph / getEnglishParagraphModel / checkEnglishParagraph /
 *   aiCheckEnglishItem / getSpokenCourse / getSpokenModule /
 *   checkSpokenPractice / getSpokenProgress / saveSpokenProgress
 *                                                 -> English Book (lib/englishSource.js); needs the server
 */
export function createHttpDataSource() {
  const lang = (language) => `language=${encodeURIComponent(language)}`;
  return {
    kind: 'http',
    listCategories: (language) => request(`/catalog/categories?${lang(language)}`),
    getCategory: (category, language) => request(`/catalog/categories/${category}?${lang(language)}`),
    getSubject: (category, subject, language) =>
      request(`/catalog/categories/${category}/subjects/${subject}?${lang(language)}`),
    async getTopicSummary({ category, subject, topic }) {
      const qs = new URLSearchParams({ category, subject, topic });
      try {
        return (await request(`/practice/topic-summary?${qs}`)).summary;
      } catch (err) {
        if (err instanceof ApiError && err.status === 404) return null; // topic exists, notes not written yet
        throw err;
      }
    },
    getTopicPatterns: ({ subject, topic }) => request(`/practice/patterns?${new URLSearchParams({ subject, topic })}`),
    practiceSource: (route) => createHttpPracticeSource(route),
    getPyqFilters: () => request('/pyq/filters'),
    getPriorities: (exam) => request(exam ? `/pyq/priorities?exam=${encodeURIComponent(exam)}` : '/pyq/priorities'),
    getPyqProgress: (subject) => request(`/me/pyq-progress?subject=${subject}`),
    getStudyPlan: (budget) => request(`/plan/clerkship-60${budget ? `?budget=${budget}` : ''}`),
    createPlanTest: (day, body) => request(`/plan/clerkship-60/days/${day}/test`, { method: 'POST', body }),
    checkPlanTest: (day, body) => request(`/plan/clerkship-60/days/${day}/test/check`, { method: 'POST', body }),
    peekPlanTest: (day, body) => request(`/plan/clerkship-60/days/${day}/test/peek`, { method: 'POST', body }),
    getPlanProgress: () => request('/plan/clerkship-60/progress'),
    startPlan: (body) => request('/plan/clerkship-60/progress', { method: 'PUT', body }),
    setPlanTasks: (body) => request('/plan/clerkship-60/tasks', { method: 'POST', body }),
    getIdoPlan: (days, budget) => request(`/plan/ido?days=${days ?? 60}&budget=${budget ?? 180}`),
    getIdoProgress: () => request('/plan/ido/progress'),
    startIdoPlan: (body) => request('/plan/ido/progress', { method: 'PUT', body }),
    setIdoTasks: (body) => request('/plan/ido/tasks', { method: 'POST', body }),
    createIdoPlanTest: (day, body) => request(`/plan/ido/days/${day}/test`, { method: 'POST', body }),
    createIdoFullMock: (body) => request('/plan/ido/test/full-mock', { method: 'POST', body }),
    createIdoSectional: (section, body) => request(`/plan/ido/test/section/${section}`, { method: 'POST', body }),
    checkIdoTest: (body) => request('/plan/ido/test/check', { method: 'POST', body }),
    peekIdoTest: (body) => request('/plan/ido/test/peek', { method: 'POST', body }),
    pyqPracticeSource: (filters) => createPyqPracticeSource(filters),
    createMock: (payload) => request('/mock/create-session', { method: 'POST', body: payload }),
    getMockSession: (sessionId) => request(`/mock/session/${sessionId}`),
    submitMock: (payload) => request('/mock/submit-session', { method: 'POST', body: payload }),
    getMockAnalytics: (sessionId) => request(`/mock/session/${sessionId}/analytics`),
    setLossReason: (sessionId, body) => request(`/mock/session/${sessionId}/loss-reason`, { method: 'PUT', body }),
    // Custom chapter tests (signed-in): built from chosen chapters, stored as mock sessions.
    getCustomTestOptions: (subject, language = 'en') => request(`/custom-tests/options?subject=${subject}&${lang(language)}`),
    previewCustomTest: (body) => request('/custom-tests/preview', { method: 'POST', body }),
    createCustomTest: (body) => request('/custom-tests', { method: 'POST', body }),
    retakeCustomTest: (sessionId, body) => request(`/custom-tests/${sessionId}/retake`, { method: 'POST', body }),
    checkCustomAnswer: (sessionId, body) => request(`/custom-tests/${sessionId}/check`, { method: 'POST', body }),
    getCustomTestReport: (sessionId) => request(`/custom-tests/${sessionId}/report`),
    getCustomTestHistory: (subject) => request(`/custom-tests/history?subject=${subject}`),
    getLearningOverview: (language = 'en') => request(`/me/analysis?tz=${-new Date().getTimezoneOffset()}&language=${language}`),
    getLearningAnalysis: (subject, language = 'en') => request(`/me/analysis/${subject}?tz=${-new Date().getTimezoneOffset()}&language=${language}`),
    logStudyTime: (body) => request('/me/study-log', { method: 'POST', body }),
    setSkipReason: (questionId, reason) => request(`/me/skips/${questionId}`, { method: 'PUT', body: { reason } }),
    // The session is an httpOnly cookie set by the server; the token in the body is for non-browser clients.
    // GET /me returns the same { user } shape as /auth/me, including user.targetExam when set.
    getMe: () => request('/me'),
    setTargetExam: ({ examCode, examDate, dailyStudyMinutes, preferredLanguage }) => request('/me/target-exam', { method: 'PUT', body: { examCode, examDate, dailyStudyMinutes, preferredLanguage } }),
    // The server returns { language, exams } — unwrap to the array the picker reads.
    getTargetExamOptions: () => request('/me/target-exam/options').then((d) => (Array.isArray(d) ? d : d?.exams ?? [])),
    getTargetExamSyllabus: () => request('/me/target-exam/syllabus'),
    getSyllabusMap: (examCode) => request(`/me/target-exam/syllabus-map/${encodeURIComponent(examCode)}`),
    // The study order of an exam, with the student's progress when signed in.
    getRoadmap: (examCode) => request(`/roadmap/${encodeURIComponent(examCode)}?tz=${-new Date().getTimezoneOffset()}`),
    // F3: the ONE "Today's Study" list (revision, plan day, weak/unfinished
    // priorities, PYQ, GK) — the home page renders exactly this.
    getToday: () => request(`/me/today?tz=${-new Date().getTimezoneOffset()}`),
    // F7 Find My Starting Level: optional diagnostic for the target exam.
    // F9/F10 unified mastery: every chapter's stage, score and evidence (optional subject).
    getMastery: (subject) => request(subject ? `/me/mastery?subject=${subject}` : '/me/mastery'),
    getDiagnostic: () => request('/me/diagnostic'),
    startDiagnostic: (body) => request('/me/diagnostic/start', { method: 'POST', body }),
    submitDiagnostic: (body) => request('/me/diagnostic/submit', { method: 'POST', body }),
    skipDiagnostic: () => request('/me/diagnostic/skip', { method: 'POST' }),
    login: (body) => request('/auth/login', { method: 'POST', body }),
    register: (body) => request('/auth/register', { method: 'POST', body }),
    logout: () => request('/auth/logout', { method: 'POST' }),
    // Minutes east of UTC, so "today" and the streak follow the student's clock.
    getPerformance: () => request(`/me/performance?tz=${-new Date().getTimezoneOffset()}`),
    listBookmarks: ({ subject, topic, offset = 0 } = {}) =>
      request(`/practice/bookmarks?${new URLSearchParams({ offset: String(offset), ...(subject && { subject }), ...(topic && { topic }) })}`),
    verifyAnswer: (body) => request('/practice/verify-answer', { method: 'POST', retry: true, body }),
    setBookmark: (questionId, on) => request(`/practice/bookmarks/${questionId}`, { method: on ? 'PUT' : 'DELETE' }),
    // tz = minutes east of UTC, so "today" follows the student's clock.
    getReviewSummary: () => request(`/review/summary?tz=${-new Date().getTimezoneOffset()}`),
    // { pyq: true } = F13 PYQ revision: the same queue, real previous-year questions only.
    getReviewDue: ({ pyq = false } = {}) => request(`/review/due?tz=${-new Date().getTimezoneOffset()}${pyq ? '&pyq=1' : ''}`),
    // F13: the one Revision page summary (due today, mistakes, bookmarks, weak topics, PYQs, words).
    getRevisionHub: () => request(`/me/revision?tz=${-new Date().getTimezoneOffset()}`),
    answerReview: (body) => request('/review/answer', { method: 'POST', body }),
    getInsights: () => request(`/me/insights?tz=${-new Date().getTimezoneOffset()}`),
    getLeaderboard: () => request('/me/leaderboard'),
    setLeaderboardOptIn: (optIn) => request('/me/leaderboard', { method: 'PUT', body: { optIn } }),
    getChallenge: () => request(`/challenge/today?tz=${-new Date().getTimezoneOffset()}`),
    submitChallenge: ({ answers }) => request('/challenge/today', { method: 'POST', body: { tz: -new Date().getTimezoneOffset(), answers } }),
    getStuckProblems: () => request('/me/stuck'),
    getStuckSummary: () => request('/me/stuck/summary'),
    // Mock Papers (pasted papers, separate from the main question bank): the
    // server returns { success: true, data } and request() unwraps to data.
    // Fixed full-length model papers in the official exam pattern; without an exam, the first one.
    listModelPapers: ({ exam } = {}) => request(`/model-papers${exam ? `?exam=${encodeURIComponent(exam)}` : ''}`),
    startModelPaper: (code, body) => request(`/model-papers/${encodeURIComponent(code)}/start`, { method: 'POST', body }),
    listMockPapers: () => request('/mock-papers'),
    // Real papers of the named exams; open to everyone, own attempts when signed in.
    listOfficialPapers: (exams) => request(`/mock-papers/official?exams=${encodeURIComponent(exams.join(','))}`),
    getMockPaper: (paperId) => request(`/mock-papers/${encodeURIComponent(paperId)}`),
    listMyMockPaperAttempts: (paperId) => request(`/mock-papers/${encodeURIComponent(paperId)}/attempts`),
    startMockPaperAttempt: (paperId) => request(`/mock-papers/${encodeURIComponent(paperId)}/attempts`, { method: 'POST' }),
    getMockPaperAttempt: (attemptId) => request(`/mock-papers/attempts/${encodeURIComponent(attemptId)}`),
    submitMockPaperAttempt: (attemptId, body) => request(`/mock-papers/attempts/${encodeURIComponent(attemptId)}/submit`, { method: 'POST', body }),
    listAdminMockPapers: () => request('/admin/mock-papers'),
    createMockPaper: (body) => request('/admin/mock-papers', { method: 'POST', body }),
    getAdminMockPaper: (paperId) => request(`/admin/mock-papers/${encodeURIComponent(paperId)}`),
    updateMockPaper: (paperId, body) => request(`/admin/mock-papers/${encodeURIComponent(paperId)}`, { method: 'PUT', body }),
    publishMockPaper: (paperId) => request(`/admin/mock-papers/${encodeURIComponent(paperId)}/publish`, { method: 'POST' }),
    unpublishMockPaper: (paperId) => request(`/admin/mock-papers/${encodeURIComponent(paperId)}/unpublish`, { method: 'POST' }),
    deleteMockPaper: (paperId) => request(`/admin/mock-papers/${encodeURIComponent(paperId)}`, { method: 'DELETE' }),
    getMistakes: ({ status = 'active', subject, topic, offset = 0 } = {}) =>
      request(`/review/mistakes?${new URLSearchParams({ status, offset: String(offset), ...(subject && { subject }), ...(topic && { topic }) })}`),
    listLearnSubjects: () => request('/learn/subjects'),
    getLearnSubject: (subject) => request(`/learn/subjects/${subject}`),
    getLearnChapter: (subject, topic) => request(`/learn/subjects/${subject}/chapters/${topic}`),
    createLearnQuiz: (body) => request('/learn/quiz', { method: 'POST', body }),
    checkLearnQuiz: (body) => request('/learn/quiz/check', { method: 'POST', body }),
    peekLearnQuiz: (body) => request('/learn/quiz/peek', { method: 'POST', body }),
    getLearnProgress: () => request('/learn/progress'),
    putLearnProgress: (entries) => request('/learn/progress', { method: 'PUT', body: { entries } }),
    getGkCards: () => request('/gk/cards'),
    listGkFacts: (params = {}) => request(`/gk/facts?${new URLSearchParams(Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ''))}`),
    getGkCurrentAffairsMonths: () => request('/gk/current-affairs/months'),
    getImportantDays: () => request('/gk/important-days'),
    getGkFact: (code) => request(`/gk/facts/${code}`),
    getGkCardPacks: (card) => request(`/gk/cards/${card}/packs`),
    getGkFactPyqs: (code) => request(`/gk/facts/${code}/pyqs`),
    gkFactPracticeSource: (code) => createGkFactPracticeSource(code),
    getGkDrills: () => request('/gk/drills'),
    getGkDrillTables: (id) => request(`/gk/drills/${encodeURIComponent(id)}/tables`),
    gkDrillPracticeSource: (id) => createGkDrillPracticeSource(id),
    countGkQuestions: (params) => request(`/gk/questions/count?${new URLSearchParams(Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '' && v !== false))}`),
    setGkFactBookmark: (code, on) => request(`/gk/facts/${code}/bookmark`, { method: 'PUT', body: { on } }),
    reviewGkFact: (code, result) => request(`/gk/facts/${code}/review`, { method: 'POST', body: { result, tz: -new Date().getTimezoneOffset() } }),
    getGkRevision: () => request('/gk/revision'),
    getGkDaily: () => request(`/gk/daily?tz=${-new Date().getTimezoneOffset()}`),
    ...bookApi,
    ...englishApi,
    ...indiaApi,
    bookPracticeSource: (book, code, opts) => createBookPracticeSource(book, code, opts),
    listVocabularyWords: (params = {}) => request(`/vocabulary/words?${new URLSearchParams(params)}`),
    getVocabularyWordOfDay: () => request(`/vocabulary/word-of-day?tz=${-new Date().getTimezoneOffset()}`),
    getVocabularyProgressSummary: () => request('/vocabulary/progress/summary'),
    setVocabularyTarget: (dailyTarget) => request('/vocabulary/progress/settings', {
      method: 'PUT',
      body: { dailyTarget, timezoneOffsetMin: -new Date().getTimezoneOffset() },
    }),
    setVocabularyWordState: (wordId, state, value) => request(`/vocabulary/progress/words/${wordId}`, {
      method: 'PATCH',
      body: { state, value },
    }),
    getVocabularyReview: (type = 'due') => request(`/vocabulary/progress/review?${new URLSearchParams({ type })}`),
    answerVocabularyReview: (body) => request('/vocabulary/progress/review', { method: 'POST', body }),
    createVocabularyPracticeSession: (body) => request('/vocabulary/practice/sessions', { method: 'POST', body }),
    createVocabularyReviewQuiz: (type = 'due', count = 10) => request('/vocabulary/progress/review/quiz', { method: 'POST', body: { type, count } }),
    answerVocabularyPractice: (token, body) => request(`/vocabulary/practice/sessions/${token}/answers`, { method: 'POST', body }),
  };
}
