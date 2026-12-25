import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useOptionalAuth } from '../../app/AuthContext';
import { GUIDE, GUIDE_TIPS } from '../../lib/guideCopy';
import { Localized } from '../topic-hub/Localized';
import { voiceUrl } from './SectionLesson';

/**
 * The study buddy of a subject on the Learn page: a small shaded character (SVG, tilted in 3D towards the pointer)
 * who waves, blinks and greets the student, then types out a study tip while talking. 🔊 reads the tip aloud with
 * the site's Bengali voice; "Another tip" moves on. No library: SVG + CSS only.
 */

const LOOKS = {
  quant: { skin: '#f1c27d', shirt: ['#38bdf8', '#2563eb'], eye: '#3b82f6', glow: '#7dd3fc', hair: 'short', hairColour: '#273449', glasses: true, prop: 'calc', ring: 'from-sky-50 to-blue-50 ring-sky-200 dark:from-sky-500/10 dark:to-blue-500/10 dark:ring-sky-500/30', btn: 'bg-sky-600 hover:bg-sky-500' },
  english: { skin: '#e0ac69', shirt: ['#c4b5fd', '#7c3aed'], eye: '#7c4a1e', glow: '#f0abfc', hair: 'long', hairColour: '#4a2412', glasses: false, prop: 'book', ring: 'from-violet-50 to-fuchsia-50 ring-violet-200 dark:from-violet-500/10 dark:to-fuchsia-500/10 dark:ring-violet-500/30', btn: 'bg-violet-600 hover:bg-violet-500' },
  reasoning: { skin: '#c68642', shirt: ['#6ee7b7', '#059669'], eye: '#4b2e12', glow: '#a7f3d0', hair: 'spiky', hairColour: '#1c1917', glasses: false, prop: 'puzzle', ring: 'from-emerald-50 to-teal-50 ring-emerald-200 dark:from-emerald-500/10 dark:to-teal-500/10 dark:ring-emerald-500/30', btn: 'bg-emerald-600 hover:bg-emerald-500' },
  gs: { skin: '#eac086', shirt: ['#fcd34d', '#ea580c'], eye: '#5b3412', glow: '#fde68a', hair: 'bun', hairColour: '#2f1b0e', glasses: false, prop: 'globe', ring: 'from-amber-50 to-orange-50 ring-amber-200 dark:from-amber-500/10 dark:to-orange-500/10 dark:ring-amber-500/30', btn: 'bg-amber-600 hover:bg-amber-500' },
};

const HAIR = {
  short: { front: 'M51 78 C47 42 70 28 93 30 C118 31 136 48 129 80 C124 63 112 55 99 57 C86 50 66 56 51 78 Z' },
  spiky: { front: 'M51 78 L54 49 L64 56 L69 34 L80 49 L90 26 L100 48 L111 34 L115 53 L127 44 L129 78 C116 62 101 56 90 59 C77 56 63 62 51 78 Z' },
  long: {
    back: 'M46 84 C40 38 68 26 90 27 C114 26 142 40 134 86 L140 140 C127 148 113 138 111 122 L69 122 C67 138 53 148 40 140 Z',
    front: 'M51 78 C51 47 73 35 92 36 C113 36 131 50 129 78 C114 64 100 53 89 59 C78 53 63 62 51 78 Z',
  },
  bun: {
    back: 'M75 30 a15 15 0 1 0 30 0 a15 15 0 1 0 -30 0',
    front: 'M51 79 C49 45 71 33 91 33 C113 33 132 48 129 79 C116 63 102 55 90 59 C78 55 64 63 51 79 Z',
  },
};

/** #rrggbb lighter (amt > 0) or darker (amt < 0). */
const tint = (hex, amt) => {
  const n = parseInt(hex.slice(1), 16);
  const f = (c) => Math.round(amt > 0 ? c + (255 - c) * amt : c * (1 + amt));
  return `#${[n >> 16, (n >> 8) & 255, n & 255].map((c) => f(c).toString(16).padStart(2, '0')).join('')}`;
};

const graphemes = (s) =>
  typeof Intl !== 'undefined' && Intl.Segmenter ? [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(s)].map((x) => x.segment) : [...s];
const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** The thing each buddy holds, drawn with a little gloss. */
function Prop({ kind, id }) {
  if (kind === 'calc')
    return (
      <g transform="translate(97 163) rotate(-8)">
        <rect width="32" height="40" rx="7" fill="#1e293b" />
        <rect width="32" height="40" rx="7" fill={`url(#gloss${id})`} />
        <rect x="4" y="4" width="24" height="10" rx="3" fill="#6ee7b7" />
        <text x="25" y="12.2" textAnchor="end" fontSize="7" fontWeight="800" fill="#065f46" fontFamily="Inter, sans-serif">
          42
        </text>
        {[0, 1, 2].map((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={4.5 + c * 8.5} y={18 + r * 7} width="6.5" height="5" rx="2" fill={c === 2 ? '#fb923c' : '#94a3b8'} />))}
      </g>
    );
  if (kind === 'book')
    return (
      <g transform="translate(92 162) rotate(-10)">
        <rect x="2" y="3" width="38" height="31" rx="4" fill="#9f1239" />
        <rect width="38" height="31" rx="4" fill="#f43f5e" />
        <rect width="38" height="31" rx="4" fill={`url(#gloss${id})`} />
        <rect x="3" y="26" width="35" height="4" rx="1" fill="#fff1f2" />
        <text x="19" y="18" textAnchor="middle" fontSize="11" fontWeight="900" fill="#fff" fontFamily="Inter, sans-serif">
          ABC
        </text>
      </g>
    );
  if (kind === 'puzzle')
    return (
      <g transform="translate(97 162) rotate(-12)">
        <path d="M0 8 h10 a5 5 0 1 1 10 0 h10 v10 a5 5 0 1 0 0 10 v10 h-10 a5 5 0 1 0 -10 0 h-10 Z" fill="#facc15" />
        <path d="M0 8 h10 a5 5 0 1 1 10 0 h10 v10 a5 5 0 1 0 0 10 v10 h-10 a5 5 0 1 0 -10 0 h-10 Z" fill={`url(#gloss${id})`} />
        <path d="M0 8 h10 a5 5 0 1 1 10 0 h10 v10 a5 5 0 1 0 0 10 v10 h-10 a5 5 0 1 0 -10 0 h-10 Z" fill="none" stroke="#ca8a04" strokeWidth="1.2" />
      </g>
    );
  return (
    <g transform="translate(114 180)">
      <circle r="18" fill="#2563eb" />
      <path d="M-9 -10 c6 -2 9 3 6 7 c-3 4 2 8 -2 11 c-5 -2 -9 -9 -4 -18 Z M5 -13 c6 3 9 9 6 14 c-4 -1 -6 -6 -9 -6 c0 -4 1 -6 3 -8 Z M2 6 c5 -1 8 2 7 7 c-3 2 -6 1 -7 -2 Z" fill="#4ade80" />
      <circle r="18" fill={`url(#orb${id})`} />
      <ellipse cx="-6" cy="-9" rx="6" ry="3.5" fill="#fff" opacity="0.55" transform="rotate(-30 -6 -9)" />
    </g>
  );
}

/** The character: a soft, lit "3D" look (gradients + highlights). `talking` opens and closes the mouth. */
export function GuideFigure({ subject, talking = false }) {
  const look = LOOKS[subject] || LOOKS.quant;
  const id = useId().replace(/:/g, '');
  const hair = HAIR[look.hair];
  const skinLight = tint(look.skin, 0.35);
  const skinDark = tint(look.skin, -0.22);
  const u = (name) => `url(#${name}${id})`;
  return (
    <svg viewBox="0 0 180 220" className="guide-figure h-full w-full overflow-visible" aria-hidden="true">
      <defs>
        <radialGradient id={`skin${id}`} cx="0.38" cy="0.32" r="0.75">
          <stop offset="0" stopColor={skinLight} />
          <stop offset="0.55" stopColor={look.skin} />
          <stop offset="1" stopColor={skinDark} />
        </radialGradient>
        <radialGradient id={`limb${id}`} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor={skinLight} />
          <stop offset="1" stopColor={skinDark} />
        </radialGradient>
        <linearGradient id={`hair${id}`} x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0" stopColor={tint(look.hairColour, 0.28)} />
          <stop offset="1" stopColor={look.hairColour} />
        </linearGradient>
        <linearGradient id={`shirt${id}`} x1="0.1" y1="0" x2="0.9" y2="1">
          <stop offset="0" stopColor={look.shirt[0]} />
          <stop offset="1" stopColor={look.shirt[1]} />
        </linearGradient>
        <linearGradient id={`shirtDark${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={look.shirt[1]} />
          <stop offset="1" stopColor={tint(look.shirt[1], -0.3)} />
        </linearGradient>
        <linearGradient id={`gloss${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.35" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`orb${id}`} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#fff" stopOpacity="0.15" />
          <stop offset="1" stopColor="#0f172a" stopOpacity="0.35" />
        </radialGradient>
        <radialGradient id={`halo${id}`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={look.glow} stopOpacity="0.9" />
          <stop offset="0.6" stopColor={look.glow} stopOpacity="0.35" />
          <stop offset="1" stopColor={look.glow} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`iris${id}`} cx="0.5" cy="0.4" r="0.6">
          <stop offset="0" stopColor={tint(look.eye, 0.35)} />
          <stop offset="1" stopColor={tint(look.eye, -0.35)} />
        </radialGradient>
      </defs>
      {/* glowing halo and a few sparkles behind the buddy */}
      <circle cx="90" cy="98" r="78" fill={u('halo')} />
      <circle cx="90" cy="98" r="66" fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="1.2" strokeDasharray="2 6" />
      <g fill="#fff">
        <path d="M150 52 l2.5 6 6 2.5 -6 2.5 -2.5 6 -2.5 -6 -6 -2.5 6 -2.5 Z" opacity="0.9" />
        <path d="M22 70 l1.6 4 4 1.6 -4 1.6 -1.6 4 -1.6 -4 -4 -1.6 4 -1.6 Z" opacity="0.7" />
        <circle cx="160" cy="118" r="2" opacity="0.7" />
      </g>
      <ellipse className="guide-shadow" cx="90" cy="213" rx="48" ry="6" fill="#0f172a" opacity="0.22" />
      <g className="guide-breathe">
        {/* hoodie: body, hood behind the neck, strings, pocket, soft light on the shoulder */}
        <path d="M36 212 C36 160 54 140 90 140 C126 140 144 160 144 212 Z" fill={u('shirt')} />
        <path d="M118 146 C136 158 144 180 144 212 L120 212 C126 186 124 164 118 146 Z" fill={u('shirtDark')} opacity="0.55" />
        <path d="M50 160 C58 148 72 143 84 142" fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="4" strokeLinecap="round" />
        <path d="M64 146 C66 160 78 166 90 166 C102 166 114 160 116 146 C106 140 74 140 64 146 Z" fill={u('shirtDark')} />
        <rect x="82" y="118" width="16" height="30" rx="7" fill={skinDark} />
        <path d="M84 162 v18 M96 162 v18" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" opacity="0.9" />
        <circle cx="84" cy="182" r="2.4" fill="#fff" />
        <circle cx="96" cy="182" r="2.4" fill="#fff" />
        {/* arm holding the subject's prop */}
        <path d="M131 155 C142 172 136 187 121 189" fill="none" stroke={u('shirtDark')} strokeWidth="17" strokeLinecap="round" />
        <Prop kind={look.prop} id={id} />
        <circle cx="117" cy="188" r="8.5" fill={u('limb')} />
        {/* waving arm */}
        <g className="guide-wave">
          <path d="M52 154 C40 140 34 128 32 116" fill="none" stroke={u('shirt')} strokeWidth="17" strokeLinecap="round" />
          <path d="M25 99 v-7 M30 97 v-9 M35 98 v-8" stroke={look.skin} strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="31" cy="107" r="10.5" fill={u('limb')} />
        </g>
        {/* head */}
        <g transform="translate(0 11)">
          <g className="guide-head">
            {hair.back && <path d={hair.back} fill={u('hair')} />}
            <ellipse cx="52" cy="84" rx="7.5" ry="9" fill={u('limb')} />
            <ellipse cx="128" cy="84" rx="7.5" ry="9" fill={u('limb')} />
            <path d="M52 80 C52 52 70 40 90 40 C110 40 128 52 128 80 C128 104 112 120 90 120 C68 120 52 104 52 80 Z" fill={u('skin')} />
            <path d={hair.front} fill={u('hair')} />
            <path d="M68 46 C78 39 92 37 104 40" fill="none" stroke="#fff" strokeOpacity="0.28" strokeWidth="4" strokeLinecap="round" />
            <path d="M68 71 q8 -5 15 -1 M97 70 q7 -4 15 1" fill="none" stroke={look.hairColour} strokeWidth="2.8" strokeLinecap="round" />
            <g className="guide-blink">
              <ellipse cx="76" cy="84" rx="7.2" ry="8.2" fill="#fff" />
              <ellipse cx="104" cy="84" rx="7.2" ry="8.2" fill="#fff" />
              <circle cx="77" cy="85" r="5.4" fill={u('iris')} />
              <circle cx="105" cy="85" r="5.4" fill={u('iris')} />
              <circle cx="77" cy="85" r="2.6" fill="#0f172a" />
              <circle cx="105" cy="85" r="2.6" fill="#0f172a" />
              <circle cx="79" cy="82.4" r="1.8" fill="#fff" />
              <circle cx="107" cy="82.4" r="1.8" fill="#fff" />
              <circle cx="75.4" cy="87.4" r="0.9" fill="#fff" opacity="0.8" />
              <circle cx="103.4" cy="87.4" r="0.9" fill="#fff" opacity="0.8" />
            </g>
            {look.glasses && (
              <g fill="#e0f2fe" fillOpacity="0.18" stroke="#1e293b" strokeWidth="2.4">
                <rect x="65" y="74" width="23" height="20" rx="8" />
                <rect x="93" y="74" width="23" height="20" rx="8" />
                <path d="M88 82 q2.5 -2 5 0" fill="none" />
                <path d="M68 78 l6 -2" stroke="#fff" strokeOpacity="0.7" strokeWidth="1.6" strokeLinecap="round" />
              </g>
            )}
            <path d="M88 92 q2 4 4 0" fill="none" stroke={skinDark} strokeWidth="2" strokeLinecap="round" />
            <ellipse cx="66" cy="98" rx="6" ry="3.6" fill="#fb7185" opacity="0.35" />
            <ellipse cx="114" cy="98" rx="6" ry="3.6" fill="#fb7185" opacity="0.35" />
            {talking ? (
              <g className="guide-talk">
                <ellipse cx="90" cy="102" rx="7" ry="5" fill="#7f1d1d" />
                <ellipse cx="90" cy="105" rx="4" ry="2" fill="#fb7185" />
              </g>
            ) : (
              <path d="M80 99 Q90 109 100 99 Q90 104 80 99 Z" fill="#7f1d1d" stroke="#7f1d1d" strokeWidth="2" strokeLinejoin="round" />
            )}
          </g>
        </g>
      </g>
    </svg>
  );
}

export default function SubjectGuide({ subject, subjectTitle, variant = 'card', className = '' }) {
  const hero = variant === 'hero'; // inside a page's coloured top box: no card of its own, a bigger figure
  const look = LOOKS[subject] || LOOKS.quant;
  const tips = GUIDE_TIPS[subject] || GUIDE_TIPS.quant;
  const auth = useOptionalAuth();
  const firstName = auth?.user?.name?.split(/\s+/)[0] || '';
  const [tipIndex, setTipIndex] = useState(0);
  const [shown, setShown] = useState(1); // how much of the tip is typed out, 0..1
  const [speaking, setSpeaking] = useState(false);
  const [voiceNote, setVoiceNote] = useState(false);
  const stage = useRef(null);
  const audio = useRef(null);
  const tip = tips[tipIndex % tips.length];
  const parts = useMemo(() => ({ en: graphemes(tip.en), bn: graphemes(tip.bn) }), [tip]);

  // A new subject starts with its first tip.
  useEffect(() => {
    setTipIndex(0);
  }, [subject]);

  // Type the tip out; the mouth moves while it does.
  useEffect(() => {
    if (reducedMotion()) {
      setShown(1);
      return undefined;
    }
    setShown(0);
    const started = Date.now();
    const ms = Math.max(parts.bn.length, parts.en.length) * 32;
    const timer = setInterval(() => {
      const p = Math.min(1, (Date.now() - started) / ms);
      setShown(p);
      if (p >= 1) clearInterval(timer);
    }, 40);
    return () => clearInterval(timer);
  }, [parts]);

  // Stop the voice when the tip or subject changes, or the page closes.
  useEffect(
    () => () => {
      audio.current?.pause();
      setSpeaking(false);
    },
    [tip],
  );

  const typed = (lang) => parts[lang].slice(0, Math.ceil(parts[lang].length * shown)).join('');
  const typing = shown < 1;

  const listen = async () => {
    setVoiceNote(false);
    try {
      const url = voiceUrl(tip.bn);
      const res = await window.fetch(`${url}&wait=0`);
      if (res.status !== 200) {
        setVoiceNote(true);
        return;
      }
      const a = audio.current || (audio.current = new window.Audio());
      a.onplaying = () => setSpeaking(true);
      a.onended = () => setSpeaking(false);
      a.onerror = () => setSpeaking(false);
      a.src = url;
      await a.play();
    } catch {
      setSpeaking(false);
    }
  };

  const tilt = (e) => {
    const el = stage.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--ry', `${(((e.clientX - r.left) / r.width - 0.5) * 30).toFixed(1)}deg`);
    el.style.setProperty('--rx', `${(-((e.clientY - r.top) / r.height - 0.5) * 16).toFixed(1)}deg`);
  };
  const untilt = () => {
    stage.current?.style.setProperty('--ry', '0deg');
    stage.current?.style.setProperty('--rx', '0deg');
  };

  return (
    <section
      aria-label={GUIDE.buddy(subjectTitle).en}
      className={
        hero
          ? `relative flex items-end gap-2 ${className}`
          : `relative flex items-end gap-3 overflow-hidden rounded-3xl bg-linear-to-br p-4 ring-1 sm:gap-5 sm:p-5 ${look.ring} ${className}`
      }
    >
      <div
        ref={stage}
        onPointerMove={tilt}
        onPointerLeave={untilt}
        className={`guide-stage shrink-0 ${hero ? 'h-28 w-22 sm:h-32 sm:w-26' : 'h-36 w-28 sm:h-44 sm:w-36'}`}
      >
        <div className="guide-tilt h-full w-full">
          <GuideFigure subject={subject} talking={typing || speaking} />
        </div>
      </div>
      <div
        className={`relative min-w-0 flex-1 rounded-2xl rounded-bl-sm text-left ${hero ? 'p-3 text-sm' : 'p-4'} shadow-md ring-1 ${
          hero ? 'mb-4 bg-white/95 text-slate-900 shadow-xl ring-white/60 backdrop-blur dark:bg-slate-900/95' : 'mb-6 bg-white ring-slate-200/70 dark:bg-slate-900 dark:ring-slate-700'
        }`}
      >
        <span aria-hidden="true" className="absolute -left-2 bottom-3 size-4 rotate-45 bg-white ring-1 ring-slate-200/70 [clip-path:polygon(0_0,0_100%,100%_100%)] dark:bg-slate-900 dark:ring-slate-700" />
        <p className={`font-extrabold text-slate-900 dark:text-white ${hero ? 'hidden sm:block' : ''}`}>
          <Localized value={GUIDE.hi(firstName)} /> <Localized value={GUIDE.iAm(subjectTitle)} className="font-semibold text-slate-600 dark:text-slate-300" />
        </p>
        <p className={`mt-1 ${hero ? 'min-h-10' : 'min-h-12'} text-slate-800 dark:text-slate-100`} aria-live="polite">
          <span className="sr-only">
            <Localized value={tip} />
          </span>
          <span aria-hidden="true">
            <Localized value={{ en: typed('en'), bn: typed('bn') }} />
            {typing && <span className="guide-caret ml-0.5 inline-block h-4 w-0.5 translate-y-0.5 bg-current" />}
          </span>
        </p>
        <div className={`${hero ? 'mt-2' : 'mt-3'} flex flex-wrap items-center gap-2`}>
          <button type="button" onClick={() => setTipIndex((n) => n + 1)} className={`inline-flex items-center gap-1.5 rounded-full font-bold text-white ${hero ? 'min-h-9 px-3 text-xs' : 'min-h-10 px-4 text-sm'} ${look.btn}`}>
            💡 <Localized value={GUIDE.nextTip} />
          </button>
          <button
            type="button"
            onClick={listen}
            aria-pressed={speaking}
            className={`inline-flex items-center gap-1.5 rounded-full bg-slate-100 font-bold ${hero ? 'min-h-9 px-3 text-xs' : 'min-h-10 px-4 text-sm'} text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700`}
          >
            🔊 <Localized value={GUIDE.listen} className={hero ? 'sr-only sm:not-sr-only' : ''} />
          </button>
          {voiceNote && <Localized value={GUIDE.voiceLater} className="text-xs text-slate-500 dark:text-slate-400" />}
        </div>
      </div>
    </section>
  );
}
