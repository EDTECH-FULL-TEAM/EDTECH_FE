import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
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
  due: { count: 3, concepts: [{ id: 'k1', title: { en: 'Articles', bn: 'Articles' } }, { id: 'k2', title: { en: 'Tense', bn: 'Tense' } }] },
  weak: [{ id: 'k3', title: { en: 'Prepositions', bn: 'Prepositions' }, mastery: 40, lesson: { partId: 'p9' } }],
  memory: { new: 4, weak: 1, due: 3, learning: 6, strong: 0, mastered: 0 },
  mistakes: { open: 2 },
  week: { active: [false, false, true, true, false, true, true], streak: 2 },
};

const wrap = (ui) => render(<MemoryRouter>{ui}</MemoryRouter>);
const text = (el) => el.textContent.replace(/\bEN\b/g, '');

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
    wrap(<TodayPanel today={{ sentence, student: null }} />);
    expect(screen.getByRole('link', { name: /Log in/i })).toHaveAttribute('href', '/login');
    expect(screen.queryByRole('list', { name: /week/i })).toBeNull();
  });

  it('shows due concepts, weak topics, the week and open mistakes for a student', () => {
    wrap(<TodayPanel today={{ sentence, student }} />);
    expect(screen.getByText('Articles')).toBeInTheDocument();
    const start = screen.getAllByRole('link').find((a) => /k1/.test(a.getAttribute('href') || ''));
    expect(start.getAttribute('href')).toMatch(/k1.*k2|k1%2Ck2/);
    expect(screen.getByRole('link', { name: /Prepositions/ })).toBeInTheDocument();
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
