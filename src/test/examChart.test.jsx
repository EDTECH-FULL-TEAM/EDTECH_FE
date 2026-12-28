import { act, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MathMarkdown } from '../components/topic-hub/MathRender';
import ExamChart, { axisStep, chartText } from '../components/topic-hub/ExamChart';
import { plainMarkdown } from '../components/topic-hub/Localized';
import { DataSourceProvider } from '../app/DataSourceContext';
import { AuthProvider } from '../app/AuthContext';
import SubjectPage from '../pages/learn/SubjectPage';
import { clearResourceCache } from '../hooks/useResource';
import { languageStore } from '../hooks/useLanguagePreference';
import { createFixtureDataSource } from '../lib/dataSource';

const t = (en, bn) => ({ en, bn });
const bar = { type: 'bar', unit: 'students', labels: ['Mon', 'Tue'], series: [{ name: 'Boys', values: [20, 35] }, { name: 'Girls', values: [25, 30] }] };
const pie = { type: 'pie', unit: '°', labels: ['Rice', 'Wheat'], values: [240, 120] };
const histogram = { type: 'histogram', x: 'Marks', y: 'Students', edges: [0, 10, 20, 30], values: [4, 9, 6] };

describe('charts inside a question', () => {
  it('prints every value, and says the chart in words for a screen reader', () => {
    for (const c of [bar, pie, histogram, { ...histogram, type: 'polygon' }]) {
      const { container, unmount } = render(<ExamChart source={JSON.stringify(c)} />);
      expect(screen.getByRole('img')).toHaveAccessibleName(chartText(c));
      const values = c.values ?? c.series.flatMap((s) => s.values);
      for (const v of values) expect(container.textContent).toContain(String(v));
      unmount();
    }
    expect(chartText(bar)).toBe('Mon: Boys 20 students, Girls 25 students; Tue: Boys 35 students, Girls 30 students');
    expect(chartText(histogram)).toBe('0–10: 4; 10–20: 9; 20–30: 6');
  });

  it('two series have a legend; broken numbers draw nothing instead of a wrong chart', () => {
    const { container, rerender } = render(<ExamChart source={JSON.stringify(bar)} />);
    expect(container.textContent).toContain('Boys');
    rerender(<ExamChart source="{" />);
    expect(container).toBeEmptyDOMElement();
    rerender(<ExamChart source='{"type":"scatter"}' />);
    expect(container).toBeEmptyDOMElement();
  });

  it('axis steps are round', () => {
    expect([7, 40, 90, 450].map(axisStep)).toEqual([2, 10, 20, 100]);
  });

  it('a chart block in a question is drawn; other code blocks stay code', () => {
    const { container, rerender } = render(<MathMarkdown source={`Study the chart.\n\n\`\`\`chart\n${JSON.stringify(pie)}\n\`\`\`\n\nHow much is wheat?`} />);
    expect(screen.getByRole('img')).toHaveAccessibleName('Rice: 240°; Wheat: 120°');
    expect(container.textContent).not.toContain('{');
    rerender(<MathMarkdown source={'```\nx = 1\n```'} />);
    expect(container.querySelector('pre')).toHaveTextContent('x = 1');
    expect(plainMarkdown(`Study.\n\n\`\`\`chart\n${JSON.stringify(pie)}\n\`\`\``)).not.toContain('{');
  });
});

describe('a Math chapter only one exam asks', () => {
  const chapter = (topic, en, extra = {}) => ({ topic, title: t(en, en), hasLesson: true, levels: ['beginner', 'intermediate', 'advanced'].map((level) => ({ level, count: 10 })), questionCount: 30, ...extra });
  const show = async (targetExam) => {
    const source = {
      ...createFixtureDataSource({ latencyMs: 0 }),
      getMe: vi.fn(async () => ({ user: { id: 'u', name: 'S', email: 's@example.com', targetExam } })),
      getLearnSubject: vi.fn(async () => ({ subject: 'quant', chapters: [chapter('percentage', 'Percentage'), chapter('geometry', 'Geometry', { onlyForExams: ['ASRB_T3_T4_IT'] })] })),
    };
    render(
      <DataSourceProvider source={source}>
        <AuthProvider>
          <MemoryRouter initialEntries={['/learn/math']}>
            <Routes><Route path="/learn/:subject" element={<SubjectPage />} /></Routes>
          </MemoryRouter>
        </AuthProvider>
      </DataSourceProvider>,
    );
    await screen.findAllByText('Percentage');
  };
  beforeEach(() => {
    clearResourceCache();
    localStorage.clear();
    act(() => languageStore.set('en'));
  });

  it('is listed for a student of that exam', async () => {
    await show({ code: 'ASRB_T3_T4_IT', date: null });
    expect((await screen.findAllByText('Geometry')).length).toBeGreaterThan(0);
  });

  it('is left out for everyone else', async () => {
    await show({ code: 'SSC_CGL', date: null });
    await act(async () => {});
    expect(screen.queryByText('Geometry')).toBeNull();
  });
});
