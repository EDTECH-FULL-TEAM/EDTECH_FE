import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '../App';
import { AuthProvider } from '../app/AuthContext';
import { DataSourceProvider } from '../app/DataSourceContext';
import { createFixtureDataSource } from '../lib/dataSource';
import { clearResourceCache } from '../hooks/useResource';
import { languageStore } from '../hooks/useLanguagePreference';
import { localDrafts, saveLocalDraft } from '../lib/englishWriting';

const t = (en, bn) => ({ en, bn });
const card = (id, stage, kind, title, extra) => ({ id, stage, kind, title: t(title, title), topic: t('Topic', 'বিষয়'), minutes: 10, words: null, count: 2, state: null, ...extra });
const LIST = {
  help: 1,
  stages: [
    { stage: 1, title: t('Sentences', 'বাক্য'), beside: [0], sub_bn: 'ছোট বাক্য।', tasks: [card('W1-01', 1, 'sentences', 'Morning', { state: { draft: false, attempts: 1, best: 80, last: 80 } }), card('W1-02', 1, 'sentences', 'Market')] },
    { stage: 5, title: t('Guided report', 'প্রতিবেদন'), beside: [3, 4], sub_bn: 'পুরো প্রতিবেদন।', tasks: [card('W5-01', 5, 'newspaper', 'Bus accident', { words: { min: 100, max: 140 } })] },
  ],
  passages: [{ id: 'P-T01', level: 'passage', title: t('The river', 'নদী'), topic: t('Nature', 'প্রকৃতি'), count: 6, state: null }],
};
const SENTENCES = { id: 'W1-01', stage: 1, kind: 'sentences', title: t('Morning', 'সকাল'), minutes: 5, words: null, stageTitle: t('Sentences', 'বাক্য'), situation_bn: 'সকালের কথা লেখো।', pattern_bn: 'কর্তা + verb', help: [{ bn: 'সকাল', en: 'morning' }], prompts: [{ bn: 'আমি ভাত খাই।', hint_bn: 'I + V1' }, { bn: 'সে স্কুলে যায়।', hint_bn: 'he + -s' }], suggestedHelp: 1, state: null, next: { id: 'W1-02', title: t('Market', 'বাজার') } };
const TEXT = 'Five passenger was injured.';
const REPORT = { id: 'W5-01', stage: 5, kind: 'newspaper', title: t('Bus accident', 'বাস দুর্ঘটনা'), minutes: 20, words: { min: 100, max: 140 }, stageTitle: t('Guided report', 'প্রতিবেদন'), situation_bn: 'একটা বাস দুর্ঘটনার প্রতিবেদন লেখো।', points: [{ index: 0, bn: 'পাঁচ জন আহত', en: 'five injured', w: 'what' }], help: [{ bn: 'আহত', en: 'injured' }], questions_bn: ['কী হয়েছিল?'], starters: ['A bus hit …'], outline_bn: ['শিরোনাম'], reporter: { place: 'Howrah', date: '5 June' }, suggestedHelp: 1, state: null, next: null };
const RESULT = {
  id: 'W5-01', kind: 'newspaper', recorded: true, submissionId: 's1', done: 3, total: 6, good: false, seenModel: false, suggestedHelp: 1,
  model: { text: 'Bus Accident in Howrah\n\nFive passengers were injured.', notes_bn: ['lead ছোট।'] },
  result: {
    words: 4,
    checks: [{ id: 'headline', ok: false, label_bn: 'শিরোনাম', note_bn: 'শিরোনাম নেই।', hint_bn: 'এক লাইনে লেখো।', lesson: null }, { id: 'opinion', ok: true, label_bn: 'মতামত', note_bn: '' }],
    points: [{ index: 0, ok: true, w: 'what', bn: 'পাঁচ জন আহত', en: 'five injured' }], w5h1: [{ w: 'what', ok: true }, { w: 'when', ok: false }],
    errors: [{ start: 5, end: 14, wrong: 'passenger', right: 'passengers', rule_bn: 'একের বেশি হলে plural।', explain_bn: 'Five আছে।', concept: 'noun.plural' }],
    skills: [{ id: 'structure', done: 1, total: 2, level: 'fair' }, { id: 'language', done: 1, total: null, level: 'fair' }],
    lessons: [{ id: 'noun.plural', title: t('Plurals', 'বহুবচন'), lesson: { partId: 'L1-02-p01' } }],
  },
};

function source({ signedIn = false } = {}) {
  return {
    ...createFixtureDataSource({ latencyMs: 0 }),
    getMe: async () => ({ user: signedIn ? { id: 'u1', name: 'Riya', email: 'riya@example.com' } : null }),
    getEnglishWritingTasks: vi.fn(async () => LIST),
    getEnglishWritingTask: vi.fn(async (id) => (id === 'W1-01' ? SENTENCES : REPORT)),
    giveUpEnglishWriting: vi.fn(async () => ({ model: { text: 'The model report.' } })),
    saveEnglishWritingDraft: vi.fn(async () => ({})),
    submitEnglishWriting: vi.fn(async () => RESULT),
    analyzeEnglishWriting: vi.fn(async () => ({ id: 'a1', source: 'ai', lessons: [], quota: { remaining: 29, limit: 30 }, analysis: { original: TEXT, corrected: 'Five passengers were injured.', verdict: 'incorrect', errors: [], steps_bn: [], alternatives: [], practice: [] } })),
  };
}

function renderAt(path, src = source()) {
  const user = userEvent.setup();
  const view = render(<DataSourceProvider source={src}><AuthProvider><MemoryRouter initialEntries={[path]}><AppRoutes /></MemoryRouter></AuthProvider></DataSourceProvider>);
  return { user, src, ...view };
}

beforeEach(() => {
  localStorage.clear();
  clearResourceCache();
  act(() => languageStore.set('en'));
});

describe('writing path', () => {
  it('path: open to guests, all stages and passages linked, suggests the first task not handed in', async () => {
    renderAt('/english/write/path');
    const next = (await screen.findByRole('heading', { level: 2, name: /next/i })).closest('section');
    expect(within(next).getByText('Market')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Bus accident/ })).toHaveAttribute('href', '/english/write/t/W5-01');
    expect(screen.getByRole('link', { name: /The river/ })).toHaveAttribute('href', '/english/write/t/P-T01');
  }, 20000);

  it('path: an unfinished draft is offered first', async () => {
    saveLocalDraft(null, 'W5-01', { answers: { text: 'A bus' }, help: 2, ms: 5, at: new Date().toISOString() });
    renderAt('/english/write/path');
    expect(await screen.findByText('Guided report')).toBeInTheDocument();
    const links = screen.getAllByRole('link', { name: /continue/i });
    expect(links[0]).toHaveAttribute('href', '/english/write/t/W5-01');
  }, 20000);

  it('sentence task: one box per sentence, sent together; result compares each one', async () => {
    const src = source();
    src.submitEnglishWriting.mockResolvedValue({ ...RESULT, id: 'W1-01', kind: 'sentences', recorded: false, done: 1, total: 2, model: { text: 'I eat rice. He goes to school.' }, result: { words: 7, extra: [], sentences: [
      { index: 0, bn: 'আমি ভাত খাই।', given: 'I eat rice.', verdict: 'correct', model: 'I eat rice.', alternatives: [], mistakes: [], tips: [], diff: [] },
      { index: 1, bn: 'সে স্কুলে যায়।', given: 'He go to school.', verdict: 'close', answer: 'He goes to school.', model: 'He goes to school.', alternatives: [], mistakes: [{ explain_bn: 'he হলে -s বসে।' }], tips: [], diff: [], lesson: { partId: 'L2-02-p03' } },
    ] } });
    const { user } = renderAt('/english/write/t/W1-01', src);
    const boxes = await screen.findAllByRole('textbox');
    expect(boxes).toHaveLength(2);
    await user.type(boxes[0], 'I eat rice.');
    await user.type(boxes[1], 'He go to school.');
    await user.click(screen.getByRole('button', { name: new RegExp('submit|hand in|check', 'i') }));
    expect(src.submitEnglishWriting).toHaveBeenCalledWith(expect.objectContaining({ id: 'W1-01', answers: { items: ['I eat rice.', 'He go to school.'] } }));
    expect(await screen.findByText('he হলে -s বসে।')).toBeInTheDocument();
    expect(screen.getByText('He goes to school.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Market/ })).toHaveAttribute('href', '/english/write/t/W1-02');
    expect(localDrafts(null)['W1-01']).toBeUndefined();
  }, 20000);

  it('report: less help hides words and starters; the correction and the model stay hidden until asked or handed in', async () => {
    const { user, src } = renderAt('/english/write/t/W5-01', source({ signedIn: true }));
    expect(await screen.findByText('A bus hit …')).toBeInTheDocument();
    expect(screen.queryByText(/Bus Accident in Howrah/)).toBeNull();
    const help = screen.getByRole('group');
    await user.click(within(help).getAllByRole('button')[3]);
    expect(screen.queryByText('A bus hit …')).toBeNull();
    expect(screen.queryByText('শিরোনাম')).toBeNull();
    expect(screen.getByText('five injured')).toBeInTheDocument();

    await user.type(screen.getByRole('textbox'), TEXT);
    await waitFor(() => expect(src.saveEnglishWritingDraft).toHaveBeenCalledWith('W5-01', expect.objectContaining({ answers: { text: TEXT }, help: 4 })), { timeout: 4000 });
    await user.click(screen.getAllByRole('button').find((b) => b.type === 'submit' && b.closest('form')?.querySelector('textarea')));
    expect(await screen.findByText('শিরোনাম নেই।')).toBeInTheDocument();
    expect(screen.getByText('passenger', { selector: 'mark' })).toBeInTheDocument();
    expect(screen.getByText('passengers')).not.toBeVisible();
    expect(screen.getByText(/not exam marks/i)).toBeInTheDocument();
    expect(screen.getByText(/Bus Accident in Howrah/)).toBeInTheDocument();
    expect(src.analyzeEnglishWriting).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: /AI/ }));
    expect(src.analyzeEnglishWriting).toHaveBeenCalledWith({ mode: 'paragraph', text: TEXT, deep: true });
    expect(await screen.findByText('Five passengers were injured.')).toBeInTheDocument();
  }, 20000);

  it('report: giving up shows the model; a guest draft survives closing the page', async () => {
    const first = renderAt('/english/write/t/W5-01');
    await first.user.type(await screen.findByRole('textbox'), 'A bus');
    first.unmount();
    const { user, src } = renderAt('/english/write/t/W5-01');
    expect(await screen.findByRole('textbox')).toHaveValue('A bus');
    const giveUp = screen.getAllByRole('button').filter((b) => b.closest('form')?.querySelector('textarea') && b.type === 'button').at(-1);
    await user.click(giveUp);
    expect(await screen.findByText('The model report.')).toBeInTheDocument();
    expect(src.giveUpEnglishWriting).toHaveBeenCalledWith('W5-01');
  }, 20000);
});
