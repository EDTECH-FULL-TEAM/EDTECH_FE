import { request } from './api';

/**
 * English module over the API (/api/v1/english). Reading is open to everyone; progress needs sign-in (guests keep
 * it in the browser, see lib/englishProgress.js). The server never sends practice answers with a lesson.
 */
export const englishApi = {
  getEnglishCourse: () => request('/english/course'),
  getEnglishToday: () => request('/english/today'),
  getEnglishReadiness: (exam) => request(`/english/readiness${exam ? `?exam=${exam}` : ''}`),
  getEnglishChapter: (id) => request(`/english/chapters/${id}`),
  getEnglishPart: (id) => request(`/english/parts/${id}`),
  getEnglishProgress: () => request('/english/progress'),
  saveEnglishProgress: (body) => request('/english/progress', { method: 'PUT', body }),
  // Quizzes: items come without answers plus a signed token; answers are checked and marked on the server.
  startEnglishQuiz: (body) => request('/english/quiz/part', { method: 'POST', body }),
  startEnglishChapterQuiz: (body) => request('/english/quiz/chapter', { method: 'POST', body }),
  startEnglishRevision: (body) => request('/english/mock/revision', { method: 'POST', body }),
  checkEnglishItem: (body) => request('/english/quiz/check-item', { method: 'POST', body }),
  aiCheckEnglishItem: (body) => request('/english/quiz/ai-check', { method: 'POST', body }),
  // Learning games: a round is a practice quiz, checked and submitted with the two calls around this one.
  getEnglishReadingList: () => request('/english/reading'),
  startEnglishReading: (id) => request(`/english/reading/${encodeURIComponent(id)}/start`, { method: 'POST', body: {} }),
  getEnglishGames: () => request('/english/games'),
  startEnglishGame: (id, body = {}) => request(`/english/games/${encodeURIComponent(id)}/start`, { method: 'POST', body }),
  getPosProfile: () => request('/english/games/pos/profile'),
  submitEnglishQuiz: (body) => request('/english/quiz/submit', { method: 'POST', body }),
  getEnglishResults: () => request('/english/results'),
  getEnglishResult: (id) => request(`/english/results/${id}`),
  getEnglishMistakes: ({ status = 'open', concept } = {}) =>
    request(`/english/mistakes?${new URLSearchParams({ status, ...(concept && { concept }) })}`),
  analyzeEnglishWriting: (body) => request('/english/write/analyze', { method: 'POST', body }),
  getEnglishWriteHistory: () => request('/english/write/history'),
  getEnglishWriting: (id) => request(`/english/write/${encodeURIComponent(id)}`),
  getEnglishWriteStats: () => request('/english/write/stats'),
  // Paragraph practice: open to guests, checked on the server without AI.
  getEnglishParagraphs: () => request('/english/paragraphs'),
  getEnglishParagraph: (id) => request(`/english/paragraphs/${encodeURIComponent(id)}`),
  getEnglishParagraphModel: (id) => request(`/english/paragraphs/${encodeURIComponent(id)}/model`),
  checkEnglishParagraph: (id, body) => request(`/english/paragraphs/${encodeURIComponent(id)}/check`, { method: 'POST', body }),
  // Writing path: drafts and results are kept for a signed-in student; the model comes only after handing in.
  getEnglishWritingTasks: () => request('/english/writing/tasks'),
  getEnglishWritingTask: (id) => request(`/english/writing/tasks/${encodeURIComponent(id)}`),
  getEnglishWritingPaper: (id) => request(`/english/writing/papers/${encodeURIComponent(id)}`),
  giveUpEnglishWriting: (id) => request(`/english/writing/tasks/${encodeURIComponent(id)}/give-up`, { method: 'POST', body: {} }),
  saveEnglishWritingDraft: (id, body) => request(`/english/writing/drafts/${encodeURIComponent(id)}`, { method: 'PUT', body }),
  submitEnglishWriting: (body) => request('/english/writing/submit', { method: 'POST', body }),
  syncEnglishParagraphs: (paragraphs) => request('/english/writing/paragraph-progress', { method: 'PUT', body: { paragraphs } }),
  updateEnglishMistake: (id, body) => request(`/english/mistakes/${encodeURIComponent(id)}`, { method: 'PATCH', body }),
  getSpokenCourse: () => request('/english/spoken'),
  getSpokenModule: (id) => request(`/english/spoken/${encodeURIComponent(id)}`),
  checkSpokenPractice: (body) => request('/english/spoken/check', { method: 'POST', body }),
  getSpokenProgress: () => request('/english/spoken/progress'),
  saveSpokenProgress: (body) => request('/english/spoken/progress', { method: 'PUT', body }),
};
