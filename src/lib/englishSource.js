import { request } from './api';

/**
 * English module over the API (/api/v1/english). Reading is open to everyone; progress needs sign-in (guests keep
 * it in the browser, see lib/englishProgress.js). The server never sends practice answers with a lesson.
 */
export const englishApi = {
  getEnglishCourse: () => request('/english/course'),
  getEnglishToday: () => request('/english/today'),
  getEnglishChapter: (id) => request(`/english/chapters/${id}`),
  getEnglishPart: (id) => request(`/english/parts/${id}`),
  getEnglishProgress: () => request('/english/progress'),
  saveEnglishProgress: (body) => request('/english/progress', { method: 'PUT', body }),
  // Quizzes: items come without answers plus a signed token; answers are checked and marked on the server.
  startEnglishQuiz: (body) => request('/english/quiz/part', { method: 'POST', body }),
  startEnglishRevision: (body) => request('/english/mock/revision', { method: 'POST', body }),
  checkEnglishItem: (body) => request('/english/quiz/check-item', { method: 'POST', body }),
  aiCheckEnglishItem: (body) => request('/english/quiz/ai-check', { method: 'POST', body }),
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
  updateEnglishMistake: (id, body) => request(`/english/mistakes/${encodeURIComponent(id)}`, { method: 'PATCH', body }),
  getSpokenCourse: () => request('/english/spoken'),
  getSpokenModule: (id) => request(`/english/spoken/${encodeURIComponent(id)}`),
  checkSpokenPractice: (body) => request('/english/spoken/check', { method: 'POST', body }),
  getSpokenProgress: () => request('/english/spoken/progress'),
  saveSpokenProgress: (body) => request('/english/spoken/progress', { method: 'PUT', body }),
};
