import { Localized } from '../topic-hub/Localized';
import { IN } from '../../lib/indiaCopy';

/**
 * Level 1 basics · 2 exam facts · 3 advanced. Cumulative: level 2 also shows level-1 facts.
 * A radio group, so arrow keys move between the three choices.
 */
export default function LevelSwitch({ level, onChange }) {
  return (
    <div role="radiogroup" aria-label={IN.levelLabel.en} className="inline-flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
      {IN.levels.map((l) => {
        const on = l.level === level;
        return (
          <button
            key={l.level}
            type="button"
            role="radio"
            aria-checked={on}
            title={l.hint.en}
            onClick={() => onChange(l.level)}
            onKeyDown={(e) => {
              const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
              if (step) {
                e.preventDefault();
                onChange(Math.min(3, Math.max(1, level + step)));
              }
            }}
            tabIndex={on ? 0 : -1}
            className={`min-h-10 rounded-lg px-3 text-sm font-bold transition ${on ? 'bg-white text-indigo-700 shadow-sm dark:bg-slate-900 dark:text-indigo-300' : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'}`}
          >
            <Localized value={l.label} />
          </button>
        );
      })}
    </div>
  );
}
