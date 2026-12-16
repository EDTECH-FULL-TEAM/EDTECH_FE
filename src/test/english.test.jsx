import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '../App';
import { AuthProvider } from '../app/AuthContext';
import { DataSourceProvider } from '../app/DataSourceContext';
import { createFixtureDataSource } from '../lib/dataSource';
import { clearResourceCache } from '../hooks/useResource';
import { languageStore } from '../hooks/useLanguagePreference';
import { ApiError } from '../lib/api';
import { englishSummary, mergeBody, readLocal, withChange } from '../lib/englishProgress';

const t = (en, bn) => ({ en, bn });
const partCard = (id, n) => ({ id, title: t(`Word order ${n}`, `শব্দের ক্রম ${n}`), minutes: 12 });

/** A course with L0-05 (2 lessons) and L0-06 (1 lesson) written; everything else "coming soon". */
function course() {
  const ch = (id, title, parts, extra = {}) => ({ id, level: Number(id[1]), number: Number(id.slice(3)), title, exam: false, available: parts.length > 0, draft: false, minutes: parts.length ? parts.length * 12 : null, partCount: parts.length, parts, ...extra });
  return {
    levels: [
      { level: 0, title: t('English Foundation', 'ভিত্তি'), summary: t('Letters and first sentences.', 'অক্ষর আর প্রথম বাক্য।'), chapters: [
        ch('L0-04', t('Parts of Speech: Introduction', 'পদ পরিচয়'), []),
        ch('L0-05', t('Subject, Verb and Object', 'কর্তা, ক্রিয়া ও কর্ম'), [partCard('L0-05-p01', 1), partCard('L0-05-p02', 2)]),
        ch('L0-06', t('Basic Sentence Structure', 'বাক্যের মৌলিক গঠন'), [partCard('L0-06-p01', 1)]),
      ] },
      { level: 6, title: t('Reading and Writing Skills', 'পড়া ও লেখা'), summary: t('Exam writing.', 'পরীক্ষার লেখা।'), chapters: [
        ch('L6-04', t('Précis Writing', 'সারাংশ লিখন'), [], { exam: true }),
      ] },
    ],
    totals: { chapters: 4, available: 2, parts: 3 },
  };
}

function chapter(id) {
  if (id !== 'L0-05') throw new ApiError(404, 'CHAPTER_NOT_FOUND', 'Chapter not found');
  const c = course().levels[0].chapters[1];
  return {
    ...c,
    summary: t('Subject, verb and object.', 'কর্তা, ক্রিয়া আর কর্ম চেনা।'),
    examTopics: [{ code: 'sentence_basics', title: t('Sentence Basics', 'বাক্যের গঠন') }],
    prerequisites: [{ id: 'L0-04', title: t('Parts of Speech: Introduction', 'পদ পরিচয়'), available: false }],
    parts: c.parts.map((p) => ({ ...p, concepts: [{ id: 'svo.order', title: t('Word order', 'শব্দক্রম') }], itemCount: 13 })),
    previous: { id: 'L0-04', title: t('Parts of Speech: Introduction', 'পদ পরিচয়') },
    next: { id: 'L0-06', title: t('Basic Sentence Structure', 'বাক্যের মৌলিক গঠন') },
  };
}

function part(id) {
  const order = ['L0-05-p01', 'L0-05-p02', 'L0-06-p01'];
  const i = order.indexOf(id);
  if (i < 0) throw new ApiError(404, 'PART_NOT_FOUND', 'Not available');
  const link = (pid) => (pid ? { id: pid, chapter: pid.slice(0, 5), title: t(`Lesson ${pid}`, `পাঠ ${pid}`), chapterTitle: t('Chapter', 'অধ্যায়') } : null);
  return {
    id,
    number: id.endsWith('p02') ? 2 : 1,
    of: id.startsWith('L0-05') ? 2 : 1,
    chapter: { id: id.slice(0, 5), title: t('Subject, Verb and Object', 'কর্তা, ক্রিয়া ও কর্ম'), level: 0, draft: false },
    title: t(`Word order ${id}`, `শব্দের ক্রম ${id}`),
    minutes: 12,
    concepts: [{ id: 'svo.order', title: t('Word order', 'শব্দক্রম') }],
    learn: 'আজ আমরা **শব্দের ক্রম** শিখব।',
    why: 'ইংরেজিতে ক্রম ভুল হলে মানে বদলে যায়।',
    concept: 'বাংলায় ক্রিয়া শেষে বসে।',
    explain: 'ইংরেজিতে ক্রিয়া কর্তার ঠিক পরে বসে।',
    rules: [{ formula: 'Subject + Verb + Object', note: 'আগে কর্তা, তারপর ক্রিয়া।' }],
    examples: [{ bn: 'আমি ভাত খাই।', en: 'I eat rice.', breakdown: [['আমি', 'I', 'Subject'], ['খাই', 'eat', 'Verb'], ['ভাত', 'rice', 'Object']] }],
    translate: [{ bn: 'সে বই পড়ে।', en: 'He reads a book.', literal: 'He book reads.', note: 'ক্রিয়া মাঝখানে।' }],
    rightWrong: [{ wrong: 'I rice eat.', right: 'I eat rice.', why: 'ক্রিয়া কর্তার পরে বসে।' }],
    mistakes: [{ title: 'বাংলার ক্রমে লেখা', body: 'বাংলায় ক্রিয়া শেষে বসে।' }],
    realLife: 'দোকানে বলো: I want rice.',
    revision: ['কর্তা আগে।', 'ক্রিয়া মাঝে।', 'কর্ম শেষে।'],
    itemCount: 13,
    previous: link(order[i - 1]),
    next: link(order[i + 1]),
  };
}

function stubSource({ signedIn = false, server = { parts: {}, last: null } } = {}) {
  return {
    ...createFixtureDataSource({ latencyMs: 0 }),
    getMe: async () => ({ user: signedIn ? { id: 'u1', name: 'Riya', email: 'riya@example.com' } : null }),
    getEnglishCourse: vi.fn(async () => course()),
    getEnglishChapter: vi.fn(async (id) => chapter(id)),
    getEnglishPart: vi.fn(async (id) => part(id)),
    getEnglishProgress: vi.fn(async () => server),
    saveEnglishProgress: vi.fn(async (body) => {
      for (const p of body.parts) server.parts[p.id] = { completedAt: p.completed ? '2026-12-16T00:00:00Z' : null, bookmarked: Boolean(p.bookmarked), lastSeenAt: null };
      if (body.last) server.last = { part: body.last, at: '2026-12-16T00:00:00Z' };
      return server;
    }),
  };
}

function Location() {
  return <output data-testid="path">{useLocation().pathname}</output>;
}

function renderAt(path, source = stubSource()) {
  const user = userEvent.setup();
  render(
    <DataSourceProvider source={source}>
      <AuthProvider>
        <MemoryRouter initialEntries={[path]}>
          <AppRoutes />
          <Location />
        </MemoryRouter>
      </AuthProvider>
    </DataSourceProvider>,
  );
  return { user, source };
}

const path = () => screen.getByTestId('path').textContent;

beforeEach(() => {
  localStorage.clear();
  clearResourceCache();
  act(() => languageStore.set('en'));
});

describe('English progress helpers', () => {
  it('summary: completion, suggested next, last; completing keeps the first time', () => {
    let p = { parts: {}, last: null };
    p = withChange(p, { id: 'L0-05-p02', completed: true }, '2026-12-01T00:00:00Z');
    p = withChange(p, { id: 'L0-05-p02', completed: true }, '2026-12-09T00:00:00Z');
    expect(p.parts['L0-05-p02'].completedAt).toBe('2026-12-01T00:00:00Z');
    p = withChange(p, { last: 'L0-05-p02' });
    const s = englishSummary(course(), p);
    expect(s).toMatchObject({ completed: 1, total: 3, percent: 33 });
    expect(s.suggested.id).toBe('L0-05-p01'); // a later lesson done first: free navigation
    expect(s.last.id).toBe('L0-05-p02');
    expect(mergeBody(p)).toEqual({ parts: [{ id: 'L0-05-p02', completed: true, completedAt: '2026-12-01T00:00:00Z' }], last: 'L0-05-p02' });
  });
});

describe('English module', () => {
  it('is in the Learn menu', async () => {
    const { user } = renderAt('/english');
    await user.click(within(await screen.findByRole('navigation', { name: 'Site' })).getByRole('button', { name: /Learn/ }));
    expect(screen.getAllByRole('link', { name: /English: from zero/ })[0]).toHaveAttribute('href', '/english');
  });

  it('home: book with progress, the two later sections marked "coming soon", start link', async () => {
    renderAt('/english');
    expect(await screen.findByRole('heading', { level: 1, name: 'Learn English' })).toBeInTheDocument();
    expect(await screen.findByRole('link', { name: /English Book/ })).toHaveAttribute('href', '/english/book');
    expect(screen.queryByRole('link', { name: /Sentence Builder/ })).toBeNull();
    expect(screen.getAllByText('Coming soon')).toHaveLength(2);
    expect(screen.getByRole('link', { name: /^Start the first lesson/ })).toHaveAttribute('href', '/english/book/L0-05/L0-05-p01');
  });

  it('book: every level and chapter listed, unwritten ones "coming soon" but still open; search filters', async () => {
    const { user } = renderAt('/english/book');
    const row = await screen.findByRole('link', { name: /Subject, Verb and Object/ });
    expect(row).toHaveAttribute('href', '/english/book/L0-05');
    expect(screen.getByRole('link', { name: /Précis Writing/ })).toHaveAttribute('href', '/english/book/L6-04');
    expect(within(screen.getByRole('link', { name: /Précis Writing/ })).getByText('For exams')).toBeInTheDocument();
    expect(within(screen.getByRole('link', { name: /Parts of Speech/ })).getByText('Coming soon')).toBeInTheDocument();
    expect(screen.getByText('0 of 3 lessons done')).toBeInTheDocument();
    await user.type(screen.getByRole('searchbox'), 'précis');
    expect(screen.queryByRole('link', { name: /Subject, Verb and Object/ })).toBeNull();
    expect(screen.getByRole('link', { name: /Précis Writing/ })).toBeInTheDocument();
  });

  it('chapter: lessons, a read-first suggestion (not a lock), exam practice link; unknown chapter', async () => {
    renderAt('/english/book/L0-05');
    expect(await screen.findByRole('heading', { level: 1, name: 'Subject, Verb and Object' })).toBeInTheDocument();
    expect(screen.getByText('A suggestion only: you can start this chapter now.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /^Start this chapter/ })).toHaveAttribute('href', '/english/book/L0-05/L0-05-p01');
    expect(screen.getByRole('link', { name: /Word order 2/ })).toHaveAttribute('href', '/english/book/L0-05/L0-05-p02');
    expect(screen.getByRole('link', { name: /^Sentence Basics/ })).toHaveAttribute('href', '/learn/english/sentence-basics');
  });

  it('chapter: an unknown id says so', async () => {
    renderAt('/english/book/L6-99');
    expect(await screen.findByRole('alert')).toHaveTextContent('This chapter does not exist.');
  });

  it('lesson: all 12 teaching steps; mark complete, bookmark and "continue" are saved for a guest', async () => {
    const { user } = renderAt('/english/book/L0-05/L0-05-p02');
    expect(await screen.findByRole('heading', { level: 1, name: /Word order L0-05-p02/ })).toBeInTheDocument();
    for (const h of ['What will we learn?', 'Why does it matter?', 'The idea, in Bengali', 'Explained in detail', 'Rules and formulas', 'Step-by-step examples', 'From Bengali to English', 'Right or wrong?', 'Mistakes Bengali students often make', 'In real life', 'Quick revision', 'Practice']) {
      expect(screen.getByRole('heading', { level: 2, name: new RegExp(h.replace(/[?]/g, '\\?')) })).toBeInTheDocument();
    }
    expect(screen.getByText('Subject + Verb + Object')).toBeInTheDocument();
    expect(screen.getByText('He book reads.')).toHaveClass('line-through');
    expect(screen.getByText('13 practice questions are ready for this lesson.')).toBeInTheDocument();
    await waitFor(() => expect(readLocal().last?.part).toBe('L0-05-p02'));

    await user.click(screen.getByRole('button', { name: /^Mark as completed/ }));
    expect(screen.getByRole('button', { name: /Completed/ })).toHaveAttribute('aria-pressed', 'true');
    expect(readLocal().parts['L0-05-p02'].completedAt).toBeTruthy();

    await user.click(screen.getByRole('button', { name: /^Bookmark/ }));
    expect(readLocal().parts['L0-05-p02'].bookmarked).toBe(true);

    await user.click(screen.getByRole('link', { name: /Next lesson/ }));
    expect(path()).toBe('/english/book/L0-06/L0-06-p01');
    expect(await screen.findByRole('heading', { level: 1, name: /Word order L0-06-p01/ })).toBeInTheDocument();
  });

  it('lesson: a missing lesson says so', async () => {
    renderAt('/english/book/L0-05/L0-05-p09');
    expect(await screen.findByRole('alert')).toHaveTextContent('This lesson is not available yet.');
  });

  it('signed in: the guest copy is sent once at sign-in, then changes go to the server', async () => {
    localStorage.setItem('edtech:english', JSON.stringify({ parts: { 'L0-05-p01': { completedAt: '2026-12-10T00:00:00Z', bookmarked: false, lastSeenAt: null } }, last: { part: 'L0-05-p01' } }));
    const source = stubSource({ signedIn: true });
    const { user } = renderAt('/english/book/L0-05/L0-05-p02', source);
    await screen.findByRole('heading', { level: 1, name: /Word order L0-05-p02/ });
    await waitFor(() => expect(source.saveEnglishProgress).toHaveBeenCalledWith({ parts: [{ id: 'L0-05-p01', completed: true, completedAt: '2026-12-10T00:00:00Z' }], last: 'L0-05-p01' }));
    expect(localStorage.getItem('edtech:english')).toBeNull();
    await user.click(screen.getByRole('button', { name: /^Mark as completed/ }));
    await waitFor(() => expect(source.saveEnglishProgress).toHaveBeenCalledWith({ parts: [{ id: 'L0-05-p02', completed: true }] }));
  });
});
