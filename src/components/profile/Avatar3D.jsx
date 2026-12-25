import { useMemo, useRef } from 'react';

/**
 * The signed-in student's 3D avatar: a glossy sphere with their initials, a ring orbiting it in 3D and a soft
 * shadow below. It floats, and tilts towards the pointer. Pure CSS 3D (no WebGL library), so it costs nothing to
 * load; animations stop for "reduce motion".
 */

// One colour pair per student, picked from the name so it stays the same on every visit.
const TONES = [
  ['#6366f1', '#a855f7'],
  ['#0ea5e9', '#6366f1'],
  ['#10b981', '#0ea5e9'],
  ['#f43f5e', '#f97316'],
  ['#f59e0b', '#ef4444'],
  ['#8b5cf6', '#ec4899'],
  ['#14b8a6', '#22c55e'],
  ['#3b82f6', '#06b6d4'],
];

const firstGrapheme = (word) => {
  if (!word) return '';
  if (typeof Intl !== 'undefined' && Intl.Segmenter) {
    const it = new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(word)[Symbol.iterator]().next();
    return it.value?.segment || '';
  }
  return word[0];
};

/** "Rahul Kumar Das" → "RD"; one word → its first letter (a Bengali letter keeps its vowel sign). */
export function initialsOf(name) {
  const words = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (!words.length) return '?';
  const first = firstGrapheme(words[0]);
  const last = words.length > 1 ? firstGrapheme(words[words.length - 1]) : '';
  return (first + last).toUpperCase();
}

export function toneOf(name) {
  let h = 0;
  for (const ch of String(name || '')) h = (h * 31 + ch.codePointAt(0)) >>> 0;
  return TONES[h % TONES.length];
}

export default function Avatar3D({ name, size = 112, className = '' }) {
  const stage = useRef(null);
  const initials = useMemo(() => initialsOf(name), [name]);
  const [c1, c2] = useMemo(() => toneOf(name), [name]);

  // Tilt towards the pointer: CSS variables only, so moving the mouse never re-renders React.
  const tilt = (e) => {
    const el = stage.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty('--ry', `${(x * 36).toFixed(1)}deg`);
    el.style.setProperty('--rx', `${(-y * 36).toFixed(1)}deg`);
  };
  const reset = () => {
    stage.current?.style.setProperty('--ry', '0deg');
    stage.current?.style.setProperty('--rx', '0deg');
  };

  return (
    <div
      ref={stage}
      role="img"
      aria-label={name}
      onPointerMove={tilt}
      onPointerLeave={reset}
      className={`avatar3d relative shrink-0 select-none ${className}`}
      style={{ width: size, height: size * 1.18, '--c1': c1, '--c2': c2, '--size': `${size}px` }}
    >
      <div className="avatar3d-float absolute inset-x-0 top-0" style={{ height: size }}>
        <div className="avatar3d-tilt relative h-full w-full">
          {/* The orbit ring is drawn twice: whole behind the sphere, and its near half again in front of it. */}
          <div className="avatar3d-ring" aria-hidden="true">
            <div className="avatar3d-spin" />
          </div>
          <div className="avatar3d-orb absolute inset-[12%] grid place-items-center rounded-full">
            <span className="avatar3d-initials font-extrabold text-white" lang="bn" style={{ fontSize: size * (initials.length > 1 ? 0.27 : 0.34) }}>
              {initials}
            </span>
          </div>
          <div className="avatar3d-ring avatar3d-ring-front" aria-hidden="true">
            <div className="avatar3d-spin" />
          </div>
          {/* A little moon on the orbit: behind the sphere on the far side, in front on the near side. */}
          <div className="avatar3d-orbit" aria-hidden="true">
            <span className="avatar3d-moon-x">
              <span className="avatar3d-moon" />
            </span>
          </div>
        </div>
      </div>
      <div className="avatar3d-shadow absolute bottom-0 left-1/2" aria-hidden="true" />
    </div>
  );
}
