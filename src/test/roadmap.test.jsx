import './preloadPages';
import { act, cleanup, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '../App';
import { DataSourceProvider } from '../app/DataSourceContext';
import { createFixtureDataSource } from '../lib/dataSource';
import { clearResourceCache } from '../hooks/useResource';
import { languageStore } from '../hooks/useLanguagePreference';
import { EXAM_HOME } from '../lib/examHomeCopy';
import { ROADMAP_OF_CATEGORY } from '../lib/roadmapCopy';

const t = (en, bn) => ({ en, bn });
const chapter = (key, name, extra = {}) => ({ key, subject: key.split('.')[0], topic: key.split('.')[1], name: t(name, name), subjectName: t('Subject', 'বিষয়'), hasLesson: false, questionCount: 40, stage: 'not_started', ready: false, answers: 0, accuracy: null, ...extra });
const percentage = chapter('quant.percentage', 'Percentage', { hasLesson: true });
const ratio = chapter('quant.ratio_proportion', 'Ratio', { hasLesson: true, ready: true, stage: 'strong' });
const word = chapter('computer.ms_word', 'MS Word');
const mkRoadmap = (over = {}, paper = {}) => ({
  exam: { code: 'WBSETCL_OE', name: t('Office Executive', 'অফিস এক্সিকিউটিভ'), category: 'WBSETCL', categoryName: t('WBSETCL', 'WBSETCL') },
  signedIn: true,
  phases: [
    { id: 'base', name: t('Build the base', 'ভিত'), note: t('n', 'n'), ready: 1, chapters: [ratio, percentage] },
    { id: 'first', name: t('MS Office first', 'MS Office'), note: t('n', 'n'), ready: 0, chapters: [word] },
  ],
  daily: null,
  next: { main: percentage, daily: null },
  weak: [chapter('computer.ms_word', 'MS Word', { accuracy: 25 })],
  revisionDue: 3,
  papers: [{
    set: 'WBSETCL_OE', name: t('WBSETCL papers', 'WBSETCL'), minutes: 90, questionCount: 85, count: 25,
    levels: [{ code: 'easy', name: t('Easy', 'সহজ'), count: 5, taken: 1 }],
    before: { ready: 1, needed: 18, phases: ['base'] },
    advice: { level: 'standard', reason: 'easy_done', when: 'in_days', inDays: 5, again: false, paper: { code: 'WBS-MP-6', title: t('Paper 6', '৬'), levelName: t('Exam level', 'মান') } },
    readiness: {
      papers: 1, average: { score: 42.44, maxScore: 85 },
      sections: [{ subject: 'bengali', name: t('Bengali', 'বাংলা'), average: 6, maxMarks: 10, minimum: 4, reached: 1 }, { subject: 'computer', name: t('MS Office', 'MS Office'), average: 2.71, maxMarks: 20, minimum: 8, reached: 0 }],
      weak: [{ ...word, key: 'computer.ms_word', correct: 1, total: 6, accuracy: 17 }],
    },
    recent: [], officialNote: t('At least 8 in MS Office.', 'MS Office-এ অন্তত ৮।'), sourceUrl: 'https://example.test/n.pdf', ...paper,
  }],
  rules: {}, ...over,
});

function renderAt(path, roadmap = mkRoadmap()) {
  const source = { ...createFixtureDataSource({ latencyMs: 0 }), getRoadmap: vi.fn(async () => roadmap), listModelPapers: vi.fn(async () => ({ levels: [], papers: [] })), listOfficialPapers: vi.fn(async () => ({ papers: [] })) };
  render(<DataSourceProvider source={source}><MemoryRouter initialEntries={[path]}><AppRoutes /></MemoryRouter></DataSourceProvider>);
  return source;
}
beforeEach(() => {
  localStorage.clear();
  clearResourceCache();
  act(() => languageStore.set('en'));
});

describe('the exam roadmap', () => {
  it('shows the next chapter first, with its lesson and practice', async () => {
    const source = renderAt('/roadmap/WBSETCL_OE');
    const next = (await screen.findByText('Study this now')).closest('section');
    expect(within(next).getByText('Percentage')).toBeInTheDocument();
    expect(within(next).getByRole('link', { name: /Read/ })).toHaveAttribute('href', '/learn/math/percentage');
    expect(within(next).getByRole('link', { name: /Practise/ })).toHaveAttribute('href', '/exams/wbsetcl/quant/percentage');
    expect(source.getRoadmap).toHaveBeenCalledWith('WBSETCL_OE');
    expect(screen.getByText('3 questions are due today')).toBeInTheDocument();
  });

  it('opens only the step the student is on; a chapter without a lesson goes to its practice page', async () => {
    renderAt('/roadmap/WBSETCL_OE');
    const base = (await screen.findByText('Build the base')).closest('details');
    const first = screen.getByText('MS Office first').closest('details');
    expect([base.open, first.open]).toEqual([true, false]);
    expect(within(base).getByText('You are here')).toBeInTheDocument();
    expect(within(base).getByText('1 of 2 chapters ready')).toBeInTheDocument();
    expect(first.querySelector('ol a')).toHaveAttribute('href', '/exams/wbsetcl/computer/ms-word');
  });

  it('says which paper next, and which minimum was missed', async () => {
    renderAt('/roadmap/WBSETCL_OE');
    expect(await screen.findByText('Best in 5 days')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Go to the model papers/ })).toHaveAttribute('href', '/model-papers?exam=WBSETCL_OE');
    expect(screen.getByText('8: reached in 0 of 1').parentElement.textContent).toMatch(/^✗/);
    expect(screen.getByText('4: reached in 1 of 1').parentElement.textContent).toMatch(/^✓/);
    expect(screen.getByText(/No cut-off is shown/)).toBeInTheDocument();
  });

  it('loads the progress again on every visit', async () => {
    renderAt('/roadmap/WBSETCL_OE');
    await screen.findByText('3 questions are due today');
    cleanup();
    renderAt('/roadmap/WBSETCL_OE', mkRoadmap({ revisionDue: 0 }));
    expect(await screen.findByText('Nothing is due today.')).toBeInTheDocument();
  });

  it('signed out: the road without progress, and a way to sign in', async () => {
    renderAt('/roadmap/WBSETCL_OE', mkRoadmap({ signedIn: false, weak: [], revisionDue: 0 }, { readiness: null }));
    expect(await screen.findByText(/Sign in to see your own progress/)).toBeInTheDocument();
    expect(screen.queryByText('You are here')).toBeNull();
    expect(screen.queryByText('Weak chapters')).toBeNull();
    expect(screen.getByText('Build the base')).toBeInTheDocument();
  });

  it('two tracks: Mains has its own next chapter and its own daily step', async () => {
    const it = chapter('it.it_programming', 'Programming');
    renderAt('/roadmap/ASRB_T3_T4_IT', mkRoadmap({ next: { main: percentage, daily: it }, daily: { id: 'mains', name: t('Mains IT', 'মেইনস'), note: t('n', 'n'), ready: 0, chapters: [it] } }));
    expect(within((await screen.findByText('And a little for Mains')).closest('section')).getByText('Programming')).toBeInTheDocument();
    expect(within(screen.getByText('Mains IT').closest('details')).getByText('Every day')).toBeInTheDocument();
  });

  it('is linked from the exam pages that have one, and from no other', async () => {
    renderAt('/exams/wbsetcl');
    expect(await screen.findByRole('link', { name: /What should I study first/ })).toHaveAttribute('href', '/roadmap/WBSETCL_OE');
    expect(Object.keys(ROADMAP_OF_CATEGORY).every((c) => EXAM_HOME[c])).toBe(true);
  });

  it('an exam without a roadmap goes back to the exams', async () => {
    const source = renderAt('/roadmap/WBCS');
    await screen.findAllByRole('link', { name: /WBSETCL/ });
    expect(source.getRoadmap).not.toHaveBeenCalled();
  });
});
