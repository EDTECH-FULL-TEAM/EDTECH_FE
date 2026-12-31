import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import SubjectGuide, { GuideFigure } from '../components/learn/SubjectGuide';
import { GUIDE_TIPS } from '../lib/guideCopy';

const realFetch = window.fetch;
const realAudio = window.Audio;
afterEach(() => {
  window.fetch = realFetch;
  window.Audio = realAudio;
  vi.useRealTimers();
});

const title = { en: 'Math', bn: 'গণিত' };

describe('study buddy on the Learn page', () => {
  it('renders a distinct 3D study object for each subject', () => {
    const { container } = render(
      <>
        <GuideFigure subject="quant" />
        <GuideFigure subject="english" />
        <GuideFigure subject="reasoning" />
        <GuideFigure subject="gs" />
      </>,
    );

    expect([...container.querySelectorAll('svg[data-model]')].map((figure) => figure.dataset.model)).toEqual([
      'calculator',
      'book',
      'puzzle-cube',
      'globe',
    ]);
  });

  it('greets, types out a tip for its subject, and moves to the next tip', async () => {
    vi.useFakeTimers();
    render(<SubjectGuide subject="quant" subjectTitle={title} />);
    expect(screen.getByRole('region', { name: 'Math study buddy' })).toBeInTheDocument();
    expect(screen.getByText(/I'm your Math study buddy/)).toBeInTheDocument();
    // The whole tip is there for screen readers at once; the visible copy types out.
    expect(screen.getByText(GUIDE_TIPS.quant[0].en)).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(5000));
    fireEvent.click(screen.getByRole('button', { name: /Another tip/ }));
    expect(screen.getByText(GUIDE_TIPS.quant[1].en)).toBeInTheDocument();
  });

  it('reads the tip aloud when its voice is ready, and says so when it is not yet', async () => {
    const played = [];
    window.Audio = function FakeAudio() {
      this.play = vi.fn(async () => {
        played.push(this.src);
        this.onplaying?.();
      });
      this.pause = vi.fn();
    };
    let ready = false;
    window.fetch = vi.fn(async () => ({ status: ready ? 200 : 202 }));
    render(<SubjectGuide subject="english" subjectTitle={{ en: 'English', bn: 'ইংরেজি' }} />);

    await act(async () => fireEvent.click(screen.getByRole('button', { name: /Listen/ })));
    expect(screen.getByText(/My voice is getting ready/)).toBeInTheDocument();
    expect(played).toHaveLength(0);

    ready = true;
    await act(async () => fireEvent.click(screen.getByRole('button', { name: /Listen/ })));
    expect(played[0]).toContain(encodeURIComponent(GUIDE_TIPS.english[0].bn));
    expect(screen.getByRole('button', { name: /Listen/ })).toHaveAttribute('aria-pressed', 'true');
  });
});
