import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import SectionLesson, { LessonButton, lessonSlides, slideMs } from '../components/learn/SectionLesson';

const section = {
  id: 'microbes',
  heading: 'অণুজীব',
  standard: '**ব্যাকটেরিয়া** এককোষী জীব। **ছত্রাক** মৃত বস্তু থেকে খাদ্য নেয়। প্রোটোজোয়া জলে থাকে।\n\n| ক | খ |',
  figures: [{ src: 'https://upload.wikimedia.org/x.png', alt: 'ছবি' }],
};

const realAudio = window.Audio;
const realFetch = window.fetch;
afterEach(() => {
  window.fetch = realFetch;
  vi.useRealTimers();
  delete window.speechSynthesis;
  delete window.SpeechSynthesisUtterance;
  window.Audio = realAudio;
});

/** A stand-in audio element: records each src and lets the test end playback. */
function fakeAudio({ fail = false } = {}) {
  const made = [];
  window.Audio = function FakeAudio() {
    this.src = '';
    this.play = vi.fn(() => (fail ? Promise.reject(new Error('blocked')) : Promise.resolve()));
    this.pause = vi.fn();
    made.push(this);
  };
  return made;
}

/** A stand-in server: lines in `ready` have their voice made (200), others are still being made (202). */
function fakeFetch(ready) {
  const asked = [];
  window.fetch = vi.fn(async (url) => {
    const text = decodeURIComponent(/text=([^&]+)/.exec(url)[1]);
    asked.push(text);
    return { status: ready.has(text) ? 200 : 202 };
  });
  return asked;
}
const url = (text) => `/api/v1/books/voice?text=${encodeURIComponent(text)}&v=n1`;

describe('section video lesson', () => {
  it('makes one slide per sentence of the section, heading first, tables skipped', () => {
    const slides = lessonSlides(section);
    expect(slides.map((s) => s.text)).toEqual(['অণুজীব', 'ব্যাকটেরিয়া এককোষী জীব।', 'ছত্রাক মৃত বস্তু থেকে খাদ্য নেয়।', 'প্রোটোজোয়া জলে থাকে।']);
    expect(slideMs(slides[0])).toBe(2600);
    expect(slideMs(slides[1])).toBeGreaterThanOrEqual(3500);
  });

  it('offers the lesson only when there is enough text', () => {
    const { container } = render(<LessonButton section={{ heading: 'x', standard: 'এক বাক্য।' }} onOpen={() => {}} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('plays as moving text when the browser can play no audio, with key terms bold and working controls', () => {
    vi.useFakeTimers();
    window.Audio = undefined;
    const onClose = vi.fn();
    render(<SectionLesson book="science" section={section} onClose={onClose} />);
    expect(screen.getByRole('dialog', { name: /Video lesson: অণুজীব/ })).toBeInTheDocument();
    expect(screen.getByText(/no Bengali voice/)).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'ছবি' })).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(2700));
    expect(screen.getByText('ব্যাকটেরিয়া').tagName).toBe('STRONG');
    fireEvent.click(screen.getByRole('button', { name: 'Pause' }));
    act(() => vi.advanceTimersByTime(20000));
    expect(screen.getByText('ব্যাকটেরিয়া')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByText('ছত্রাক')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(onClose).toHaveBeenCalled();
  });

  it('reads each slide with the Bengali voice and moves on when it ends', () => {
    vi.useFakeTimers();
    const spoken = [];
    window.SpeechSynthesisUtterance = function U(text) {
      this.text = text;
    };
    window.speechSynthesis = {
      getVoices: () => [{ lang: 'en-US' }, { lang: 'bn-IN', name: 'Bangla' }],
      speak: (u) => spoken.push(u),
      cancel: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
    };
    render(<SectionLesson book="science" section={section} onClose={() => {}} />);
    expect(screen.queryByText(/no Bengali voice/)).not.toBeInTheDocument();
    const first = spoken.at(-1);
    expect(first.text).toBe('অণুজীব');
    expect(first.lang).toBe('bn-IN');
    act(() => {
      first.onend();
      vi.advanceTimersByTime(500);
    });
    expect(spoken.at(-1).text).toBe('ব্যাকটেরিয়া এককোষী জীব।');
    expect(screen.getByRole('button', { name: 'Voice' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('uses the server voice in any other browser: one clip per slide, the next one loaded ahead', async () => {
    vi.useFakeTimers();
    const made = fakeAudio();
    const all = lessonSlides(section).map((sl) => sl.text);
    const asked = fakeFetch(new Set(all));
    render(<SectionLesson book="science" section={section} onClose={() => {}} />);
    await act(async () => {});
    // Every line is asked about once as soon as the lesson opens, in order, without waiting for it to be made.
    expect(asked).toEqual(all);
    expect(window.fetch.mock.calls[0][0]).toBe(`${url('অণুজীব')}&wait=0`);
    const [player, ahead] = made;
    expect(player.src).toBe(url('অণুজীব'));
    expect(player.play).toHaveBeenCalled();
    expect(ahead.src).toBe(url('ব্যাকটেরিয়া এককোষী জীব।'));
    await act(async () => {
      player.onended();
      vi.advanceTimersByTime(400);
    });
    expect(player.src).toBe(url('ব্যাকটেরিয়া এককোষী জীব।'));
    expect(screen.getByText('ব্যাকটেরিয়া').tagName).toBe('STRONG');
    expect(made).toHaveLength(2); // the same two elements are reused
    expect(screen.queryByText(/being made/)).toBeNull();
  });

  it('never waits for a voice still being made: that line is shown at reading pace', async () => {
    vi.useFakeTimers();
    const made = fakeAudio();
    fakeFetch(new Set(['ব্যাকটেরিয়া এককোষী জীব।']));
    render(<SectionLesson book="science" section={section} onClose={() => {}} />);
    await act(async () => {});
    expect(made[0]?.src || '').toBe('');
    expect(screen.getByText(/being made/)).toBeInTheDocument();
    await act(async () => {
      vi.advanceTimersByTime(2700);
    });
    // The next line's voice is ready, so it plays.
    expect(made[0].src).toBe(url('ব্যাকটেরিয়া এককোষী জীব।'));
    expect(made[0].play).toHaveBeenCalled();
    expect(screen.queryByText(/being made/)).toBeNull();
  });

  it('falls back to a reading pause when the clip cannot play', async () => {
    vi.useFakeTimers();
    fakeAudio({ fail: true });
    fakeFetch(new Set(lessonSlides(section).map((sl) => sl.text)));
    render(<SectionLesson book="science" section={section} onClose={() => {}} />);
    await act(async () => {});
    act(() => vi.advanceTimersByTime(2700));
    expect(screen.getByText('ব্যাকটেরিয়া')).toBeInTheDocument();
  });
});
