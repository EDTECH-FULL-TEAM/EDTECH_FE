import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DataSourceProvider } from '../app/DataSourceContext';
import SubjectMockPanel from '../components/mock/SubjectMockPanel';
import { languageStore } from '../hooks/useLanguagePreference';
import { updateLessonProgress } from '../lib/learnProgress';

const topic = (code, en, questionCount = 50) => ({ code, name: { en, bn: en }, questionCount });
const topics = [topic('percentage', 'Percentage'), topic('average', 'Average'), topic('ages', 'Ages'), topic('empty', 'Empty', 0)];

function setup() {
  const createMock = vi.fn(() => Promise.reject(Object.assign(new Error('stop here'), { code: 'X' })));
  render(
    <DataSourceProvider source={{ kind: 'fixture', createMock }}>
      <MemoryRouter>
        <SubjectMockPanel category="WBSETCL" subject="quant" subjectName={{ en: 'Arithmetic', bn: 'Arithmetic' }} topics={topics} />
      </MemoryRouter>
    </DataSourceProvider>,
  );
  return { user: userEvent.setup(), createMock };
}

beforeEach(() => {
  localStorage.clear();
  act(() => languageStore.set('en'));
});

describe('subject mock panel', () => {
  it('whole subject: sends no chapters', async () => {
    const { user, createMock } = setup();
    await user.click(screen.getByRole('button', { name: /Whole subject/ }));
    await user.click(await screen.findByRole('button', { name: /Start test/ }));
    await waitFor(() => expect(createMock).toHaveBeenCalled());
    expect(createMock.mock.calls[0][0]).toMatchObject({ category: 'WBSETCL', subject: 'quant', topicIds: [] });
  });

  it('chosen chapters: sends exactly those; a chapter without questions is not offered', async () => {
    const { user, createMock } = setup();
    await user.click(screen.getByRole('button', { name: /Choose chapters/ }));
    expect(screen.getAllByRole('checkbox')).toHaveLength(3);
    expect(screen.getByRole('button', { name: /Tick a chapter first/ })).toBeDisabled();
    await user.click(screen.getByRole('checkbox', { name: /Percentage/ }));
    await user.click(screen.getByRole('checkbox', { name: /Ages/ }));
    await user.click(screen.getByRole('button', { name: /Mock test on 2 chapters/ }));
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getAllByText('2 chapters')[0]).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: /Start test/ }));
    await waitFor(() => expect(createMock).toHaveBeenCalled());
    expect(createMock.mock.calls[0][0].topicIds).toEqual(['percentage', 'ages']);
  });

  it('ticks the chapters already studied in one press', async () => {
    updateLessonProgress('quant', 'average', { completed: true });
    const { user } = setup();
    await user.click(screen.getByRole('button', { name: /Choose chapters/ }));
    await user.click(screen.getByRole('button', { name: /Chapters I have studied \(1\)/ }));
    expect(screen.getByRole('checkbox', { name: /Average/ })).toBeChecked();
    expect(screen.getByRole('checkbox', { name: /Percentage/ })).not.toBeChecked();
  });
});
