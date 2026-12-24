import { request } from './api';

/**
 * India Knowledge Hub over the API (/api/v1/india). Reading is public; progress (studied, bookmark, last viewed)
 * needs sign-in; guests keep it in the browser (lib/indiaProgress.js).
 */
export const indiaApi = {
  getIndiaHub: () => request('/india'),
  getIndiaMap: () => request('/india/map'),
  searchIndia: (q) => request(`/india/search?q=${encodeURIComponent(q)}`),
  getIndiaSection: (section) => request(`/india/${encodeURIComponent(section)}`),
  getIndiaEntity: (section, id) => request(`/india/${encodeURIComponent(section)}/${encodeURIComponent(id)}`),
  getIndiaProgress: () => request('/india/progress'),
  saveIndiaProgress: (section, id, body) =>
    request(`/india/progress/${encodeURIComponent(section)}/${encodeURIComponent(id)}`, { method: 'PUT', body }),
  saveIndiaFlashcardProgress: (section, id, cardId, rating) =>
    request(`/india/flashcards/${encodeURIComponent(section)}/${encodeURIComponent(id)}/${encodeURIComponent(cardId)}`, { method: 'PUT', body: { rating } }),
};
