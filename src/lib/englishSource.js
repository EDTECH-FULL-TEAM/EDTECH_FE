import { request } from './api';

/**
 * English module over the API (/api/v1/english). Reading is open to everyone; progress needs sign-in (guests keep
 * it in the browser, see lib/englishProgress.js). The server never sends practice answers with a lesson.
 */
export const englishApi = {
  getEnglishCourse: () => request('/english/course'),
  getEnglishChapter: (id) => request(`/english/chapters/${id}`),
  getEnglishPart: (id) => request(`/english/parts/${id}`),
  getEnglishProgress: () => request('/english/progress'),
  saveEnglishProgress: (body) => request('/english/progress', { method: 'PUT', body }),
};
