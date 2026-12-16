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

const QUIZ_ITEMS = [
  { id: 'L0-05-p01-q01', type: 'mcq', difficulty: 1, concept: 'svo.order', prompt: { bn: 'কোন বাক্যটি ঠিক?' }, options: ['I eat rice.', 'I rice eat.', 'Rice I eat.'] },
  { id: 'L0-05-p01-q02', type: 'order', difficulty: 1, concept: 'svo.order', prompt: { bn: 'শব্দগুলো সাজাও।' }, tiles: ['rice.', 'I', 'eat'] },
  { id: 'L0-05-p01-q03', type: 'error', difficulty: 2, concept: 'svo.order', prompt: { bn: 'ভুল অংশটি বেছে নাও।' }, segments: ['He', 'go', 'to school.'] },
  { id: 'L0-05-p01-q04', type: 'translate', difficulty: 3, concept: 'svo.order', prompt: { bn: 'আমি জল খাই।' } },
];
const reveal = { explain: 'ইংরেজিতে আগে কর্তা, তারপর ক্রিয়া।' };
const RESULTS = [
  { itemId: 'L0-05-p01-q01', concept: 'svo.order', type: 'mcq', correct: true, skipped: false, reveal: { ...reveal, answer: 0, option: 'I eat rice.' } },
  { itemId: 'L0-05-p01-q02', concept: 'svo.order', type: 'order', correct: true, skipped: false, reveal: { ...reveal, words: ['I', 'eat', 'rice.'] } },
  { itemId: 'L0-05-p01-q03', concept: 'svo.order', type: 'error', correct: true, skipped: false, reveal: { ...reveal, segment: 1, fix: 'goes' } },
  { itemId: 'L0-05-p01-q04', concept: 'svo.order', type: 'translate', correct: false, skipped: false, feedback: { nearest: 'I drink water.', diff: [{ word: 'i', op: 'same' }, { word: 'drink', op: 'missing' }, { word: 'eat', op: 'extra' }, { word: 'water', op: 'same' }] }, reveal: { ...reveal, answer: 'I drink water.', accept: ['I drink water.'] } },
];
const SUMMARY = {
  concepts: [{ id: 'svo.order', title: t('Word order', 'শব্দক্রম'), chapter: 'L0-05', total: 4, correct: 3, wrong: 1, skipped: 0, accuracy: 75, level: null, lesson: 'L0-05-p01' }],
  chapters: [{ chapterId: 'L0-05', total: 4, correct: 3, accuracy: 75 }],
  weak: ['svo.order'],
  forgotten: [],
  recommendations: [{ partId: 'L0-05-p01', chapterId: 'L0-05', reason: 'weak', concepts: ['svo.order'] }],
};

const MISTAKE = {
  id: 'm1', source: 'quiz', concept: { id: 'svo.order', title: t('Word order', 'শব্দের ক্রম') }, itemId: 'L0-05-p01-q01', partId: 'L0-05-p01',
  type: 'mcq', prompt: { bn: 'কোন বাক্যটি ঠিক?' }, wrong: 'I rice eat.', right: 'I eat rice.', explain: 'আগে কর্তা, তারপর ক্রিয়া, তারপর কর্ম।',
  count: 2, note: '', lastAt: '2026-12-16T00:00:00Z', resolvedAt: null, lesson: { partId: 'L0-05-p01', chapterId: 'L0-05' },
};
function notebook({ status = 'open' } = {}) {
  const items = status === 'resolved' ? [] : [MISTAKE];
  return { status, counts: { open: 1, resolved: 0 }, concepts: [{ id: 'svo.order', title: t('Word order', 'শব্দের ক্রম'), open: 1, lesson: MISTAKE.lesson }], items };
}

const WRITE_RESULT = {
  id: 'w1', source: 'ai', reason: null, cached: false, model: 'gemini-2.5-flash',
  analysis: {
    original: 'he go to school', corrected: 'He goes to school.', verdict: 'errors', uncertain: false,
    errors: [
      { start: 3, end: 5, wrong: 'go', right: 'goes', category: 'sva', severity: 'error', concept: 'tense.present_simple.third_person_s', rule_bn: 'he / she / it হলে verb-এ -s বসে।', explain_bn: 'কর্তা he।', avoid_bn: '-s মিলিয়ে নাও।' },
      { start: 15, end: 15, wrong: '', right: '.', category: 'punctuation', severity: 'error', concept: null, rule_bn: 'শেষে full stop।', explain_bn: '', avoid_bn: '' },
    ],
    steps_bn: ['কর্তা: He', 'ক্রিয়া: goes'], alternatives: [{ en: 'He walks to school.', note_bn: 'হেঁটে যায়' }], literal_note_bn: null,
    practice: [{ prompt_bn: 'সে খেলে।', answer_en: 'He plays.' }], encouragement_bn: 'শব্দের ক্রম ঠিক আছে।',
  },
  lessons: [{ id: 'tense.present_simple.third_person_s', title: t('He / she / it + verb-s', 'He / she / it + verb-s'), lesson: { partId: 'L2-02-p03', chapterId: 'L2-02' } }],
  usage: { used: 1, limit: 30, left: 29 },
};
const WRITE_STATS = { total: 3, recent: 3, errorFree: 33, errorsPer100Words: { earlier: 20, latest: 10 }, frequent: [{ id: 'tense.present_simple.third_person_s', title: t('He / she / it + verb-s', 'He / she / it + verb-s'), count: 2, lesson: { partId: 'L2-02-p03', chapterId: 'L2-02' } }], usage: { used: 1, limit: 30, left: 29 } };
const WRITE_HISTORY = [{ id: 'w0', mode: 'translate', text: 'I eat rice.', verdict: 'correct', errorCount: 0, source: 'ai', createdAt: '2026-12-16T00:00:00Z' }];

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
    startEnglishQuiz: vi.fn(async ({ partId, mode }) => ({ partId, chapterId: 'L0-05', title: t('Word order 1', 'শব্দের ক্রম ১'), mode, quizToken: 'tok', items: QUIZ_ITEMS })),
    checkEnglishItem: vi.fn(async ({ itemId }) => RESULTS.find((r) => r.itemId === itemId)),
    submitEnglishQuiz: vi.fn(async () => ({ kind: 'part', mode: 'practice', recorded: false, attemptId: null, score: { total: 4, correct: 3, wrong: 1, skipped: 0, percent: 75 }, summary: SUMMARY, results: RESULTS })),
    getEnglishMistakes: vi.fn(async (q) => notebook(q)),
    analyzeEnglishWriting: vi.fn(async () => WRITE_RESULT),
    aiCheckEnglishItem: vi.fn(async () => WRITE_RESULT),
    getEnglishWriteStats: vi.fn(async () => WRITE_STATS),
    getEnglishWriteHistory: vi.fn(async () => WRITE_HISTORY),
    getEnglishWriting: vi.fn(async (id) => ({ ...WRITE_RESULT, id, mode: 'translate', task: 'আমি ভাত খাই।', text: 'I eat rice.', source: 'rules', reason: 'USER_QUOTA', analysis: { ...WRITE_RESULT.analysis, original: 'I eat rice.', corrected: 'I eat rice.', verdict: 'unchecked', errors: [], steps_bn: [], alternatives: [], practice: [] } })),
    updateEnglishMistake: vi.fn(async (id, body) => ({ ...MISTAKE, ...body })),
    startEnglishRevision: vi.fn(async () => {
      throw new ApiError(422, 'NOTHING_TO_REVISE', 'Nothing yet');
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

  it('home: book with progress, Sentence Builder open, spoken English "coming soon", start link', async () => {
    renderAt('/english');
    expect(await screen.findByRole('heading', { level: 1, name: 'Learn English' })).toBeInTheDocument();
    expect(await screen.findByRole('link', { name: /English Book/ })).toHaveAttribute('href', '/english/book');
    expect(screen.getByRole('link', { name: /Sentence Builder/ })).toHaveAttribute('href', '/english/write');
    expect(screen.getAllByText('Coming soon')).toHaveLength(1);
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
  it('lesson: practice and test links', async () => {
    renderAt('/english/book/L0-05/L0-05-p01');
    await screen.findByRole('heading', { level: 1, name: /Word order L0-05-p01/ });
    expect(screen.getByRole('link', { name: /^Practice this lesson/ })).toHaveAttribute('href', '/english/book/L0-05/L0-05-p01/practice');
    expect(screen.getByRole('link', { name: /^Take a test/ })).toHaveAttribute('href', '/english/book/L0-05/L0-05-p01/practice?mode=test');
  });

  it('practice: every input type, check one answer, submit, see the result with lessons to re-read', async () => {
    const { user, source } = renderAt('/english/book/L0-05/L0-05-p01/practice');
    expect(await screen.findByText(/কোন বাক্যটি ঠিক\?/)).toBeInTheDocument();
    expect(source.startEnglishQuiz).toHaveBeenCalledWith({ partId: 'L0-05-p01', mode: 'practice' });

    const check = screen.getByRole('button', { name: /^Check/ });
    expect(check).toBeDisabled();
    await user.click(screen.getByRole('radio', { name: /I eat rice\./ }));
    await user.click(check);
    expect(source.checkEnglishItem).toHaveBeenCalledWith({ quizToken: 'tok', itemId: 'L0-05-p01-q01', response: { choice: 0 } });
    expect((await screen.findAllByRole('status')).some((el) => /Correct!/.test(el.textContent))).toBe(true);
    expect(screen.getByRole('radio', { name: /I eat rice\./ })).toBeDisabled();

    await user.click(screen.getByRole('button', { name: /^Next/ }));
    for (const w of ['I', 'eat', 'rice.']) await user.click(screen.getByRole('button', { name: w }));
    expect(screen.getByText(/2 of 4 answered/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^Next/ }));
    await user.click(screen.getByRole('radio', { name: 'go' }));

    await user.click(screen.getByRole('button', { name: /^Next/ }));
    await user.type(screen.getByRole('textbox'), 'I eat water');
    await user.click(screen.getByRole('button', { name: /^Submit/ }));

    expect(source.submitEnglishQuiz).toHaveBeenCalledWith({
      quizToken: 'tok',
      responses: [
        { itemId: 'L0-05-p01-q01', response: { choice: 0 } },
        { itemId: 'L0-05-p01-q02', response: { words: ['I', 'eat', 'rice.'] } },
        { itemId: 'L0-05-p01-q03', response: { segment: 1 } },
        { itemId: 'L0-05-p01-q04', response: { text: 'I eat water' } },
      ],
    });
    expect((await screen.findAllByText('75%')).length).toBeGreaterThan(0);
    expect(screen.getByText(/3 of 4 correct/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Read again/ })).toHaveAttribute('href', '/english/book/L0-05/L0-05-p01');
    expect(screen.getAllByText(/I drink water\./).length).toBeGreaterThan(0);
    expect(screen.getByText(/Sign in to save results/)).toBeInTheDocument();
  }, 20000); // many clicks and typing

  it('test mode: no Check; unanswered questions are flagged before submitting', async () => {
    const { user, source } = renderAt('/english/book/L0-05/L0-05-p01/practice?mode=test');
    await screen.findByText(/কোন বাক্যটি ঠিক\?/);
    expect(source.startEnglishQuiz).toHaveBeenCalledWith({ partId: 'L0-05-p01', mode: 'test' });
    expect(screen.queryByRole('button', { name: /^Check/ })).toBeNull();
    for (let i = 0; i < 3; i += 1) await user.click(screen.getByRole('button', { name: /^Next/ }));
    expect(screen.getByText(/4 questions are unanswered/)).toBeInTheDocument();
  });

  it('revision: guests are asked to sign in', async () => {
    renderAt('/english/revision');
    expect(await screen.findByText(/Sign in to take a revision test/)).toBeInTheDocument();
  });

  it('revision: signed in with nothing studied yet, it says so', async () => {
    const source = stubSource({ signedIn: true });
    renderAt('/english/revision', source);
    expect(await screen.findByText(/Finish a lesson or take a lesson quiz first/)).toBeInTheDocument();
    expect(source.startEnglishRevision).toHaveBeenCalledWith({ mode: 'test' });
  });
it('revision on chosen topics: practice mode, the concepts are sent', async () => {
    const source = stubSource({ signedIn: true });
    renderAt('/english/revision?concepts=svo.order,Bad!&mode=practice', source);
    await screen.findByText(/Finish a lesson or take a lesson quiz first/);
    expect(source.startEnglishRevision).toHaveBeenCalledWith({ mode: 'practice', concepts: ['svo.order'] });
    expect(screen.getByRole('heading', { level: 1, name: /Practise your mistakes/ })).toBeInTheDocument();
  });

  it('mistake notebook: guests are asked to sign in', async () => {
    const source = stubSource();
    renderAt('/english/mistakes', source);
    expect(await screen.findByText(/Sign in to keep a mistake notebook/)).toBeInTheDocument();
    expect(source.getEnglishMistakes).not.toHaveBeenCalled();
  });

  it('mistake notebook: right answer, rule, lesson link; note, mark fixed, filters, practise these', async () => {
    const source = stubSource({ signedIn: true });
    const { user } = renderAt('/english/mistakes', source);
    expect(await screen.findByText('I rice eat.')).toBeInTheDocument();
    expect(screen.getByText('I eat rice.')).toBeInTheDocument();
    expect(screen.getByText(/wrong 2×/)).toBeInTheDocument();
    expect(source.getEnglishMistakes).toHaveBeenCalledWith({ status: 'open' });
    expect(screen.getByRole('link', { name: /Read again/ })).toHaveAttribute('href', '/english/book/L0-05/L0-05-p01');
    expect(screen.getByRole('link', { name: /Practise these topics/ })).toHaveAttribute('href', '/english/revision?concepts=svo.order&mode=practice');

    await user.type(screen.getByRole('textbox', { name: /My note/ }), 'verb first');
    await user.click(screen.getByRole('button', { name: /Save note/ }));
    expect(source.updateEnglishMistake).toHaveBeenCalledWith('m1', { note: 'verb first' });
    expect(await screen.findByRole('button', { name: /^Saved/ })).toBeDisabled();

    await user.click(screen.getByRole('button', { name: /Mark as fixed/ }));
    expect(source.updateEnglishMistake).toHaveBeenCalledWith('m1', { resolved: true });
    await waitFor(() => expect(source.getEnglishMistakes).toHaveBeenCalledTimes(2));

    await user.click(screen.getByRole('button', { name: /Word order.*1 open/ }));
    await waitFor(() => expect(source.getEnglishMistakes).toHaveBeenLastCalledWith({ status: 'open', concept: 'svo.order' }));
    await user.click(screen.getByRole('button', { name: /Fixed \(0\)/ }));
    await waitFor(() => expect(source.getEnglishMistakes).toHaveBeenLastCalledWith({ status: 'resolved', concept: 'svo.order' }));
    expect(await screen.findByText('Nothing fixed yet.')).toBeInTheDocument();
  }, 20000);
it('sentence builder: guests are asked to sign in', async () => {
    const source = stubSource();
    renderAt('/english/write', source);
    expect(await screen.findByText(/Sign in to use the Sentence Builder/)).toBeInTheDocument();
    expect(source.getEnglishWriteStats).not.toHaveBeenCalled();
  });

  it('sentence builder: check a sentence, see marked mistakes, explanations, steps, practice, lessons and progress', async () => {
    const source = stubSource({ signedIn: true });
    const { user } = renderAt('/english/write', source);
    const check = await screen.findByRole('button', { name: /Check my English/ });
    expect(check).toBeDisabled();
    await user.type(screen.getByRole('textbox', { name: /Your English/ }), 'he go to school');
    await user.click(check);
    expect(source.analyzeEnglishWriting).toHaveBeenCalledWith({ mode: 'sentence', text: 'he go to school' });

    expect(await screen.findByText('Needs correction')).toBeInTheDocument();
    expect(screen.getByText('Checked by AI')).toBeInTheDocument();
    expect(screen.getByText('go', { selector: 'mark' })).toBeInTheDocument();
    expect(screen.getByText('He goes to school.')).toBeInTheDocument();
    expect(screen.getByText('he / she / it হলে verb-এ -s বসে।')).toBeInTheDocument();
    expect(screen.getByText('কর্তা: He')).toBeInTheDocument();
    expect(screen.getByText('He walks to school.')).toBeInTheDocument();
    expect(screen.getByText('He plays.')).not.toBeVisible();
    await user.click(screen.getByText('Show answer'));
    expect(screen.getByText('He plays.')).toBeVisible();
    const lessons = screen.getByRole('heading', { name: /Lessons to read/ }).closest('section');
    expect(within(lessons).getByRole('link', { name: /Read again/ })).toHaveAttribute('href', '/english/book/L2-02/L2-02-p03');
    expect(screen.getAllByText(/AI checks left today: 29 of 30/).length).toBeGreaterThan(0);

    expect(screen.getByText(/Mistakes per 100 words: 20 → 10/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /He \/ she \/ it \+ verb-s.*2×/ })).toHaveAttribute('href', '/english/book/L2-02/L2-02-p03');
    const progress = screen.getByRole('heading', { name: /Your progress/ }).closest('section');
    await user.click(within(progress).getByRole('button', { name: /^Open/ }));
    expect(source.getEnglishWriting).toHaveBeenCalledWith('w0');
    expect(await screen.findByText('Basic check: not AI')).toBeInTheDocument();
    expect(screen.getByText(/You have used today's AI checks/)).toBeInTheDocument();
    expect(screen.getByText('No common mistakes found')).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: /Bengali sentence/ })).toHaveValue('আমি ভাত খাই।');
  }, 20000);

  it('sentence builder: translation needs the Bengali sentence, which is sent with the answer', async () => {
    const source = stubSource({ signedIn: true });
    const { user } = renderAt('/english/write', source);
    await user.click(await screen.findByRole('button', { name: /Translate from Bengali/ }));
    await user.type(screen.getByRole('textbox', { name: /Your English/ }), 'I eat rice.');
    const check = screen.getByRole('button', { name: /Check my English/ });
    expect(check).toBeDisabled();
    await user.type(screen.getByRole('textbox', { name: /Bengali sentence/ }), 'আমি ভাত খাই।');
    await user.click(check);
    expect(source.analyzeEnglishWriting).toHaveBeenCalledWith({ mode: 'translate', text: 'I eat rice.', task: 'আমি ভাত খাই।' });
  }, 20000);
it('practice: a wrong written answer can be checked by the AI (signed in only)', async () => {
    const source = stubSource({ signedIn: true });
    const { user } = renderAt('/english/book/L0-05/L0-05-p01/practice', source);
    await screen.findByText(/কোন বাক্যটি ঠিক\?/);
    for (let i = 0; i < 3; i += 1) await user.click(screen.getByRole('button', { name: /^Next/ }));
    await user.type(screen.getByRole('textbox'), 'I eat water.');
    expect(screen.queryByRole('button', { name: /Ask the AI/ })).toBeNull();
    await user.click(screen.getByRole('button', { name: /^Check/ }));
    await user.click(await screen.findByRole('button', { name: /Ask the AI/ }));
    expect(source.aiCheckEnglishItem).toHaveBeenCalledWith({ quizToken: 'tok', itemId: 'L0-05-p01-q04', text: 'I eat water.' });
    expect(await screen.findByText('Checked by AI')).toBeInTheDocument();
    expect(screen.getByText('He goes to school.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Ask the AI/ })).toBeNull();
  }, 20000);
});



