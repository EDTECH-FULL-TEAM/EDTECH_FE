import { useEffect, useState } from 'react';
import { Localized } from '../topic-hub/Localized';
import HubVisual from './visuals/HubVisual';
import HubPhoto from './HubPhoto';

const LEVEL_LABEL = {
  basic: { bn: 'মৌলিক', en: 'Basic' },
  moderate: { bn: 'মাঝারি', en: 'Moderate' },
  exam: { bn: 'পরীক্ষার স্তর', en: 'Exam level' },
  advanced: { bn: 'উচ্চতর', en: 'Advanced' },
};

export default function VisualFlashcards({ cards = [], map, progressCounts, onRate, onBookmark }) {
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [hintVisible, setHintVisible] = useState(false);

  useEffect(() => {
    setIndex(0);
    setRevealed(false);
  }, [cards?.length]);

  useEffect(() => {
    setRevealed(false);
    setHintVisible(false);
  }, [index]);

  if (!cards.length) return null;
  const card = cards[index % cards.length];
  const locationMap = card.id?.endsWith('_location') ? map : null;
  const move = (delta) => {
    setIndex((current) => (current + delta + cards.length) % cards.length);
    setRevealed(false);
    setHintVisible(false);
  };

  return (
    <section aria-labelledby="india-flashcards" className="mt-6 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 sm:p-5 dark:bg-slate-900 dark:ring-slate-800">
      <div className="flex items-center justify-between gap-3">
        <h2 id="india-flashcards" className="text-lg font-bold text-slate-900 dark:text-white">
          <span aria-hidden="true">🃏 </span>
          <Localized value={{ bn: 'দৃশ্য ফ্ল্যাশকার্ড', en: 'Visual flashcards' }} />
        </h2>
        <div className="flex items-center gap-2">
          {card.difficulty && <span className="rounded-full bg-violet-100 px-2 py-1 text-xs font-bold text-violet-700 dark:bg-violet-500/20 dark:text-violet-200">{LEVEL_LABEL[card.difficulty] ? <Localized value={LEVEL_LABEL[card.difficulty]} /> : card.difficulty}</span>}
          <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">{index + 1} / {cards.length}</span>
        </div>

        {progressCounts && (
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {[
              ['studied', 'শিখেছেন', progressCounts.reviews || 0],
              ['mastered', 'পারদর্শী', progressCounts.mastered || 0],
              ['due', 'আজকের রিভিশন', progressCounts.due || 0],
              ['forgotten', 'ভুলে গেছেন', progressCounts.forgotten || 0],
            ].map(([key, label, value]) => (
              <div key={key} className="rounded-xl bg-slate-50 px-3 py-2 ring-1 ring-slate-200 dark:bg-slate-950 dark:ring-slate-800">
                <p className="text-lg font-extrabold text-slate-900 dark:text-white">{value}</p>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">{label}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="mt-4">
        <button
          type="button"
          onClick={() => setRevealed((shown) => !shown)}
          aria-label={revealed ? 'Hide flashcard answer' : 'Reveal flashcard answer'}
          className={`w-full overflow-hidden rounded-2xl text-left ring-1 transition ${revealed
            ? 'bg-gradient-to-br from-emerald-50 to-sky-50 ring-emerald-300 dark:from-emerald-500/10 dark:to-sky-500/10 dark:ring-emerald-500/40'
            : 'bg-gradient-to-br from-amber-50 to-orange-50 ring-amber-200 hover:ring-amber-300 dark:from-amber-500/10 dark:to-orange-500/10 dark:ring-amber-500/30'}`}
        >
          <div className="p-5 pb-3">
            <span className={`inline-flex rounded-full px-2 py-1 text-xs font-bold ${revealed ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200' : 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-200'}`}>
              <Localized value={revealed ? { bn: 'উত্তর দেখা যাচ্ছে', en: 'Answer revealed' } : { bn: 'মনে করো', en: 'Recall first' }} />
            </span>
            <Localized value={card.prompt} as="p" className="mt-3 text-lg font-extrabold text-slate-900 dark:text-white" />
          </div>

          <div className="mx-5 overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200 dark:bg-slate-950 dark:ring-slate-800">
            {card.image ? (
              <HubPhoto image={card.image} />
            ) : locationMap ? (
              <div className="p-2 [&_figure]:p-1 [&_figure]:ring-0 [&_svg]:mx-auto [&_svg]:max-h-72 [&_svg]:w-full [&_svg]:object-contain">
                <HubVisual visual={locationMap} />
              </div>
            ) : (
              <div className="grid min-h-32 place-items-center bg-gradient-to-br from-sky-50 to-emerald-50 text-center dark:from-slate-900 dark:to-slate-800" aria-hidden="true">
                <span className="text-3xl">❓</span>
              </div>
            )}
          </div>

          <div className="p-5 pt-4">
          {revealed ? (
            <div className="w-full" aria-live="polite">
              <p className="mb-1 text-xs font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">
                <Localized value={{ bn: 'উত্তর', en: 'Answer' }} />
              </p>
              <Localized value={card.answer} as="p" className="text-xl font-extrabold text-indigo-700 dark:text-indigo-300" />
              {card.explanation && <Localized value={card.explanation} as="p" className="mt-3 text-sm leading-relaxed text-slate-700 dark:text-slate-200" />}
              {card.source && <p className="mt-3 text-xs font-semibold text-slate-500 dark:text-slate-400">{card.source}</p>}
            </div>
          ) : (
            <div className="mt-5 w-full rounded-xl border-2 border-dashed border-amber-300 px-4 py-5 text-center dark:border-amber-500/40">
              <span aria-hidden="true" className="text-3xl">❓</span>
              <Localized value={{ bn: 'উত্তর লিখতে বা বলতে চেষ্টা করো', en: 'Try to say or type the answer' }} as="p" className="mt-1 text-sm font-bold text-slate-600 dark:text-slate-300" />
              <Localized value={{ bn: 'তাহলে জবাব দেখো', en: 'Tap to reveal the answer' }} as="p" className="mt-1 text-xs text-slate-500 dark:text-slate-400" />
            </div>
          )}
          </div>
        </button>
      </div>

      {card.hint && !revealed && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => setHintVisible((shown) => !shown)} className="min-h-10 rounded-lg bg-white px-3 text-sm font-bold text-indigo-700 ring-1 ring-indigo-200 dark:bg-slate-900 dark:text-indigo-300 dark:ring-indigo-500/40">
            <Localized value={{ bn: hintVisible ? 'হিন্ট লুকাও' : 'হিন্ট দেখো', en: hintVisible ? 'Hide hint' : 'Show hint' }} />
          </button>
          {hintVisible && <Localized value={card.hint} as="p" className="text-sm font-semibold text-indigo-700 dark:text-indigo-300" />}
        </div>
      )}

      {revealed && card.memory && (
        <div className="mt-3 rounded-xl bg-violet-50 p-3 ring-1 ring-violet-200 dark:bg-violet-500/10 dark:ring-violet-500/30">
          <Localized value={{ bn: 'মনে রাখার কৌশল', en: 'Memory trick' }} as="p" className="text-xs font-bold uppercase tracking-wide text-violet-700 dark:text-violet-300" />
          <Localized value={card.memory} as="p" className="mt-1 text-sm font-semibold text-slate-800 dark:text-slate-100" />
        </div>
      )}

      {revealed && onRate && (
        <div className="mt-4">
          <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
            <Localized value={{ bn: 'আপনি কতটা মনে রাখতে পেরেছেন?', en: 'How well did you remember?' }} />
          </p>
          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {[
              ['again', 'সম্পূর্ণ ভুলে গেছি', 'Again'],
              ['hard', 'কষ্টে মনে পড়েছে', 'Hard'],
              ['good', 'ঠিক মনে পড়েছে', 'Good'],
              ['easy', 'খুব সহজে মনে পড়েছে', 'Easy'],
            ].map(([rating, bn, en]) => (
              <button key={rating} type="button" onClick={() => onRate(rating, card.id)} className="min-h-11 rounded-xl bg-white px-2 text-sm font-bold text-slate-700 ring-1 ring-slate-200 hover:bg-indigo-50 hover:ring-indigo-300 dark:bg-slate-900 dark:text-slate-200 dark:ring-slate-700">
                <span className="block">{bn}</span>
                <span className="block text-[10px] font-semibold text-slate-400">{en}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="mt-4 flex justify-between gap-3">
        <button type="button" onClick={() => move(-1)} className="min-h-11 rounded-xl bg-white px-4 text-sm font-bold text-indigo-700 ring-1 ring-indigo-200 hover:bg-indigo-50 dark:bg-slate-900 dark:text-indigo-300 dark:ring-indigo-500/40">
          <Localized value={{ bn: '← আগের', en: '← Previous' }} />
        </button>
        <button type="button" onClick={() => move(1)} className="min-h-11 rounded-xl bg-indigo-600 px-4 text-sm font-bold text-white hover:bg-indigo-500">
          <Localized value={{ bn: 'পরের →', en: 'Next →' }} />
        </button>
      </div>
    </section>
  );
}
