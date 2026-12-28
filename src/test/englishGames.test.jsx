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

const t = (en, bn) => ({ en, bn });
const LIST = { games: [
  { id: 'detective', title: t('Grammar Detective', 'ভুল ধরো'), goal: t('Find and fix', 'সারাও'), minutes: 5, size: 8, total: 900, rounds: 2, today: true },
  { id: 'forms', title: t('V1, V2, V3', 'V1, V2, V3'), goal: t('Type the forms', 'রূপ লেখো'), minutes: 4, size: 10, rounds: 0, today: false },
] };
const base = { kind: 'game', mode: 'practice', quizToken: 'token-token' };
const ROUNDS = {
  detective: { ...base, game: 'detective', title: t('Grammar Detective', 'ভুল ধরো'), items: [{ id: 'L1-10-p01-q01', type: 'repair', difficulty: 1, concept: 'sva.basic', prompt: { bn: 'ভুল অংশটি বেছে নাও।' }, segments: ['He', 'go', 'to school.'] }] },
  change: { ...base, game: 'change', title: t('One Sentence, Many Changes', 'এক বাক্য'), chains: [{ start: t('He goes home.', 'সে বাড়ি যায়।'), steps: ['G-T01-1', 'G-T01-2'] }], items: [
    { id: 'G-T01-1', type: 'change', difficulty: 1, concept: 'x', prompt: { en: 'He goes home.', bn: 'না-বাচক করো।' } },
    { id: 'G-T01-2', type: 'change', difficulty: 1, concept: 'x', prompt: { bn: 'অতীতে নাও।' } }] },
  story: { ...base, game: 'story', title: t('Complete the Story', 'গল্প'), stories: [{ title: t('The Lost Umbrella', 'ছাতা'), text: 'Mita {1} home.', items: ['G-S01-1', 'G-S01-2'] }], items: [
    { id: 'G-S01-1', type: 'gap', difficulty: 1, concept: 'x', prompt: { en: 'Mita ___ home.', bn: '(go)-এর ঠিক রূপ লেখো।' } },
    { id: 'G-S01-2', type: 'free', difficulty: 1, concept: 'x', prompt: { bn: 'শেষটা লেখো।' } }] },
  forms: { ...base, game: 'forms', title: t('V1, V2, V3', 'V1, V2, V3'), items: [{ id: 'G-V-go', type: 'forms', difficulty: 1, concept: 'x', prompt: { en: 'go', bn: 'যাওয়া' } }] },
};
const CHECKS = {
  'L1-10-p01-q01': { correct: false, skipped: false, feedback: { found: true, chosen: 'go' }, reveal: { explain: 'He একজন, তাই goes।', segment: 1, fix: 'goes' }, rule: { answer: 'sva.basic', options: [{ id: 'tense.x', title: t('Past tense', 'অতীত') }, { id: 'sva.basic', title: t('Subject and verb', 'কর্তা ও ক্রিয়া') }, { id: 'art.x', title: t('Articles', 'আর্টিকল') }] } },
  'G-T01-1': { correct: false, skipped: true, reveal: { explain: 'does not + V1', answer: 'He does not go home.' } },
  'G-T01-2': { correct: true, skipped: false, reveal: { explain: 'did not + V1', answer: 'He did not go home.' } },
  'G-S01-1': { correct: true, skipped: false, reveal: { explain: 'V2', answer: 'went' } },
  'G-S01-2': { correct: false, unsure: true, skipped: false, feedback: { errors: [{ wrong: 'go', right: 'went', explain_bn: 'অতীতের কথা।' }] }, reveal: { explain: '', answer: 'She slept.' } },
  'G-V-go': { correct: false, skipped: false, feedback: { ok: [true, false] }, reveal: { explain: 'go', forms: [['went'], ['gone']] } },
};

function source({ signedIn = false } = {}) {
  return {
    ...createFixtureDataSource({ latencyMs: 0 }),
    getMe: async () => ({ user: signedIn ? { id: 'u1', name: 'Riya', email: 'riya@example.com' } : null }),
    getEnglishGames: vi.fn(async () => LIST),
    startEnglishGame: vi.fn(async (id) => ROUNDS[id]),
    checkEnglishItem: vi.fn(async ({ itemId }) => ({ itemId, type: 'x', concept: 'x', ...CHECKS[itemId] })),
    submitEnglishQuiz: vi.fn(async ({ responses }) => ({ kind: 'game', recorded: signedIn, score: { total: 1, correct: 0, wrong: 1, skipped: 0, unsure: 0, percent: 0 }, summary: null, results: responses.map((r) => ({ itemId: r.itemId, ...CHECKS[r.itemId] })) })),
  };
}
function renderAt(path, src = source()) {
  const user = userEvent.setup();
  render(<DataSourceProvider source={src}><AuthProvider><MemoryRouter initialEntries={[path]}><AppRoutes /></MemoryRouter></AuthProvider></DataSourceProvider>);
  return { user, src };
}

beforeEach(() => {
  localStorage.clear();
  clearResourceCache();
  act(() => languageStore.set('en'));
});

describe('English learning games', () => {
  it('lists the games with their goal, time and what was played today', async () => {
    renderAt('/english/games');
    const link = await screen.findByRole('link', { name: /Grammar Detective/ });
    expect(link).toHaveAttribute('href', '/english/games/detective');
    expect(within(link).getByText('Played today')).toBeInTheDocument();
    expect(within(link).getByText('from 900 in all')).toBeInTheDocument();
    expect(screen.getByText('4 min · 10 questions')).toBeInTheDocument();
  });

  it('detective: tap, correct, name the rule before the explanation, then the result', async () => {
    const { user, src } = renderAt('/english/games/detective');
    await user.click(await screen.findByRole('radio', { name: 'go' }));
    expect(screen.getByRole('button', { name: /show me/ })).toBeInTheDocument(); // the part is not changed yet
    const box = screen.getByRole('textbox', { name: /Correct this part/ });
    expect(box).toHaveValue('go');
    await user.type(box, 'ing');
    await user.click(screen.getByRole('button', { name: /^Check(?!ing)/ }));
    expect(src.checkEnglishItem).toHaveBeenCalledWith({ quizToken: 'token-token', itemId: 'L1-10-p01-q01', response: { segment: 1, text: 'going' } });
    await screen.findByText(/Which rule was broken/);
    expect(screen.queryByText(/He একজন/)).toBeNull();
    await user.click(screen.getByRole('button', { name: /Subject and verb/ }));
    expect(screen.getByText(/He একজন/)).toBeInTheDocument();
    expect(screen.getByText(/found the right place/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /See the result/ }));
    expect(await screen.findByRole('button', { name: /Another round/ })).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem('edtech:english:games')).detective).toEqual(['L1-10-p01-q01']);
    expect(screen.getByRole('link', { name: /Other games/ })).toHaveAttribute('href', '/english/games');
  });

  it('chain: the next sentence appears only after the step before is checked; a shown answer is sent as skipped', async () => {
    const { user, src } = renderAt('/english/games/change');
    expect(await screen.findByText('না-বাচক করো।')).toBeInTheDocument();
    expect(screen.queryByText('He does not go home.')).toBeNull();
    await user.click(screen.getByRole('button', { name: /show me/ }));
    await user.click(await screen.findByRole('button', { name: /Next/ }));
    expect(screen.getByText('He does not go home.')).toBeInTheDocument();
    await user.type(screen.getByRole('textbox'), 'He did not go home.');
    await user.click(screen.getByRole('button', { name: /^Check(?!ing)/ }));
    await user.click(await screen.findByRole('button', { name: /See the result/ }));
    await waitFor(() => expect(src.submitEnglishQuiz).toHaveBeenCalledWith({ quizToken: 'token-token', responses: [{ itemId: 'G-T01-2', response: { text: 'He did not go home.' } }] }));
  });

  it('story: gaps fill in as they are answered; the own ending shows mistakes, not right or wrong', async () => {
    const { user } = renderAt('/english/games/story');
    await user.type(await screen.findByRole('textbox'), 'went{Enter}');
    const story = screen.getByRole('region', { name: 'The Lost Umbrella' });
    expect(await within(story).findByText('went')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Next/ }));
    await user.type(screen.getByRole('textbox'), 'She go to bed.');
    await user.click(screen.getByRole('button', { name: /^Check(?!ing)/ }));
    expect(await screen.findByText(/not marked right or wrong/)).toBeInTheDocument();
    expect(screen.getByText(/অতীতের কথা/)).toBeInTheDocument();
    expect(screen.queryByText('Not quite')).toBeNull();
  });

  it('forms: two boxes, both sent; a signed-in student sends no list of seen questions', async () => {
    const { user, src } = renderAt('/english/games/forms', source({ signedIn: true }));
    await user.type(await screen.findByRole('textbox', { name: /V2/ }), 'went');
    await user.type(screen.getByRole('textbox', { name: /V3/ }), 'went');
    await user.click(screen.getByRole('button', { name: /^Check(?!ing)/ }));
    expect(src.checkEnglishItem).toHaveBeenCalledWith(expect.objectContaining({ response: { texts: ['went', 'went'] } }));
    expect(await screen.findByText('went, gone')).toBeInTheDocument();
    expect(src.startEnglishGame).toHaveBeenLastCalledWith('forms', {});
  });

  it('an unknown game says so', async () => {
    const { src } = renderAt('/english/games/chess');
    expect(await screen.findByText('This game was not found.')).toBeInTheDocument();
    expect(src.startEnglishGame).not.toHaveBeenCalled();
  });
});

describe('Parts of Speech Detective', () => {
  const words = ['He', 'runs', 'fast.'];
  const reveal = { explain: 'fast বলছে runs কীভাবে।', words: [{ label: 'pr', also: [], why: 'He নামের বদলে।' }, { label: 'v', also: [], why: 'runs কাজ।' }, { label: 'adv', also: [], why: 'fast কীভাবে।' }] };
  const prompt = { en: 'He runs fast.', bn: '**fast** এই বাক্যে কোন পদ?' };
  const common = { difficulty: 1, concept: 'pos.identify', level: 1, words, bn: 'সে জোরে দৌড়ায়।', prompt };
  const items = [
    { ...common, id: 'G-P-020-n3', type: 'pos_name', mode: 'name', at: 2, choices: ['v', 'adj', 'adv', 'prep'] },
    { ...common, id: 'G-P-020-a-v', type: 'pos_tap', mode: 'find' },
    { ...common, id: 'G-P-020-b', type: 'pos_label', mode: 'break', given: [], choices: ['pr', 'v', 'adj', 'adv'] },
  ];
  const checks = {
    'G-P-020-n3': { correct: false, skipped: false, tags: ['adv>adj'], feedback: { ok: [false], right: 0, of: 1, differences: [{ pair: 'adj|adv', bn: 'কার বর্ণনা, সেটা দেখো।', examples: ['a **slow** car'] }] }, reveal: { ...reveal, label: 'adv', also: [] } },
    'G-P-020-a-v': { correct: true, skipped: false, reveal: { ...reveal, picks: [1], optional: [] } },
    'G-P-020-b': { correct: true, skipped: false, reveal },
  };
  const report = {
    answers: { correct: 4, total: 5 }, parts: [{ part: 'adv', correct: 1, total: 2, accuracy: 50, before: 30 }, { part: 'v', correct: 2, total: 2, accuracy: 100 }], strong: ['v'], weak: ['adv'],
    pairs: [{ want: 'adv', got: 'adj', times: 1, bn: 'কার বর্ণনা, সেটা দেখো।', examples: ['a **slow** car'] }], cleared: [], fixed: 1, kept: [{ part: 'v', days: 3, accuracy: 100 }], lessons: [{ partId: 'L1-04-p05', title: t('Adjective or adverb', 'বিশেষণ না ক্রিয়া-বিশেষণ') }],
  };
  const posSource = (over = {}, opts) => ({
    ...source(opts),
    startEnglishGame: vi.fn(async () => ({ ...base, game: 'pos', title: t('Parts of Speech Detective', 'পদ চেনার খেলা'), setup: { level: 1, why: { again: 1, pair: 2 }, seconds: null }, items })),
    checkEnglishItem: vi.fn(async ({ itemId }) => ({ itemId, ...checks[itemId] })),
    submitEnglishQuiz: vi.fn(async () => ({ kind: 'game', game: 'pos', recorded: true, score: { total: 3, correct: 2, wrong: 1, skipped: 0, unsure: 0, percent: 67 }, summary: null, pos: report, results: items.map((it) => ({ itemId: it.id, ...checks[it.id] })) })),
    getPosProfile: vi.fn(async () => ({ rounds: 2, level: 1, parts: [{ part: 'adv', correct: 3, total: 10, accuracy: 30, recent: 30 }], weak: ['adv'], due: [], pairs: [], wrong: 0 })),
    ...over,
  });

  it('name, tap and label a word; colours and reasons come only after checking; the report shows the mix-up', async () => {
    const { user, src } = renderAt('/english/games/pos', posSource());
    await user.click(await screen.findByRole('button', { name: /Quick start/ }));
    expect(await screen.findByText(/1 earlier mistake/)).toBeInTheDocument();
    expect(screen.queryByText(/The whole sentence/)).toBeNull();
    await user.click(screen.getByRole('button', { name: /Adjective/ }));
    await user.click(screen.getByRole('button', { name: /^Check(?!ing)/ }));
    expect(src.checkEnglishItem).toHaveBeenLastCalledWith({ quizToken: 'token-token', itemId: 'G-P-020-n3', response: { label: 'adj' } });
    expect(await screen.findByText('How to tell them apart')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /runs Verb/ }));
    expect(screen.getByText('runs কাজ।')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Next/ }));

    await user.click(screen.getByRole('button', { name: 'He' }));
    await user.click(screen.getByRole('button', { name: 'runs' })); // one word is asked for: replaces the first tap
    await user.click(screen.getByRole('button', { name: /^Check(?!ing)/ }));
    expect(src.checkEnglishItem).toHaveBeenLastCalledWith(expect.objectContaining({ response: { picks: [1] } }));
    await user.click(await screen.findByRole('button', { name: /Next/ }));

    for (const name of ['Pronoun', 'Verb', 'Adverb']) await user.click(within(screen.getByRole('group', { name: /Part of speech of/ })).getByRole('button', { name })); // moves on by itself
    expect(screen.getByText('3 of 3 words done')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^Check(?!ing)/ }));
    expect(src.checkEnglishItem).toHaveBeenLastCalledWith(expect.objectContaining({ response: { labels: ['pr', 'v', 'adv'] } }));
    await user.click(await screen.findByRole('button', { name: /See the result/ }));
    expect(await screen.findByText('Adverb called Adjective, 1 time')).toBeInTheDocument();
    expect(screen.getByText('after 3 days: 100%')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Adjective or adverb/ })).toHaveAttribute('href', '/english/book/L1-04/L1-04-p05');
    await user.click(screen.getByRole('button', { name: /Choose another round/ }));
    expect(await screen.findByRole('button', { name: /Quick start/ })).toBeInTheDocument();
  }, 20000); // a whole round

  it('choices are sent; a guest cannot choose earlier mistakes', async () => {
    const guest = renderAt('/english/games/pos', posSource());
    expect(await screen.findByRole('button', { name: /Earlier mistakes/ })).toBeDisabled();
    await guest.user.click(screen.getByRole('button', { name: 'Adverb' }));
    await guest.user.click(screen.getByRole('button', { name: /3 · Exam/ }));
    await guest.user.click(screen.getByRole('button', { name: /Grammar traps/ }));
    await guest.user.click(screen.getByRole('checkbox', { name: /clock/ }));
    await guest.user.click(screen.getByRole('button', { name: /^Start/ }));
    await waitFor(() => expect(guest.src.startEnglishGame).toHaveBeenCalledWith('pos', { parts: ['adv'], level: 3, mode: 'trap', timed: true, exclude: [] }));
  });

  it('a student sees what is weak and can play only that', async () => {
    const { user, src } = renderAt('/english/games/pos', posSource({}, { signedIn: true }));
    expect(await screen.findByText('What you know so far')).toBeInTheDocument();
    expect(screen.getByText('30%')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Weak parts only/ }));
    await user.click(screen.getByRole('button', { name: /^Start/ }));
    await waitFor(() => expect(src.startEnglishGame).toHaveBeenCalledWith('pos', { focus: 'weak' }));
  });
});
