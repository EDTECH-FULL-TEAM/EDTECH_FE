import { act, cleanup, render, screen, waitFor, within } from '@testing-library/react';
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
import { chapterStatus, englishSummary, isOpenedNotDone, mergeBody, readLocal, withChange } from '../lib/englishProgress';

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
  concepts: [{ id: 'svo.order', title: t('Word order', 'শব্দক্রম'), chapter: 'L0-05', total: 4, correct: 3, wrong: 1, skipped: 0, accuracy: 75, level: 2, memory: 'learning', lesson: 'L0-05-p01' }],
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
const SPOKEN_COURSE = {
  levels: [{ id: 'S1', title: t('Speaking foundations', 'কথা বলার ভিত'), modules: [
    { id: 'S1-01', level: 'S1', number: 1, title: t('Greetings and goodbyes', 'শুভেচ্ছা ও বিদায়'), available: true, draft: false, minutes: 15 },
    { id: 'S1-02', level: 'S1', number: 2, title: t('Introducing yourself', 'নিজের পরিচয় দেওয়া'), available: false, draft: false, minutes: null },
  ] }],
  totals: { modules: 2, available: 1 },
};
const SPOKEN_MODULE = {
  id: 'S1-01', level: 'S1', status: 'PUBLISHED', title: t('Greetings and goodbyes', 'শুভেচ্ছা ও বিদায়'), minutes: 15,
  goal_bn: 'শুভেচ্ছা জানাতে শিখবে।', situation_bn: 'কলেজে দেখা।',
  speakers: { A: { name: 'Riya', role_bn: 'ছাত্রী' }, B: { name: 'Sen', role_bn: 'শিক্ষক' } },
  dialogue: [{ speaker: 'A', en: 'Good morning, sir.', bn: 'সুপ্রভাত, স্যার।' }],
  expressions: [{ en: 'Good morning', bn: 'সুপ্রভাত', use_bn: 'সকালে দেখা হলে।' }],
  vocabulary: [{ en: 'morning', bn: 'সকাল', example: 'Good morning.' }],
  pronunciation: [{ en: 'morning', say_bn: 'মর্‌নিং', tip_bn: 'শেষের ng নাক দিয়ে।' }],
  mistakes: [{ wrong: 'Good night at meeting', right: 'Good evening.', why_bn: 'দেখা হলে evening বলো।' }],
  speak: [{ en: 'Good morning.', bn: 'সুপ্রভাত।' }],
  roleplay: { setting_bn: 'বিকেলে বন্ধুর সঙ্গে দেখা।', you_bn: 'তুমি বন্ধু।', start: 'r1', nodes: {
    r1: { say: { en: 'How are you?', bn: 'কেমন আছ?' }, options: [
      { en: 'I am fine, thanks.', ok: true, next: 'r2' },
      { en: 'Good night.', ok: false, why_bn: 'এখন বিকেল।' },
    ] },
    r2: { say: { en: 'Goodbye!', bn: 'বিদায়!' }, end: true },
  } },
  practice: [{ id: 'S1-01-t01', prompt_bn: 'শুভ সকাল বলো।' }],
  previous: null, next: { id: 'S1-02', title: t('Introducing yourself', 'নিজের পরিচয় দেওয়া') },
};

const PARA_CARD = { id: 'P-E01', level: 'easy', title: t('My Family', 'আমার পরিবার'), topic: t('Family', 'পরিবার'), count: 2 };
const PARA = {
  ...PARA_CARD,
  words: [{ bn: 'কৃষক', en: 'farmer' }],
  sentences: [
    { index: 0, bn: 'আমার বাবা একজন কৃষক।', hint_bn: 'পেশার আগে a / an বসে।' },
    { index: 1, bn: 'আমরা সবাই একে অপরকে ভালোবাসি।', hint_bn: 'We-এর সঙ্গে love।' },
  ],
  next: { id: 'P-E02', level: 'easy', title: t('My Village', 'আমার গ্রাম'), topic: t('Village', 'গ্রাম'), count: 5 },
};
function PARA_CHECK(index, text) {
  const model = index === 0 ? 'My father is a farmer.' : 'We love one another.';
  const base = { index, model, alternatives: index === 1 ? ['We all love each other.'] : [], tips: [], lesson: { partId: 'L1-05-p02', chapterId: 'L1-05' } };
  if (text.toLowerCase().replace(/[.]$/, '') === model.toLowerCase().replace(/[.]$/, '')) return { ...base, verdict: 'correct', answer: model, diff: [], mistakes: [] };
  if (!text) return { ...base, verdict: 'wrong', answer: model, diff: [], mistakes: [] };
  return {
    ...base,
    verdict: 'close',
    answer: model,
    diff: [{ word: 'my', op: 'same' }, { word: 'father', op: 'same' }, { word: 'is', op: 'same' }, { word: 'a', op: 'missing' }, { word: 'farmer', op: 'same' }],
    mistakes: [{ kind: 'article', wrong: '', right: 'a', explain_bn: '"a" বাদ পড়েছে।' }],
  };
}

function stubSource({ signedIn = false, server = { parts: {}, last: null } } = {}) {
  return {
    ...createFixtureDataSource({ latencyMs: 0 }),
    getMe: async () => ({ user: signedIn ? { id: 'u1', name: 'Riya', email: 'riya@example.com' } : null }),
    getEnglishCourse: vi.fn(async () => course()),
    getSpokenCourse: vi.fn(async () => SPOKEN_COURSE),
    getSpokenModule: vi.fn(async () => SPOKEN_MODULE),
    getSpokenProgress: vi.fn(async () => ({ lessons: {} })),
    saveSpokenProgress: vi.fn(async ({ lessons }) => ({ lessons: Object.fromEntries(lessons.map((item) => [item.id, { done: item.done ?? false, bestMatch: item.match ?? 0 }])) })),
    checkSpokenPractice: vi.fn(async ({ id, text }) => {
      const correct = text.trim().toLowerCase() === 'good morning, sir.';
      return {
        id,
        correct,
        skipped: !text.trim(),
        answer: 'Good morning, sir.',
        accept: ['Good morning, sir.'],
        ...(!correct && text.trim() && {
          nearest: 'Good morning, sir.',
          diff: [
            { word: 'Good', op: 'same' },
            { word: 'morning', op: 'same' },
            { word: 'sir.', op: 'missing' },
          ],
        }),
      };
    }),
    getEnglishChapter: vi.fn(async (id) => chapter(id)),
    getEnglishPart: vi.fn(async (id) => part(id)),
    getEnglishProgress: vi.fn(async () => server),
    saveEnglishProgress: vi.fn(async (body) => {
      for (const p of body.parts) server.parts[p.id] = { completedAt: p.completed ? '2026-12-16T00:00:00Z' : null, bookmarked: Boolean(p.bookmarked), lastSeenAt: null };
      if (body.last) server.last = { part: body.last, at: '2026-12-16T00:00:00Z' };
      return server;
    }),
    startEnglishChapterQuiz: vi.fn(async ({ chapterId, mode }) => ({ kind: 'chapter', chapterId, title: t('Chapter', 'অধ্যায়'), mode, quizToken: 'tok', items: QUIZ_ITEMS })),
    startEnglishQuiz: vi.fn(async ({ partId, mode }) => ({ partId, chapterId: 'L0-05', title: t('Word order 1', 'শব্দের ক্রম ১'), mode, quizToken: 'tok', items: QUIZ_ITEMS })),
    checkEnglishItem: vi.fn(async ({ itemId }) => RESULTS.find((r) => r.itemId === itemId)),
    submitEnglishQuiz: vi.fn(async () => ({ kind: 'part', mode: 'practice', recorded: false, attemptId: null, score: { total: 4, correct: 3, wrong: 1, skipped: 0, percent: 75 }, summary: SUMMARY, results: RESULTS })),
    getEnglishMistakes: vi.fn(async (q) => notebook(q)),
    analyzeEnglishWriting: vi.fn(async () => WRITE_RESULT),
    aiCheckEnglishItem: vi.fn(async () => WRITE_RESULT),
    getEnglishWriteStats: vi.fn(async () => WRITE_STATS),
    getEnglishWriteHistory: vi.fn(async () => WRITE_HISTORY),
    getEnglishParagraphs: vi.fn(async () => ({ levels: ['easy', 'medium', 'hard'], paragraphs: [PARA_CARD, { id: 'P-H01', level: 'hard', title: t('Cyclone', 'ঘূর্ণিঝড়'), topic: t('Disaster', 'দুর্যোগ'), count: 5 }] })),
    getEnglishParagraph: vi.fn(async () => PARA),
    getEnglishParagraphModel: vi.fn(async () => ({ id: 'P-E01', en: 'My father is a farmer. We love one another.' })),
    checkEnglishParagraph: vi.fn(async (id, { index, text }) => PARA_CHECK(index, text)),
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
  delete window.SpeechRecognition;
  delete window.webkitSpeechRecognition;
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

  it('opening a lesson never counts: only Done changes a chapter\'s status and progress', () => {
    const chapter = { available: true, parts: [{ id: 'L0-05-p01' }, { id: 'L0-05-p02' }] };
    let p = { parts: {}, last: null };
    p = withChange(p, { id: 'L0-05-p01', seen: true, last: 'L0-05-p01' });
    expect(chapterStatus(chapter, p)).toBe('not_started');
    expect(isOpenedNotDone(p.parts['L0-05-p01'])).toBe(true);
    expect(englishSummary(course(), p)).toMatchObject({ completed: 0, percent: 0 });
    p = withChange(p, { id: 'L0-05-p01', completed: true });
    expect(chapterStatus(chapter, p)).toBe('reading');
    expect(isOpenedNotDone(p.parts['L0-05-p01'])).toBe(false);
    p = withChange(p, { id: 'L0-05-p02', completed: true });
    expect(chapterStatus(chapter, p)).toBe('done');
  });
});

describe('English module', () => {
  it('is in the Learn menu', async () => {
    const { user } = renderAt('/english');
    await user.click(within(await screen.findByRole('navigation', { name: 'Site' })).getByRole('button', { name: /Learn/ }));
    expect(screen.getAllByRole('link', { name: /English: from zero/ })[0]).toHaveAttribute('href', '/english');
  });

  it('home: book with progress, Sentence Builder and Spoken English links, start link', async () => {
    renderAt('/english');
    expect(await screen.findByRole('heading', { level: 1, name: 'Learn English' })).toBeInTheDocument();
    expect(await screen.findByRole('link', { name: /English Book/ })).toHaveAttribute('href', '/english/book');
    expect(screen.getByRole('link', { name: /Sentence Builder/ })).toHaveAttribute('href', '/english/write');
    expect(screen.getByRole('link', { name: /Spoken English/ })).toHaveAttribute('href', '/english/speak');
    expect(screen.getByRole('link', { name: /^Start the first lesson/ })).toHaveAttribute('href', '/english/book/L0-05/L0-05-p01');
  });

  it('spoken course lists published modules and labels unavailable lessons', async () => {
    renderAt('/english/speak');
    expect(await screen.findByRole('heading', { level: 1, name: 'Spoken English' })).toBeInTheDocument();
    expect(await screen.findByRole('link', { name: /S1-01/ })).toHaveAttribute('href', '/english/speak/S1-01');
    expect(screen.getByText('Coming soon')).toBeInTheDocument();
  });

  it('spoken lesson supports role-play, text checking, and signed-in completion', async () => {
    const { user, source } = renderAt('/english/speak/S1-01', stubSource({ signedIn: true }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Greetings and goodbyes' })).toBeInTheDocument();
    expect(screen.getByText('Good morning, sir.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Choose a useful expression/ })).toHaveAttribute('href', '#spoken-expressions');
    await user.click(screen.getByRole('button', { name: 'Good night.' }));
    expect(screen.getByText('এখন বিকেল।')).toBeInTheDocument();
    await user.type(screen.getByLabelText('শুভ সকাল বলো।'), 'Good morning, sir.');
    await user.click(screen.getByRole('button', { name: /Check answer/ }));
    expect(await screen.findByText(/Good work — your answer matches/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Mark lesson complete/ }));
    await waitFor(() => expect(source.saveSpokenProgress).toHaveBeenCalledWith({ lessons: [{ id: 'S1-01', done: true }] }));
  });

  it('longer spoken lesson: second conversation, patterns and questions keep the English hidden until asked', async () => {
    const source = stubSource();
    source.getSpokenModule.mockResolvedValue({
      ...SPOKEN_MODULE,
      dialogue2: { title_bn: 'বাসস্টপে', situation_bn: 'সকালে দেখা।', speakers: SPOKEN_MODULE.speakers, lines: [{ speaker: 'A', en: 'Is this seat free?', bn: 'এই সিটটা কি খালি?' }] },
      patterns: [{ pattern: 'I am from ___.', bn: 'আমি ___ থেকে এসেছি।', use_bn: 'বাড়ি কোথায় বলতে।', items: [{ bn: 'আমি হুগলি থেকে এসেছি।', en: 'I am from Hooghly.' }] }],
      questions: [{ en: 'How are you today?', bn: 'আজ কেমন আছ?', sample: 'I am fine, thank you.', sample_bn: 'ভালো আছি, ধন্যবাদ।' }],
      talk: { prompt_bn: 'নিজের কথা বলো।', points_bn: ['নাম'], starters: ['My name is …'], sample: 'My name is Rina.', sample_bn: 'আমার নাম রিনা।' },
    });
    const { user } = renderAt('/english/speak/S1-01', source);
    expect(await screen.findByText('Is this seat free?')).toBeInTheDocument();
    for (const hidden of ['I am from Hooghly.', 'I am fine, thank you.', 'My name is Rina.']) {
      const box = screen.getByText(hidden).closest('details');
      expect(box).not.toHaveAttribute('open');
      await user.click(box.querySelector('summary'));
      expect(box).toHaveAttribute('open');
    }
    expect(screen.getByText('How are you today?')).toBeInTheDocument();
    expect(screen.getByText('My name is …')).toBeInTheDocument();
  });

  it('spoken practice explains missing words and clears old feedback when the student edits', async () => {
    const { user, source } = renderAt('/english/speak/S1-01');
    await screen.findByRole('heading', { level: 1, name: 'Greetings and goodbyes' });
    const input = screen.getByLabelText('শুভ সকাল বলো।');
    await user.type(input, 'Good morning');
    await user.click(screen.getByRole('button', { name: /Check answer/ }));

    expect(await screen.findByText(/Compare your sentence with this close answer/)).toBeInTheDocument();
    expect(screen.getByText('Closest answer')).toBeInTheDocument();
    expect(screen.getByText('sir.', { selector: 'span.rounded' })).toHaveClass('font-semibold');

    await user.clear(input);
    await user.type(input, 'Good morning, sir.');
    expect(screen.queryByText('Closest answer')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Check answer/ }));
    expect(await screen.findByText(/Good work — your answer matches/)).toBeInTheDocument();
    expect(source.checkSpokenPractice).toHaveBeenCalledTimes(2);
  });

  it('requires consent before browser speech recognition and shows the transcript match', async () => {
    let recognition;
    class FakeRecognition {
      constructor() { recognition = this; }
      start() {}
      abort() {}
    }
    window.SpeechRecognition = FakeRecognition;
    const { user } = renderAt('/english/speak/S1-01');
    await screen.findByRole('heading', { level: 1, name: 'Greetings and goodbyes' });
    await user.click(screen.getByRole('button', { name: /Start speaking/ }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Please agree to speech recognition');
    await user.click(screen.getByRole('checkbox'));
    expect(screen.getByRole('checkbox')).toBeChecked();
    await user.click(screen.getByRole('button', { name: /Start speaking/ }));
    expect(recognition.onresult).toBeTypeOf('function');
    act(() => recognition.onresult({ results: [[{ transcript: 'Good morning.' }]] }));
    expect(await screen.findByText((_, element) => element.tagName === 'P' && element.textContent.includes('Heard: Good morning.'))).toBeInTheDocument();
    expect(screen.getByText((_, element) => element.tagName === 'P' && element.textContent.includes('Word match: 100%'))).toBeInTheDocument();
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

    expect(readLocal().parts['L0-05-p02']?.completedAt).toBeFalsy(); // opening is not completing
    expect(screen.getByText(/Only lessons marked Done count/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^Done/ }));
    expect(screen.getByRole('button', { name: /Completed/ })).toHaveAttribute('aria-pressed', 'true');
    expect(readLocal().parts['L0-05-p02'].completedAt).toBeTruthy();
    expect(screen.getByText(/Lesson done! 1 of/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Go to the next lesson/ })).toHaveAttribute('href', '/english/book/L0-06/L0-06-p01');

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
    await user.click(screen.getByRole('button', { name: /^Done/ }));
    await waitFor(() => expect(source.saveEnglishProgress).toHaveBeenCalledWith({ parts: [{ id: 'L0-05-p02', completed: true }] }));
  });
  it('lesson: 12-step bar, self-test hides the English until tapped, listen buttons where speech exists', async () => {
    const spoken = [];
    window.speechSynthesis = { cancel() {}, speak: (u) => spoken.push(u.text), getVoices: () => [] };
    window.SpeechSynthesisUtterance = function Utterance(text) { this.text = text; };
    try {
      const { user } = renderAt('/english/book/L0-05/L0-05-p01');
      await screen.findByRole('heading', { level: 1, name: /Word order L0-05-p01/ });
      const steps = within(screen.getByRole('navigation', { name: 'Lesson steps' })).getAllByRole('link');
      expect(steps).toHaveLength(12);
      expect(steps[5]).toHaveAttribute('href', '#examples');
      await user.click(screen.getAllByRole('button', { name: 'Listen: I eat rice.' })[0]);
      expect(spoken).toEqual(['I eat rice.']);
      expect(screen.getByRole('button', { name: 'Listen: He reads a book.' })).toBeInTheDocument();
      const examples = document.getElementById('examples');
      await user.click(within(examples).getByRole('checkbox', { name: /Test yourself/ }));
      expect(within(examples).queryByText(/I eat rice\./)).toBeNull();
      await user.click(within(examples).getByRole('button', { name: /Tap to show the English/ }));
      expect(within(examples).getByText(/I eat rice\./)).toBeInTheDocument();
    } finally {
      delete window.speechSynthesis;
      delete window.SpeechSynthesisUtterance;
    }
  });

  it('practice grows with finished lessons: the number is shown, and a guest sends the lessons finished before this one', async () => {
    const at = '2026-12-01T00:00:00.000Z';
    localStorage.setItem('edtech:english', JSON.stringify({ parts: { 'L0-04-p01': { completedAt: at }, 'L0-04-p02': { completedAt: at }, 'L0-04-p03': { completedAt: null }, 'L1-01-p01': { completedAt: at } }, last: null }));
    renderAt('/english/book/L0-05/L0-05-p01');
    expect(await screen.findByText(/13 from this lesson \+ 4 from the lessons you have finished = 17 questions/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Short: 10 questions/ })).toHaveAttribute('href', '/english/book/L0-05/L0-05-p01/practice?size=10');
    cleanup();

    const quiz = renderAt('/english/book/L0-05/L0-05-p01/practice?size=10');
    await screen.findByText(/কোন বাক্যটি ঠিক\?/);
    expect(quiz.source.startEnglishQuiz).toHaveBeenCalledWith({ partId: 'L0-05-p01', mode: 'practice', size: 10, studied: ['L0-04-p01', 'L0-04-p02'] });
    cleanup();

    renderAt('/english/book/L0-05');
    expect(await screen.findByText(/33 questions: up to 30 from every lesson of this chapter \+ 3 from the chapters before it/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Take the chapter test/ })).toHaveAttribute('href', '/english/book/L0-05/test');
    cleanup();

    const test = renderAt('/english/book/L0-05/test');
    expect(await screen.findByRole('heading', { level: 1, name: /Chapter test/ })).toBeInTheDocument();
    await screen.findByText(/কোন বাক্যটি ঠিক\?/);
    expect(test.source.startEnglishChapterQuiz).toHaveBeenCalledWith({ chapterId: 'L0-05', mode: 'test', studied: ['L0-04-p01', 'L0-04-p02'] });
    expect(screen.queryByRole('button', { name: /^Check/ })).toBeNull();
    localStorage.clear();
  });

  it('lesson: practice and test links', async () => {
    renderAt('/english/book/L0-05/L0-05-p01');
    await screen.findByRole('heading', { level: 1, name: /Word order L0-05-p01/ });
    expect(screen.getByRole('link', { name: /^Practice this lesson/ })).toHaveAttribute('href', '/english/book/L0-05/L0-05-p01/practice');
    expect(screen.getByRole('link', { name: /^Take a test/ })).toHaveAttribute('href', '/english/book/L0-05/L0-05-p01/practice?mode=test');
  });

  it('recall: offered after Done, asks without instant answers and shows which questions are from earlier lessons', async () => {
    const { user } = renderAt('/english/book/L0-05/L0-05-p01');
    await screen.findByRole('heading', { level: 1, name: /Word order L0-05-p01/ });
    expect(screen.queryByRole('link', { name: /Recall it now/ })).toBeNull();
    await user.click(screen.getByRole('button', { name: /^Done/ }));
    expect(await screen.findByRole('link', { name: /Recall it now/ })).toHaveAttribute('href', '/english/book/L0-05/L0-05-p01/practice?mode=recall');
    cleanup();

    const source = stubSource();
    source.startEnglishQuiz = vi.fn(async () => ({ kind: 'recall', partId: 'L0-05-p01', mode: 'test', quizToken: 'tok', items: [{ ...QUIZ_ITEMS[0], review: true, partId: 'L0-04-p01' }] }));
    renderAt('/english/book/L0-05/L0-05-p01/practice?mode=recall', source);
    expect(await screen.findByText('From an earlier lesson')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: /Recall: 3 questions/ })).toBeInTheDocument();
    expect(source.startEnglishQuiz).toHaveBeenCalledWith({ partId: 'L0-05-p01', mode: 'test', recall: true });
    expect(screen.queryByRole('button', { name: /^Check/ })).toBeNull();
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

  it('practice: a right answer in other words is marked right, with our sentence as another way to say it', async () => {
    const { user, source } = renderAt('/english/book/L0-05/L0-05-p01/practice');
    await screen.findByText(/কোন বাক্যটি ঠিক\?/);
    source.checkEnglishItem.mockResolvedValueOnce({ itemId: 'L0-05-p01-q04', concept: 'svo.order', type: 'translate', correct: true, skipped: false, otherWords: 'The answer is incorrect.', reveal: { explain: 'ব্যাখ্যা', answer: 'The answer is incorrect.', accept: ['The answer is incorrect.'] } });
    for (let i = 0; i < 3; i += 1) await user.click(screen.getByRole('button', { name: /^Next/ }));
    await user.type(screen.getByRole('textbox'), 'The answer is wrong');
    await user.click(screen.getByRole('button', { name: /^Check/ }));
    expect(await screen.findByText(/It can also be said/)).toBeInTheDocument();
    expect(screen.getByText('The answer is incorrect.')).toBeInTheDocument();
    expect(screen.queryByText(/may also be right/)).toBeNull();
  });

  it('practice: a typed answer that may also be right is shown as such, not as wrong', async () => {
    const { user, source } = renderAt('/english/book/L0-05/L0-05-p01/practice');
    await screen.findByText(/কোন বাক্যটি ঠিক\?/);
    source.checkEnglishItem.mockResolvedValueOnce({ itemId: 'L0-05-p01-q04', concept: 'svo.order', type: 'translate', correct: false, skipped: false, unsure: true, feedback: { nearest: 'I drink water.', diff: [] }, reveal: { explain: 'ব্যাখ্যা', answer: 'I drink water.', accept: ['I drink water.'] } });
    for (let i = 0; i < 3; i += 1) await user.click(screen.getByRole('button', { name: /^Next/ }));
    await user.type(screen.getByRole('textbox'), 'I sip water');
    await user.click(screen.getByRole('button', { name: /^Check/ }));
    expect(await screen.findByText(/Your answer may also be right/)).toBeInTheDocument();
    expect(screen.getByText(/not counted as a mistake/)).toBeInTheDocument();
    expect(screen.getByText(/Our answer/)).toBeInTheDocument();
    expect(screen.queryByText('Not quite')).toBeNull();
  });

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
    expect(source.analyzeEnglishWriting).toHaveBeenCalledWith({ mode: 'sentence', text: 'he go to school', deep: false });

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
    expect(source.analyzeEnglishWriting).toHaveBeenCalledWith({ mode: 'translate', text: 'I eat rice.', deep: false, task: 'আমি ভাত খাই।' });
  }, 20000);

  it('sentence builder: the free check comes first; the AI runs only when asked', async () => {
    const source = stubSource({ signedIn: true });
    source.analyzeEnglishWriting.mockImplementationOnce(async () => ({ ...WRITE_RESULT, source: 'rules', reason: 'basic_first' }));
    const { user } = renderAt('/english/write', source);
    await user.type(await screen.findByRole('textbox', { name: /Your English/ }), 'he go to school');
    await user.click(screen.getByRole('button', { name: /Check my English/ }));
    expect(await screen.findByText(/Free basic check \(no AI used\)/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Check deeper with AI/ }));
    expect(source.analyzeEnglishWriting).toHaveBeenLastCalledWith({ mode: 'sentence', text: 'he go to school', deep: true });
  }, 20000);

  it('paragraph practice: listed under the Sentence Builder for guests too, with a level filter', async () => {
    const { user } = renderAt('/english/write');
    expect(await screen.findByRole('link', { name: /My Family/ })).toHaveAttribute('href', '/english/write/p/P-E01');
    expect(screen.getByRole('link', { name: /Cyclone/ })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^Hard/ }));
    expect(screen.queryByRole('link', { name: /My Family/ })).toBeNull();
  }, 20000);

  it('paragraph practice: read, translate each sentence, see the mistake explained, then the result', async () => {
    localStorage.removeItem('edtech:english:paragraphs');
    const source = stubSource();
    const { user } = renderAt('/english/write/p/P-E01', source);
    expect(await screen.findByRole('heading', { level: 1, name: /My Family/ })).toBeInTheDocument();
    expect(screen.getByText(/আমার বাবা একজন কৃষক। আমরা সবাই/)).toBeInTheDocument();
    expect(screen.queryByRole('textbox')).toBeNull(); // read first
    await user.click(screen.getByRole('button', { name: /start translating/ }));

    const [first, second] = screen.getAllByRole('listitem').filter((li) => within(li).queryByRole('textbox'));
    await user.click(within(first).getByRole('button', { name: /Hint/ }));
    expect(within(first).getByText('পেশার আগে a / an বসে।')).toBeInTheDocument();
    await user.type(within(first).getByRole('textbox'), 'My father is farmer.');
    await user.click(within(first).getByRole('button', { name: /^Check/ }));
    expect(source.checkEnglishParagraph).toHaveBeenCalledWith('P-E01', { index: 0, text: 'My father is farmer.' });
    expect(await within(first).findByText('Almost right')).toBeInTheDocument();
    expect(within(first).getByText('+a')).toBeInTheDocument();
    expect(within(first).getByText(/"a" বাদ পড়েছে।/)).toBeInTheDocument();
    expect(within(first).getByRole('link', { name: /Read the lesson/ })).toHaveAttribute('href', '/english/book/L1-05/L1-05-p02');
    expect(within(first).queryByRole('button', { name: /Check deeper with AI/ })).toBeNull(); // guests: no AI

    await user.click(within(first).getByRole('button', { name: /Try again/ }));
    await user.clear(within(first).getByRole('textbox'));
    await user.type(within(first).getByRole('textbox'), 'My father is a farmer.');
    await user.click(within(first).getByRole('button', { name: /^Check/ }));
    expect(await within(first).findByText('Correct!')).toBeInTheDocument();

    await user.type(within(second).getByRole('textbox'), 'We all love each other.');
    await user.click(within(second).getByRole('button', { name: /^Check/ }));
    expect(await screen.findByRole('heading', { name: /Your result/ })).toBeInTheDocument();
    expect(screen.getByText(/0 of 2 sentences right on the first try/)).toBeInTheDocument();
    expect(await screen.findByText('My father is a farmer. We love one another.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Next paragraph/ })).toHaveAttribute('href', '/english/write/p/P-E02');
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



