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
const none = (id, marks = 0, need = 10, x = {}) => ({ id, marks, ready: false, have: 0, need, percent: null, note: null, evidence: { right: 0, total: 0, answers: [] }, ...x });
const EXAMS = [{ id: 'police', title: t('Police SI Main', 'পুলিশ SI Main'), mine: true }, { id: 'clerkship', title: t('Clerkship Part II', 'Clerkship Part II'), mine: false }];
const DATA = {
  exam: { id: 'police', title: EXAMS[0].title },
  exams: EXAMS,
  overall: null,
  marks: { tested: 10, total: 50 },
  next: 'translation',
  skills: [
    none('translation', 20, 10, { have: 12, note: 'passage' }),
    none('report', 10, 2, { have: 1, evidence: { works: [{ task: 'W6-01', title: t('Bus accident', 'বাস দুর্ঘটনা'), not: null, score: 72 }, { task: 'W6-02', title: t('Tree planting', 'গাছ লাগানো'), not: 'seen_model', score: 90 }] } }),
    none('sentence', 10, 15),
    { ...none('grammar', 10, 20), ready: true, have: 20, percent: 65, evidence: { right: 13, total: 20, answers: [{ ok: false, given: 'go → going', right: 'go → goes', prompt: { bn: 'ভুল অংশটি বেছে নাও।' } }] } },
    none('reading', 0, 3, { have: 1, evidence: { works: [{ task: 'R-01', title: t('The New Tea Stall', 'নতুন চায়ের দোকান'), not: null, score: 83 }, { task: 'R-02', title: t('The Pond', 'পুকুর'), not: 'late', score: 50 }] } }),
  ],
  diagnosis: { waiting: 2, topics: [{ cause: 'apply', concept: { id: 'sva.basic', title: t('Subject and verb', 'কর্তা ও ক্রিয়া') }, lesson: { partId: 'L1-10-p01' }, wrong: 4, evidence: { chosen: { right: 4, total: 4 }, written: { right: 0, total: 4 }, inText: 0, examples: [{ given: 'He go', right: 'He goes' }] } }] },
};

function renderAt(path, { signedIn = true } = {}) {
  const src = {
    ...createFixtureDataSource({ latencyMs: 0 }),
    getMe: async () => ({ user: signedIn ? { id: 'u1', name: 'Riya', email: 'riya@example.com' } : null }),
    getEnglishReadiness: vi.fn(async (exam) => ({ ...DATA, exam: EXAMS.find((e) => e.id === (exam || 'police')) })),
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

describe('English readiness', () => {
  it('shows no overall number until every part is tested, and what to do first', async () => {
    renderAt('/english/readiness');
    expect(await screen.findByText(/Parts worth 10 of 50 marks/)).toBeInTheDocument();
    expect(screen.getByText(/not exam marks/)).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /Translate one whole passage/ })[0]).toHaveAttribute('href', '/english/write/path');
    const report = screen.getByTestId('skill-report');
    expect(within(report).getByText('1 more needed')).toBeInTheDocument();
    const reading = screen.getByTestId('skill-reading');
    expect(within(reading).getByText('2 more needed')).toBeInTheDocument();
    expect(within(reading).getByText('The New Tea Stall').closest('a')).toHaveAttribute('href', '/english/reading/R-01');
    expect(within(reading).getByRole('link', { name: /Read a timed passage/ })).toHaveAttribute('href', '/english/reading');
  });

  it('opens the evidence behind a number, and says why a report was not counted', async () => {
    const { user } = renderAt('/english/readiness');
    const grammar = await screen.findByTestId('skill-grammar');
    expect(within(grammar).getByText('65%')).toBeInTheDocument();
    await user.click(within(grammar).getByText('See the evidence'));
    expect(within(grammar).getByText('13 of 20 right')).toBeInTheDocument();
    expect(within(grammar).getByText('go → goes')).toBeInTheDocument();
    expect(within(screen.getByTestId('skill-report')).getByText(/after seeing the model/)).toBeInTheDocument();
  });

  it('says why a topic keeps going wrong and where to go; the exam can be changed', async () => {
    const { user, src } = renderAt('/english/readiness');
    const topic = await screen.findByTestId('topic-sva.basic');
    expect(within(topic).getByText('Known, but hard to write')).toBeInTheDocument();
    expect(within(topic).getByText('With options: 4 of 4 right')).toBeInTheDocument();
    expect(within(topic).getByText('He goes')).toBeInTheDocument();
    expect(within(topic).getByRole('link')).toHaveAttribute('href', '/english/games/translate');
    await user.click(screen.getByRole('button', { name: /Clerkship Part II/ }));
    expect(src.getEnglishReadiness).toHaveBeenLastCalledWith('clerkship');
  });

  it('asks a guest to sign in', async () => {
    const { src } = renderAt('/english/readiness', { signedIn: false });
    expect(await screen.findByText(/It needs your saved answers/)).toBeInTheDocument();
    expect(src.getEnglishReadiness).not.toHaveBeenCalled();
  });
});
