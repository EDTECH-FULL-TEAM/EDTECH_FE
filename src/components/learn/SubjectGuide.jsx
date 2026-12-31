import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useOptionalAuth } from '../../app/AuthContext';
import { GUIDE, GUIDE_TIPS } from '../../lib/guideCopy';
import { Localized } from '../topic-hub/Localized';
import { voiceUrl } from './SectionLesson';

/**
 * Subject-specific, softly lit 3D study objects (SVG only) paired with the existing study tips.
 */
const LOOKS = {
  quant: { model: 'calculator', halo: '#7dd3fc', ring: 'from-sky-50 to-blue-50 ring-sky-200 dark:from-sky-500/10 dark:to-blue-500/10 dark:ring-sky-500/30', btn: 'bg-sky-600 hover:bg-sky-500' },
  english: { model: 'book', halo: '#c4b5fd', ring: 'from-violet-50 to-fuchsia-50 ring-violet-200 dark:from-violet-500/10 dark:to-fuchsia-500/10 dark:ring-violet-500/30', btn: 'bg-violet-600 hover:bg-violet-500' },
  reasoning: { model: 'puzzle-cube', halo: '#6ee7b7', ring: 'from-emerald-50 to-teal-50 ring-emerald-200 dark:from-emerald-500/10 dark:to-teal-500/10 dark:ring-emerald-500/30', btn: 'bg-emerald-600 hover:bg-emerald-500' },
  gs: { model: 'globe', halo: '#fcd34d', ring: 'from-amber-50 to-orange-50 ring-amber-200 dark:from-amber-500/10 dark:to-orange-500/10 dark:ring-amber-500/30', btn: 'bg-amber-600 hover:bg-amber-500' },
};

const graphemes = (s) =>
  typeof Intl !== 'undefined' && Intl.Segmenter ? [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(s)].map((x) => x.segment) : [...s];
const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

function Calculator({ id }) {
  return (
    <g transform="translate(28 30) rotate(-9 62 80)">
      <path d="M47 27 130 38 130 174 47 162Z" fill="#0f172a" opacity=".2" transform="translate(4 6)" />
      <path d="M47 27 130 38 130 174 47 162Z" fill={`url(#${id}-case)`} stroke="#172554" strokeWidth="2" />
      <path d="M53 34 124 44 124 166 53 156Z" fill={`url(#${id}-face)`} />
      <path d="M58 42 119 50 119 79 58 71Z" fill="#122a3a" stroke="#0f172a" strokeWidth="2" />
      <path d="M63 47 114 54" stroke="#a5f3fc" strokeWidth="2" strokeLinecap="round" opacity=".75" />
      <text x="114" y="68" textAnchor="end" fill="#a7f3d0" fontSize="10" fontWeight="700" fontFamily="monospace">3.1416</text>
      {Array.from({ length: 16 }, (_, i) => {
        const x = 59 + (i % 4) * 15;
        const y = 84 + Math.floor(i / 4) * 17;
        return <rect key={i} x={x} y={y} width="11" height="11" rx="2.5" fill={i % 4 === 3 ? '#2563eb' : '#64748b'} stroke="#cbd5e1" strokeOpacity=".25" />;
      })}
      <path d="M57 82 118 90M57 99 118 107M57 116 118 124M57 133 118 141" stroke="#fff" strokeOpacity=".08" />
      <path d="M54 36 120 45" stroke="#fff" strokeOpacity=".45" strokeWidth="2" strokeLinecap="round" />
    </g>
  );
}

function OpenBook({ id }) {
  return (
    <g>
      <ellipse cx="90" cy="177" rx="62" ry="9" fill="#312e81" opacity=".15" />
      <path d="M27 70 Q58 54 87 75 L88 166 Q57 144 29 159Z" fill="#5b21b6" transform="translate(0 5)" />
      <path d="M93 75 Q122 54 153 70 L151 159 Q123 144 92 166Z" fill="#5b21b6" transform="translate(0 5)" />
      <path d="M30 67 Q59 52 88 72 L89 161 Q59 140 31 154Z" fill={`url(#${id}-pages)`} stroke="#7c3aed" strokeWidth="2" />
      <path d="M92 72 Q121 52 150 67 L149 154 Q121 140 91 161Z" fill={`url(#${id}-pages)`} stroke="#7c3aed" strokeWidth="2" />
      <path d="M87 73 Q90 69 93 73 L93 162 Q90 158 87 162Z" fill="#6d28d9" />
      <path d="M38 78 Q61 68 79 80M38 88 Q61 78 79 90M39 98 Q61 88 80 100M40 108 Q61 98 80 110M41 118 Q62 108 80 120M100 80 Q119 68 141 78M99 90 Q119 78 141 88M99 100 Q119 88 140 98M99 110 Q119 98 140 108M98 120 Q119 108 139 118" fill="none" stroke="#a8a29e" strokeWidth="1.4" strokeLinecap="round" opacity=".7" />
      <path d="M33 70 Q57 58 83 75M97 75 Q123 58 147 70" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".6" />
      <path d="M119 61 126 58 125 83 120 79Z" fill="#e11d48" />
    </g>
  );
}

function PuzzleCube({ id }) {
  return (
    <g>
      <ellipse cx="91" cy="177" rx="56" ry="9" fill="#064e3b" opacity=".2" />
      <path d="M39 81 86 54 143 77 98 107Z" fill={`url(#${id}-top)`} stroke="#334155" strokeWidth="3" strokeLinejoin="round" />
      <path d="M39 81 98 107 98 168 39 140Z" fill={`url(#${id}-front)`} stroke="#334155" strokeWidth="3" strokeLinejoin="round" />
      <path d="M98 107 143 77 143 139 98 168Z" fill={`url(#${id}-side)`} stroke="#334155" strokeWidth="3" strokeLinejoin="round" />
      <path d="M58 70 111 97M76 59 129 84M58 90 58 149M78 99 78 159M39 101 98 128M39 120 98 147M120 92 120 154M98 127 143 98M98 148 143 119" fill="none" stroke="#e2e8f0" strokeWidth="2.5" strokeOpacity=".78" />
      <path d="M44 84 85 61" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity=".65" />
    </g>
  );
}

function Globe({ id }) {
  return (
    <g>
      <ellipse cx="90" cy="181" rx="51" ry="8" fill="#78350f" opacity=".18" />
      <path d="M88 147 75 172M93 147 108 172" stroke="#64748b" strokeWidth="5" strokeLinecap="round" />
      <path d="M72 172 Q91 166 111 172 L119 181 Q92 187 64 181Z" fill={`url(#${id}-gold)`} stroke="#92400e" strokeWidth="1.5" />
      <path d="M90 45V155" stroke="#64748b" strokeWidth="3" />
      <circle cx="90" cy="100" r="51" fill={`url(#${id}-earth)`} stroke="#1e3a5f" strokeWidth="2" />
      <clipPath id={`${id}-clip`}><circle cx="90" cy="100" r="49" /></clipPath>
      <g clipPath={`url(#${id}-clip)`}>
        <path d="M58 70 68 62 80 65 83 75 77 81 82 88 73 94 69 106 61 103 58 91 51 86ZM91 77 103 72 109 79 120 76 129 87 123 94 127 104 117 109 111 122 102 120 99 109 91 104 95 95 86 88ZM79 111 88 115 92 126 87 141 80 135 77 123ZM130 58 151 67 157 89 149 102 140 93Z" fill="#69a86c" stroke="#3f7750" strokeWidth="1.5" />
        <ellipse cx="90" cy="100" rx="22" ry="50" fill="none" stroke="#e0f2fe" strokeOpacity=".55" strokeWidth="1.4" />
        <ellipse cx="90" cy="100" rx="42" ry="50" fill="none" stroke="#e0f2fe" strokeOpacity=".42" strokeWidth="1.2" />
        <path d="M40 100H140M47 78Q90 91 133 78M47 122Q90 109 133 122" fill="none" stroke="#e0f2fe" strokeOpacity=".45" strokeWidth="1.3" />
      </g>
      <path d="M55 76Q68 53 91 50" fill="none" stroke="#fff" strokeOpacity=".45" strokeWidth="4" strokeLinecap="round" />
      <path d="M46 100A44 44 0 0 0 134 100" fill="none" stroke={`url(#${id}-gold)`} strokeWidth="4" />
    </g>
  );
}

/** A softly lit, pointer-tilting model for the selected subject. */
export function GuideFigure({ subject }) {
  const look = LOOKS[subject] || LOOKS.quant;
  const id = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 180 220" data-model={look.model} className="guide-figure h-full w-full overflow-visible" aria-hidden="true">
      <defs>
        <radialGradient id={`${id}-halo`}>
          <stop stopColor={look.halo} stopOpacity=".42" />
          <stop offset="1" stopColor={look.halo} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-case`} x2="1" y2="1">
          <stop stopColor="#475569" />
          <stop offset=".55" stopColor="#1e293b" />
          <stop offset="1" stopColor="#020617" />
        </linearGradient>
        <linearGradient id={`${id}-face`} x2="1" y2="1">
          <stop stopColor="#334155" />
          <stop offset="1" stopColor="#0f172a" />
        </linearGradient>
        <linearGradient id={`${id}-pages`} x2=".9" y2="1">
          <stop stopColor="#fffdf5" />
          <stop offset=".7" stopColor="#f5f0e4" />
          <stop offset="1" stopColor="#d6d3d1" />
        </linearGradient>
        <linearGradient id={`${id}-top`} x2="0" y2="1">
          <stop stopColor="#fef08a" />
          <stop offset="1" stopColor="#ca8a04" />
        </linearGradient>
        <linearGradient id={`${id}-front`} x2="1" y2="1">
          <stop stopColor="#34d399" />
          <stop offset="1" stopColor="#047857" />
        </linearGradient>
        <linearGradient id={`${id}-side`} x2="1" y2="1">
          <stop stopColor="#fb7185" />
          <stop offset="1" stopColor="#be123c" />
        </linearGradient>
        <radialGradient id={`${id}-earth`} cx=".32" cy=".26" r=".78">
          <stop stopColor="#60a5fa" />
          <stop offset=".72" stopColor="#2563eb" />
          <stop offset="1" stopColor="#172554" />
        </radialGradient>
        <linearGradient id={`${id}-gold`} x2="1" y2="1">
          <stop stopColor="#fde68a" />
          <stop offset=".48" stopColor="#d97706" />
          <stop offset="1" stopColor="#78350f" />
        </linearGradient>
      </defs>
      <ellipse cx="90" cy="104" rx="82" ry="88" fill={`url(#${id}-halo)`} />
      <ellipse cx="90" cy="187" rx="54" ry="8" fill="#0f172a" opacity=".12" />
      {look.model === 'calculator' && <Calculator id={id} />}
      {look.model === 'book' && <OpenBook id={id} />}
      {look.model === 'puzzle-cube' && <PuzzleCube id={id} />}
      {look.model === 'globe' && <Globe id={id} />}
    </svg>
  );
}

export default function SubjectGuide({ subject, subjectTitle, variant = 'card', className = '' }) {
  const hero = variant === 'hero';
  const look = LOOKS[subject] || LOOKS.quant;
  const tips = GUIDE_TIPS[subject] || GUIDE_TIPS.quant;
  const auth = useOptionalAuth();
  const firstName = auth?.user?.name?.split(/\s+/)[0] || '';
  const [tipIndex, setTipIndex] = useState(0);
  const [shown, setShown] = useState(1);
  const [speaking, setSpeaking] = useState(false);
  const [voiceNote, setVoiceNote] = useState(false);
  const stage = useRef(null);
  const audio = useRef(null);
  const tip = tips[tipIndex % tips.length];
  const parts = useMemo(() => ({ en: graphemes(tip.en), bn: graphemes(tip.bn) }), [tip]);

  useEffect(() => {
    setTipIndex(0);
  }, [subject]);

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

  useEffect(
    () => () => {
      audio.current?.pause();
      setSpeaking(false);
    },
    [tip],
  );

  const typed = (lang) => parts[lang].slice(0, Math.ceil(parts[lang].length * shown)).join('');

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
      <div ref={stage} onPointerMove={tilt} onPointerLeave={untilt} className={`guide-stage shrink-0 ${hero ? 'h-36 w-28 sm:h-40 sm:w-32' : 'h-36 w-28 sm:h-44 sm:w-36'}`}>
        <div className="guide-tilt h-full w-full">
          <GuideFigure subject={subject} />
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
          <span className="sr-only"><Localized value={tip} /></span>
          <span aria-hidden="true">
            <Localized value={{ en: typed('en'), bn: typed('bn') }} />
            {shown < 1 && <span className="guide-caret ml-0.5 inline-block h-4 w-0.5 translate-y-0.5 bg-current" />}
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
