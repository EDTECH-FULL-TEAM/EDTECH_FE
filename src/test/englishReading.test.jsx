import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '../App';
import { AuthProvider } from '../app/AuthContext';
import { DataSourceProvider } from '../app/DataSourceContext';
import { createFixtureDataSource } from '../lib/dataSource';
import { clearResourceCache } from '../hooks/useResource';
import { languageStore } from '../hooks/useLanguagePreference';

const t = (en, bn) => ({ en, bn });
const CARD = { id: 'R-01', level: 'easy', title: t('The New Tea Stall', 'নতুন চায়ের দোকান'), minutes: 6, words: 156, questions: 2 };
const ITEMS = [1, 2].map((n) => ({ id: `R-01-q${n}`, type: 'mcq', difficulty: 1, concept: 'rc.inference', prompt: { en: `Question ${n}?` }, options: ['Yes it is', 'No it is not'] }));
const RESULT = {
  kind: 'reading', passage: 'R-01', ms: 125000, mode: 'test', recorded: false, score: { total: 2, correct: 1, wrong: 0, skipped: 1, unsure: 0, percent: 50 },
  summary: { concepts: [], recommendations: [], forgotten: [], weak: [] },
  results: ITEMS.map((it, i) => ({ itemId: it.id, concept: it.concept, type: 'mcq', correct: i === 0, skipped: i === 1, reveal: { answer: 0, option: 'Yes it is', explain: 'কারণ' } })),
};

function renderAt(path) {
  const src = {
    ...createFixtureDataSource({ latencyMs: 0 }),
    getMe: async () => ({ user: null }),
    getEnglishReadingList: vi.fn(async () => ({ passages: [{ ...CARD, tries: 2, first: { correct: 1, total: 2 }, latest: { correct: 2, total: 2 } }] })),
    startEnglishReading: vi.fn(async () => ({ kind: 'reading', ...CARD, text: ['Haru had worked in a factory.', 'He opened a tea stall.'], mode: 'test', quizToken: 'tok', items: ITEMS })),
    submitEnglishQuiz: vi.fn(async () => RESULT),
  };
  const user = userEvent.setup();
  render(<DataSourceProvider source={src}><AuthProvider><MemoryRouter initialEntries={[path]}><AppRoutes /></MemoryRouter></AuthProvider></DataSourceProvider>);
  return { user, src };
}

beforeEach(() => {
  localStorage.clear();
  clearResourceCache();
  act(() => languageStore.set('en'));
});

describe('Timed reading', () => {
  it('lists the passages with length, time and earlier results', async () => {
    renderAt('/english/reading');
    const link = await screen.findByRole('link', { name: /The New Tea Stall/ });
    expect(link).toHaveAttribute('href', '/english/reading/R-01');
    expect(within(link).getByText('156 words · 2 questions · 6 minutes')).toBeInTheDocument();
    expect(within(link).getByText('First try: 1 of 2 right')).toBeInTheDocument();
  });

  it('starts the clock on Start, sends the answers, and shows the result with the passage', async () => {
    const { user, src } = renderAt('/english/reading/R-01');
    await user.click(await screen.findByRole('button', { name: /^Start/ }));
    expect(src.startEnglishReading).toHaveBeenCalledWith('R-01');
    expect(await screen.findByText('He opened a tea stall.')).toBeInTheDocument();
    expect(screen.getByRole('timer')).toHaveTextContent(/^(6:00|5:5\d)/);
    await user.click(screen.getAllByRole('radio', { name: /Yes it is/ })[0]);
    expect(screen.getByText('1 of 2 answered')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^Submit/ }));
    expect(src.submitEnglishQuiz).toHaveBeenCalledWith({ quizToken: 'tok', responses: [{ itemId: 'R-01-q1', response: { choice: 0 } }] });
    expect(await screen.findByText(/You took 2:05/)).toBeInTheDocument();
    expect(screen.getByText('He opened a tea stall.')).toBeInTheDocument();
    expect(screen.queryByRole('timer')).toBeNull();
  });

  it('says so when a passage does not exist', async () => {
    renderAt('/english/reading/R-99');
    expect(await screen.findByRole('alert')).toHaveTextContent('This passage was not found.');
  });
});
