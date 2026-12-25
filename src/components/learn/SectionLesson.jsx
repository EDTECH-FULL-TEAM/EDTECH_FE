import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Localized } from '../topic-hub/Localized';
import { BOOK } from '../../lib/bookCopy';
import { API_BASE } from '../../lib/api';
import { BOOK_LOOK, plain, sentencesOf } from './SectionVisual';

/**
 * "Video lesson" for one book section: a slideshow made only from the section's own text and pictures. Each slide
 * shows one sentence (bold key terms kept) over the section's picture, read aloud with the device's Bengali voice
 * when it has one; without one the slides move on by themselves after a reading pause. Nothing new is said.
 */

const MAX_LINES = 14;
const LT = BOOK.lesson;

/** The slides of a section: its heading, then one per sentence of the standard text. */
export function lessonSlides(section) {
  const lines = sentencesOf(section.standard || section.quick)
    .map((raw) => ({ raw, text: plain(raw) }))
    .filter((l) => l.text.length >= 6)
    .slice(0, MAX_LINES);
  return [{ kind: 'title', raw: section.heading, text: section.heading }, ...lines.map((l) => ({ kind: 'line', ...l }))];
}

/** How long a slide stays when there is no voice: a calm reading pace. */
export const slideMs = (slide) => (slide.kind === 'title' ? 2600 : Math.max(3500, slide.text.length * 75));

/** The server's voice for one line (MP3), the same in every browser. Browsers keep each clip for good, so change
 * VOICE_V whenever the server's voice changes. */
const VOICE_V = 'n1';
export const voiceUrl = (text) => `${API_BASE}/books/voice?text=${encodeURIComponent(text)}&v=${VOICE_V}`;
const canPlayAudio = () => typeof window !== 'undefined' && typeof window.Audio === 'function';

const synth = () => (typeof window !== 'undefined' && window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function' ? window.speechSynthesis : null);

/** The device's Bengali voice, once the browser has listed its voices; null when it has none. */
function useBengaliVoice() {
  const [voice, setVoice] = useState(null);
  useEffect(() => {
    const s = synth();
    if (!s) return undefined;
    const pick = () => setVoice((s.getVoices?.() || []).find((v) => /^bn\b|^bn[-_]/i.test(v.lang || '')) || null);
    pick();
    s.addEventListener?.('voiceschanged', pick);
    return () => s.removeEventListener?.('voiceschanged', pick);
  }, []);
  return voice;
}

/** **bold** stays bold on the slide. */
function Rich({ raw }) {
  const parts = String(raw).replace(/`([^`]+)`/g, '$1').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/^\s*[-*•]\s+/, '').split(/\*\*(.+?)\*\*/g);
  return parts.map((p, i) =>
    i % 2 ? (
      <strong key={i} className="rounded bg-yellow-200/90 px-1 text-slate-900">
        {p.replace(/\*/g, '')}
      </strong>
    ) : (
      p.replace(/\*/g, '')
    ),
  );
}

export function LessonButton({ section, onOpen }) {
  const slides = useMemo(() => lessonSlides(section), [section]);
  if (slides.length < 3) return null;
  const minutes = Math.max(1, Math.round(slides.reduce((n, s) => n + slideMs(s), 0) / 60000));
  return (
    <button
      type="button"
      onClick={onOpen}
      className="group inline-flex min-h-10 items-center gap-2 rounded-full bg-linear-to-r from-rose-500 to-orange-500 py-1 pl-1 pr-3.5 text-sm font-bold text-white shadow-sm transition hover:shadow-md motion-reduce:transition-none"
    >
      <span aria-hidden="true" className="grid size-8 place-items-center rounded-full bg-white/25 text-xs transition group-hover:scale-110 motion-reduce:transition-none">▶</span>
      <Localized value={LT.play} />
      <Localized value={LT.length(minutes)} className="text-xs font-semibold text-white/85" />
    </button>
  );
}

export default function SectionLesson({ book, section, onClose }) {
  const look = BOOK_LOOK[book] || BOOK_LOOK.static_gk;
  const slides = useMemo(() => lessonSlides(section), [section]);
  const pictures = useMemo(
    () => [...(section.figures || []), ...(section.models || [])].filter((p) => p.src).map((p) => ({ src: p.src, alt: p.alt })),
    [section.figures, section.models],
  );
  const voice = useBengaliVoice();
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [sound, setSound] = useState(true);
  const closeBtn = useRef(null);
  const token = useRef(0);
  const audio = useRef(null); // one element for every slide: iPhones only let a gesture-started element keep playing
  const nextClip = useRef(null);
  const ready = useRef(new Set()); // lines whose voice the server has already made
  const [unvoiced, setUnvoiced] = useState(false); // this line's voice is still being made: shown as text for now
  const last = slides.length - 1;
  // A natural device voice when the browser has a Bengali one; otherwise the server's voice; otherwise silent text.
  const engine = !sound ? 'none' : voice && synth() ? 'device' : canPlayAudio() && typeof window.fetch === 'function' ? 'server' : 'none';
  const speaking = engine === 'device';

  // Is this line's voice made? Asks the server without waiting; a line not made yet starts being made there.
  const asking = useRef(new Map()); // one question per line at a time
  const isReady = useCallback((text) => {
    if (ready.current.has(text)) return Promise.resolve(true);
    if (!asking.current.has(text)) {
      asking.current.set(
        text,
        window
          .fetch(`${voiceUrl(text)}&wait=0`)
          .then((res) => {
            if (res.status === 200) ready.current.add(text);
            return res.status === 200;
          })
          .catch(() => false)
          .finally(() => asking.current.delete(text)),
      );
    }
    return asking.current.get(text);
  }, []);

  // As soon as the lesson opens, ask about every line in order, so the server starts on the missing ones at once.
  const checked = useRef(false);
  useEffect(() => {
    if (engine !== 'server' || checked.current) return undefined;
    checked.current = true;
    (async () => {
      for (const sl of slides) await isReady(sl.text);
    })();
    return undefined;
  }, [engine, slides, isReady]);

  const go = useCallback((n) => setI(Math.max(0, Math.min(last, n))), [last]);

  // Each slide: speak it (or wait a reading pause), then move on. A new slide, pause or close cancels the old one.
  useEffect(() => {
    if (!playing) return undefined;
    const mine = ++token.current;
    const advance = () => {
      if (token.current !== mine) return;
      if (i >= last) setPlaying(false);
      else setI(i + 1);
    };
    const s = synth();
    let timer;
    if (speaking) {
      s.cancel();
      const u = new window.SpeechSynthesisUtterance(slides[i].text);
      u.voice = voice;
      u.lang = voice.lang;
      u.rate = 0.95;
      u.onend = () => {
        timer = setTimeout(advance, 450);
      };
      u.onerror = () => {
        timer = setTimeout(advance, slideMs(slides[i]));
      };
      s.speak(u);
    } else if (engine === 'server') {
      // A line whose voice is ready is played; one still being made is shown at reading pace, never waited for.
      const a = audio.current || (audio.current = new window.Audio());
      const fallback = () => {
        if (token.current === mine) timer = setTimeout(advance, slideMs(slides[i]));
      };
      a.onended = () => {
        timer = setTimeout(advance, 350);
      };
      a.onerror = fallback;
      isReady(slides[i].text).then((ok) => {
        if (token.current !== mine) return;
        setUnvoiced(!ok);
        if (!ok) {
          fallback();
          return;
        }
        a.src = voiceUrl(slides[i].text);
        Promise.resolve()
          .then(() => a.play())
          .catch(fallback);
        // Load the next line while this one plays, so slides follow without a gap.
        const nextText = slides[i + 1]?.text;
        if (nextText) {
          isReady(nextText).then((nextOk) => {
            if (!nextOk || token.current !== mine) return;
            const n = nextClip.current || (nextClip.current = new window.Audio());
            n.preload = 'auto';
            n.src = voiceUrl(nextText);
          });
        }
      });
    } else {
      timer = setTimeout(advance, slideMs(slides[i]));
    }
    return () => {
      token.current += 1;
      clearTimeout(timer);
      if (speaking) s?.cancel();
      const a = audio.current;
      if (a) {
        a.onended = null;
        a.onerror = null;
        a.pause();
      }
    };
  }, [i, playing, speaking, engine, slides, last, voice, isReady]);

  // Stop the voice when the player closes; keep the page behind still.
  useEffect(() => {
    closeBtn.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
      synth()?.cancel();
      audio.current?.pause();
    };
  }, []);

  const toggle = () => {
    if (!playing && i >= last) setI(0);
    setPlaying((p) => !p);
  };
  const onKey = (e) => {
    if (e.key === 'Escape') onClose();
    else if (e.key === 'ArrowRight') go(i + 1);
    else if (e.key === 'ArrowLeft') go(i - 1);
    else if (e.key === ' ' && e.target === e.currentTarget) {
      e.preventDefault();
      toggle();
    }
  };

  const slide = slides[i];
  const pic = pictures.length ? pictures[(i === 0 ? 0 : i - 1) % pictures.length] : null;
  const finished = !playing && i >= last;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={LT.label(section.heading).en}
      tabIndex={-1}
      onKeyDown={onKey}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-0 backdrop-blur-sm sm:p-6"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="flex h-full w-full max-w-3xl flex-col overflow-hidden bg-slate-900 shadow-2xl sm:h-auto sm:rounded-3xl">
        {/* progress segments, like stories */}
        <div className="flex gap-1 px-3 pt-3" aria-hidden="true">
          {slides.map((_, k) => (
            <span key={k} className="h-1 flex-1 overflow-hidden rounded-full bg-white/20">
              <span className={`block h-full rounded-full bg-white transition-[width] duration-300 motion-reduce:transition-none ${k <= i ? 'w-full' : 'w-0'}`} />
            </span>
          ))}
        </div>
        <div className="flex items-center gap-2 px-3 py-2 text-white">
          <span aria-hidden="true" className={`grid size-8 shrink-0 place-items-center rounded-lg bg-linear-to-br ${look.from} ${look.to} text-base`}>{look.icon}</span>
          <p className="min-w-0 flex-1 truncate text-sm font-bold" lang="bn">{section.heading}</p>
          <Localized value={LT.slide(i + 1, slides.length)} className="shrink-0 text-xs tabular-nums text-white/70" />
          <button ref={closeBtn} type="button" onClick={onClose} aria-label={LT.close.en} className="grid size-9 place-items-center rounded-full text-lg hover:bg-white/10">
            ✕
          </button>
        </div>

        {/* the stage */}
        <div className="relative flex min-h-0 flex-1 flex-col sm:aspect-video sm:flex-none">
          {pic ? (
            <div className="relative min-h-0 flex-1 overflow-hidden bg-white">
              <img key={`${pic.src}-${i}`} src={pic.src} alt={pic.alt || ''} lang="bn" className="lesson-zoom absolute inset-0 h-full w-full object-contain p-2" />
            </div>
          ) : (
            <div className={`relative min-h-0 flex-1 overflow-hidden bg-linear-to-br ${look.from} ${look.to}`}>
              <span aria-hidden="true" className="lesson-zoom absolute -right-6 -top-8 text-[10rem] leading-none opacity-20 select-none">{look.icon}</span>
              <span aria-hidden="true" className="absolute bottom-4 left-5 text-6xl opacity-30 select-none">{look.icon}</span>
            </div>
          )}
          <div className={pic ? 'bg-slate-900 px-4 py-4 sm:px-6' : 'absolute inset-0 flex items-center justify-center p-6 sm:p-10'}>
            <p
              key={i}
              lang="bn"
              aria-live="polite"
              className={`lesson-fade text-center leading-relaxed text-white ${slide.kind === 'title' ? 'text-2xl font-extrabold sm:text-3xl' : pic ? 'text-base font-semibold sm:text-lg' : 'text-xl font-bold drop-shadow sm:text-2xl'}`}
            >
              <Rich raw={slide.raw} />
            </p>
          </div>
          {finished && (
            <div className="absolute inset-0 grid place-items-center bg-slate-950/70">
              <div className="text-center text-white">
                <Localized value={LT.done} as="p" className="text-lg font-bold" />
                <button type="button" onClick={toggle} className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 font-bold text-slate-900">
                  ↻ <Localized value={LT.replay} />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* controls */}
        <div className="flex items-center justify-center gap-2 px-3 py-3 text-white">
          <button type="button" onClick={() => go(i - 1)} disabled={i === 0} aria-label={LT.prev.en} className="grid size-11 place-items-center rounded-full bg-white/10 text-lg hover:bg-white/20 disabled:opacity-40">
            ⏮
          </button>
          <button type="button" onClick={toggle} aria-label={(playing ? LT.pause : LT.resume).en} className="grid size-14 place-items-center rounded-full bg-white text-2xl text-slate-900 shadow-lg hover:scale-105 motion-reduce:hover:scale-100">
            {playing ? '⏸' : '▶'}
          </button>
          <button type="button" onClick={() => go(i + 1)} disabled={i === last} aria-label={LT.next.en} className="grid size-11 place-items-center rounded-full bg-white/10 text-lg hover:bg-white/20 disabled:opacity-40">
            ⏭
          </button>
          {(voice || canPlayAudio()) && (
            <button
              type="button"
              onClick={() => setSound((v) => !v)}
              aria-pressed={sound}
              aria-label={LT.sound.en}
              className="ml-2 inline-flex min-h-11 items-center gap-1.5 rounded-full bg-white/10 px-3 text-xs font-semibold hover:bg-white/20"
            >
              <span aria-hidden="true">{sound ? '🔊' : '🔇'}</span>
              <Localized value={sound ? LT.soundOn : LT.soundOff} />
            </button>
          )}
        </div>
        <div className="px-4 pb-3 text-center">
          {engine === 'server' && unvoiced && <Localized value={LT.voiceLater} as="p" className="text-xs text-white/70" />}
          {engine === 'none' && sound && <Localized value={LT.noVoice} as="p" className="text-xs text-amber-200/90" />}
          <Localized value={LT.madeFrom} as="p" className="mt-0.5 text-[11px] text-white/50" />
        </div>
      </div>
    </div>
  );
}
