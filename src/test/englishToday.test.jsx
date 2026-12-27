import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import TodayPanel from '../components/english/TodayPanel';
import LevelPath, { levelStats } from '../components/english/LevelPath';

const sentence = {
  bn: 'আমি রোজ স্কুলে যাই।',
  en: 'I go to school every day.',
  breakdown: [['আমি', 'I', 'subject']],
  note: 'রোজের কাজ, তাই present indefinite।',
  lesson: { partId: 'p1', chapterId: 'c1', title: { en: 'Present Indefinite', bn: 'Present Indefinite' } },
};

const student = {
  memory: { new: 4, weak: 1, due: 3, learning: 6, strong: 0, mastered: 0 },
  mistakes: { open: 2 },
  week: { active: [false, false, true, true, false, true, true], streak: 2 },
};

const t = (x) => ({ en: x, bn: x });
const recall = { id: 'recall', reason: 'wrong_yesterday', minutes: 7, done: false, isNew: false, concepts: [{ id: 'k1', title: t('Articles') }, { id: 'k2', title: t('Tense') }] };
const lesson = { id: 'lesson', reason: 'next', minutes: 10, done: false, isNew: true, lesson: { partId: 'L0-07-p01', title: t('One and many'), chapterTitle: t('Singular and Plural') } };
const words = { id: 'vocabulary', reason: 'words', minutes: 4, done: true, isNew: true };
const story = { id: 'sentence', reason: 'translate', minutes: 4, done: false, isNew: true, paragraph: { id: 'P-B01', title: t('My village') } };
const report = { id: 'writing', reason: 'draft', minutes: 5, done: false, isNew: false, task: { id: 'W1-01', title: t('A fire') } };
const talk = { id: 'speaking', reason: 'speak', minutes: 10, done: false, isNew: true, spoken: { id: 'S1-02', title: t('Introducing yourself'), minutes: 45 } };
const plan = { sizes: { 15: [recall, lesson], 30: [recall, lesson, words, story, report], 60: [recall, lesson, words, story, report, talk] }, suggested: 30, comeback: false, exam: null };

const wrap = (ui) => render(<MemoryRouter>{ui}</MemoryRouter>);
const text = (el) => el.textContent.replace(/\bEN\b/g, '');

beforeEach(() => localStorage.clear());

describe("Today's study (plan card)", () => {
  const rows = () => [...document.querySelectorAll('[data-block]')].map((el) => el.dataset.block);
  const row = (id) => document.querySelector(`[data-block="${id}"]`);

  it('shows the suggested size, why each part is there, and opens the right pages', async () => {
    wrap(<TodayPanel today={{ sentence, student, plan }} userId="u1" />);
    expect(rows()).toEqual(['recall', 'lesson', 'vocabulary', 'sentence', 'writing']);
    expect(row('recall')).toHaveTextContent('You got this wrong yesterday');
    expect(row('sentence')).toHaveTextContent('may have new rules');
    expect(row('writing')).not.toHaveTextContent('may have new rules');
    expect(row('vocabulary')).toHaveTextContent('Done today');
    await userEvent.click(screen.getByRole('button', { name: /60 min/ }));
    const href = (id) => row(id).querySelector('a')?.getAttribute('href');
    expect(href('recall')).toMatch(/^\/english\/revision\?concepts=k1%2Ck2&mode=practice$/);
    expect(href('lesson')).toBe('/english/book/L0-07/L0-07-p01');
    expect(href('vocabulary')).toBeUndefined();
    expect(href('sentence')).toBe('/english/write/p/P-B01');
    expect(href('writing')).toBe('/english/write/t/W1-01');
    expect(href('speaking')).toBe('/english/speak/S1-02');
  });

  it('remembers the minutes and what was skipped today, separately for each student', async () => {
    const first = wrap(<TodayPanel today={{ sentence, student, plan }} userId="u1" />);
    await userEvent.click(screen.getByRole('button', { name: /15 min/ }));
    await userEvent.click(screen.getByRole('button', { name: /Skip: Recall/ }));
    expect(row('recall').querySelector('a')).toBeNull();
    first.unmount();
    const again = wrap(<TodayPanel today={{ sentence, student, plan }} userId="u1" />);
    expect(rows()).toEqual(['recall', 'lesson']);
    await userEvent.click(screen.getByRole('button', { name: /Bring back: Recall/ }));
    expect(row('recall').querySelector('a')).not.toBeNull();
    again.unmount();
    wrap(<TodayPanel today={{ sentence, student, plan }} userId="u2" />);
    expect(rows()).toHaveLength(5);
  });

  it('yesterday\'s skips are gone', () => {
    localStorage.setItem('edtech:english:plan:u1', JSON.stringify({ minutes: 15, day: '2020-01-01', skipped: ['recall'] }));
    wrap(<TodayPanel today={{ sentence, student, plan }} userId="u1" />);
    expect(rows()).toEqual(['recall', 'lesson']);
    expect(row('recall').querySelector('a')).not.toBeNull();
  });

  it('after a break: starts short whatever was chosen before; near an exam: days left and a way to the rest', () => {
    localStorage.setItem('edtech:english:plan:u1', JSON.stringify({ minutes: 60, day: '2020-01-01', skipped: [] }));
    const back = wrap(<TodayPanel today={{ sentence, student, plan: { ...plan, comeback: true, suggested: 15 } }} userId="u1" />);
    expect(screen.getByText(/Welcome back/)).toBeInTheDocument();
    expect(rows()).toEqual(['recall', 'lesson']);
    back.unmount();
    wrap(<TodayPanel today={{ sentence, student, plan: { ...plan, exam: { daysLeft: 20 } } }} userId="u1" />);
    expect(screen.getByText(/20 days to the exam/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Want to learn more/ })).toHaveAttribute('href', '/english/book');
  });

  it('says when everything is done', () => {
    const sizes = { ...plan.sizes, 30: [{ ...recall, done: true, concepts: [] }, { ...lesson, done: true }] };
    wrap(<TodayPanel today={{ sentence, student, plan: { ...plan, sizes } }} userId="u1" />);
    expect(screen.getByRole('status')).toHaveTextContent('Well done');
  });
});

describe('English TodayPanel', () => {
  it('hides the English until the student asks, then shows it with the lesson link', async () => {
    wrap(<TodayPanel today={{ sentence, student: null }} />);
    expect(screen.getByText(sentence.bn)).toBeInTheDocument();
    expect(screen.queryByText(/I go to school every day/)).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: /Show the English/i }));
    expect(screen.getByText(/I go to school every day/)).toBeInTheDocument();
    expect(screen.getByText(sentence.note)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Present Indefinite/ })).toBeInTheDocument();
  });

  it('asks a guest to log in and shows no week card', () => {
    wrap(<TodayPanel today={{ sentence, student: null, plan }} />);
    expect(screen.getByRole('link', { name: /Log in/i })).toHaveAttribute('href', '/login');
    expect(screen.queryByRole('list', { name: /week/i })).toBeNull();
  });

  it('shows the week, what is remembered and open mistakes for a student', () => {
    wrap(<TodayPanel today={{ sentence, student }} />);
    expect(screen.getAllByRole('listitem').some((li) => /Learning.*6$/.test(li.textContent))).toBe(true);
    expect(screen.queryByText('Mastered')).toBeNull();
    const days = screen.getByRole('list', { name: /week/i }).querySelectorAll('li');
    expect(days).toHaveLength(7);
    expect([...days].filter((d) => d.textContent.includes('✓'))).toHaveLength(4);
    expect(screen.getAllByText((_, el) => el?.tagName === 'A' && /2/.test(text(el)) && /mistake/i.test(text(el))).length).toBeGreaterThan(0);
  });

  it('renders nothing without data', () => {
    const { container } = wrap(<TodayPanel today={null} />);
    expect(container.textContent).toBe('');
  });
});

describe('English LevelPath', () => {
  const levels = [
    { level: 0, title: { en: 'Foundation', bn: 'Foundation' }, chapters: [{ available: true, parts: [{ id: 'a' }, { id: 'b' }] }] },
    { level: 1, title: { en: 'Grammar', bn: 'Grammar' }, chapters: [{ available: true, parts: [{ id: 'c' }, { id: 'd' }] }, { available: false, parts: [{ id: 'x' }] }] },
  ];
  const progress = { parts: { a: { completedAt: 1 }, b: { completedAt: 2 }, c: { completedAt: 3 } } };

  it('counts only available lessons', () => {
    expect(levelStats(levels[0], progress)).toEqual({ done: 2, total: 2, percent: 100 });
    expect(levelStats(levels[1], progress)).toEqual({ done: 1, total: 2, percent: 50 });
  });

  it('links each level into the Book and marks the current one', () => {
    wrap(<LevelPath levels={levels} progress={progress} current={1} />);
    const links = screen.getAllByRole('link');
    expect(links.map((a) => a.getAttribute('href'))).toEqual(['/english/book#level-0', '/english/book#level-1']);
    expect(links[1]).toHaveAttribute('aria-current', 'step');
    expect(links[0]).not.toHaveAttribute('aria-current');
    expect(screen.getByLabelText('done')).toBeInTheDocument();
    expect(screen.getByText(/1\/2 lessons/)).toBeInTheDocument();
  });
});
