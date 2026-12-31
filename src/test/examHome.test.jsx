import './preloadPages';
import { act, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '../App';
import { DataSourceProvider } from '../app/DataSourceContext';
import { createFixtureDataSource } from '../lib/dataSource';
import { clearResourceCache } from '../hooks/useResource';
import { languageStore } from '../hooks/useLanguagePreference';

const t = (en, bn) => ({ en, bn });
const real = (id, exam, heldOn, sitting, extra = {}) => ({
  id, exam, title: `${exam} ${sitting}`, heldOn, sitting, questionCount: 85, totalMarks: 85, timeLimitMin: 90,
  marking: { positive: 1, negative: exam === 'WBSETCL_OE' ? 0 : 0.33 }, sections: [{ name: 'Reasoning Ability', count: 20 }, { name: 'General English', count: 65 }],
  source: { fileUrl: `https://example.test/${id}.pdf` }, reviewCount: 0, myAttempts: { count: 0, bestScore: null }, ...extra,
});
const PAPERS = [
  real('s1', 'WBSETCL_OE', '2023-08-13T00:00:00.000Z', 'Shift 1', { myAttempts: { count: 1, bestScore: 41 } }),
  real('s2', 'WBSETCL_OE', '2023-08-13T00:00:00.000Z', 'Shift 2'),
  real('d1', 'WBSEDCL_OE', '2021-09-08T00:00:00.000Z', 'Session 1', { reviewCount: 2 }),
];
const MODELS = {
  levels: [{ code: 'easy', name: t('Easy', 'সহজ') }, { code: 'hard', name: t('Hard', 'কঠিন') }],
  papers: [1, 2, 3].map((n) => ({ code: `WBS-MP-${n}`, number: n, level: n < 3 ? 'easy' : 'hard', questionCount: 85, minutes: 90, attempts: n === 1 ? 1 : 0 })),
};

function renderAt(path, overrides = {}) {
  const source = { ...createFixtureDataSource({ latencyMs: 0 }), listOfficialPapers: vi.fn(async () => ({ papers: PAPERS })), listModelPapers: vi.fn(async () => MODELS), ...overrides };
  render(
    <DataSourceProvider source={source}>
      <MemoryRouter initialEntries={[path]}><AppRoutes /></MemoryRouter>
    </DataSourceProvider>,
  );
  return source;
}

beforeEach(() => {
  localStorage.clear();
  clearResourceCache();
  act(() => languageStore.set('en'));
});

describe('an exam page', () => {
  it('WBSETCL: one tap to the model papers and to the real papers, before the subjects', async () => {
    const source = renderAt('/exams/wbsetcl');
    const models = await screen.findByRole('link', { name: /Model papers/ });
    expect(models).toHaveAttribute('href', '/model-papers?exam=WBSETCL_OE');
    expect(await within(models).findByText('3 papers')).toBeInTheDocument();
    expect(within(models).getByText('1 of 3 taken')).toBeInTheDocument();
    expect(source.listModelPapers).toHaveBeenCalledWith({ exam: 'WBSETCL_OE' });
    expect(source.listOfficialPapers).toHaveBeenCalledWith(['WBSETCL_OE', 'WBSEDCL_OE']);
    const past = screen.getAllByRole('link').find((a) => a.getAttribute('href')?.endsWith('#past-papers'));
    expect(await within(past).findByText('3 sessions')).toBeInTheDocument();
    const subject = await screen.findByRole('link', { name: /Reasoning/ });
    expect(models.compareDocumentPosition(subject) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('real papers: own exam first, the other company clearly apart, each session with its links', async () => {
    renderAt('/exams/wbsetcl');
    const region = await screen.findByRole('region', { name: /Previous years/ });
    await within(region).findByText('Your exam');
    expect(within(region).getAllByRole('heading', { level: 3 }).map((h) => h.textContent).filter((x) => x.endsWith('Office Executive'))).toEqual(['WBSETCL Office Executive', 'WBSEDCL Office Executive']);
    expect(within(region).getByText(/these are not WBSETCL papers/)).toBeInTheDocument();
    expect(within(region).getAllByRole('link', { name: /Take/ }).map((a) => a.getAttribute('href'))).toEqual(['/mocks/s1', '/mocks/s2', '/mocks/d1']);
    expect(within(region).getByText('Best 41/85')).toBeInTheDocument();
    expect(within(region).getByText(/^2 without marks/)).toBeInTheDocument();
    // Question by question only where the questions are in the past-question bank.
    const one = within(region).getAllByRole('link', { name: /^One by one/ });
    expect(one.map((a) => new URLSearchParams(a.getAttribute('href').split('?')[1]).get('shift'))).toEqual(['Shift 1', 'Shift 2']);
    expect(within(region).getAllByRole('link', { name: /Official PDF/ })).toHaveLength(3);
  });

  it('real papers that fail to load leave the rest of the page working', async () => {
    renderAt('/exams/wbsetcl', { listOfficialPapers: vi.fn(async () => { throw new Error('down'); }) });
    expect(await screen.findByRole('link', { name: /Model papers/ })).toBeInTheDocument();
    expect(await screen.findByRole('link', { name: /Reasoning/ })).toBeInTheDocument();
    expect(within(screen.getByRole('region', { name: /Previous years/ })).queryByRole('link', { name: /Take/ })).toBeNull();
  });

  it('exams without real papers here show no such section', async () => {
    const source = renderAt('/exams/asrb');
    await screen.findByRole('link', { name: /Mains model papers/ });
    expect(screen.queryByRole('region', { name: /Previous years/ })).toBeNull();
    expect(source.listOfficialPapers).not.toHaveBeenCalled();
  });
});
