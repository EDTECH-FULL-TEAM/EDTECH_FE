import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '../App';
import { AuthProvider } from '../app/AuthContext';
import { DataSourceProvider } from '../app/DataSourceContext';
import { createFixtureDataSource } from '../lib/dataSource';
import { clearResourceCache } from '../hooks/useResource';
import { markParagraph } from '../lib/englishReading';
import { languageStore } from '../hooks/useLanguagePreference';

const t = (en, bn) => ({ en, bn });
const CARD = { id: 'R-01', level: 'easy', title: t('The New Tea Stall', 'নতুন চায়ের দোকান'), minutes: 6, words: 156, questions: 2,
  picture: { src: 'https://upload.wikimedia.org/x.jpg', page: 'https://commons.wikimedia.org/wiki/File:X.jpg', alt: 'চায়ের দোকান', credit: 'A Photographer', license: 'CC BY-SA 4.0' },
  grammar: [{ id: 'tense.past_perfect', title: t('Had + V3', 'Had + V3 রূপ'), parts: ['L2-08-p01'] }, { id: 'prep.place_basic', title: t('Beside, on, in', 'জায়গার preposition'), parts: ['L0-10-p01', 'L3-01-p01'] }] };
const ROWS = [{ ...CARD.grammar[0], words: 'Haru had worked', why: 'আগের কাজ, তাই **had worked**।' }, { ...CARD.grammar[1], words: 'opened a tea stall', why: 'জায়গা বোঝাতে।' }];
const OTHER = { ...CARD, id: 'R-19', level: 'medium', title: t('The Clock', 'ঘড়ি'), tries: 0, first: null, latest: null };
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
    getEnglishReadingList: vi.fn(async () => ({ passages: [{ ...CARD, tries: 2, first: { correct: 1, total: 2 }, latest: { correct: 2, total: 2 } }, OTHER] })),
    startEnglishReading: vi.fn(async () => ({ kind: 'reading', ...CARD, text: ['Haru had worked in a factory.', 'He opened a tea stall.'], grammar: ROWS, mode: 'test', quizToken: 'tok', items: ITEMS })),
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
    expect(screen.queryByRole('timer')).toBeNull();
    // The story again, with its grammar marked, numbered and explained.
    expect(screen.getByText(/^opened a tea stall/, { selector: 'mark' })).toHaveTextContent('opened a tea stall2');
    expect(screen.getByRole('heading', { name: /Had \+ V3/ })).toBeInTheDocument();
    expect(screen.getByText('had worked', { selector: 'strong' })).toBeInTheDocument();
  });

  it('shows which grammar of the story is studied, and the lesson for the rest', async () => {
    localStorage.setItem('edtech:english', JSON.stringify({ parts: { 'L3-01-p01': { completedAt: '2026-12-01T00:00:00Z' } }, last: null }));
    renderAt('/english/reading/R-01');
    const box = (await screen.findByRole('heading', { name: /Grammar in this story/ })).closest('section');
    expect(within(box).getByText(/1 topic is new to you/)).toBeInTheDocument();
    const [first, second] = within(box).getAllByRole('link');
    expect(first).toHaveAttribute('href', '/english/book/L2-08/L2-08-p01');
    expect(first).toHaveTextContent('Study this lesson');
    expect(second).toHaveTextContent('Studied ✓');
    expect(screen.getByAltText('চায়ের দোকান')).toBeInTheDocument();
    expect(screen.getByText(/A Photographer/)).toHaveTextContent('CC BY-SA 4.0');
  });

  it('suggests an unread story and filters by level', async () => {
    const { user } = renderAt('/english/reading');
    const next = (await screen.findByRole('heading', { name: /Read this next/ })).closest('section');
    expect(within(next).getByRole('link')).toHaveAttribute('href', '/english/reading/R-19');
    expect(screen.getByText('1 of 2 stories read')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^Easy/ }));
    expect(screen.queryByRole('link', { name: /The Clock/ })).toBeNull();
    expect(screen.getByRole('link', { name: /The New Tea Stall/ })).toBeInTheDocument();
  });

  it('marks the longer of two overlapping grammar rows', () => {
    expect(markParagraph('I have sold fish for twenty years.', [{ words: 'for twenty years' }, { words: 'I have sold fish for twenty years' }]))
      .toEqual([{ text: 'I have sold fish for twenty years', n: 2 }, { text: '.', n: null }]);
  });

  it('says so when a passage does not exist', async () => {
    renderAt('/english/reading/R-99');
    expect(await screen.findByRole('alert')).toHaveTextContent('This passage was not found.');
  });
});
