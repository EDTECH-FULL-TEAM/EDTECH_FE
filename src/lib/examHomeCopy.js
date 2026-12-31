/**
 * What an exam's page (/exams/:category) offers besides its subjects: the way to the model
 * papers and the real papers of earlier years. Copy, colours and the list of exams live here.
 */
const t = (en, bn) => ({ en, bn });
const bnNum = (n) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d]);

/**
 * models: sets of /model-papers. past: exam codes of the real papers in /mocks, own exam first.
 * pyq: the page of past questions, for exams whose papers are practised question by question.
 */
export const EXAM_HOME = Object.freeze({
  WBPSC: { models: ['WBPSC_CLERKSHIP'], pyq: true },
  WB_POLICE: { models: [], pyq: true },
  WBSETCL: { models: ['WBSETCL_OE'], past: ['WBSETCL_OE', 'WBSEDCL_OE'] },
  ASRB: { models: ['ASRB_T3_T4_IT', 'ASRB_T3_T4_IT_MAINS'] },
});

/** The name of an exam's papers on /pyq, where they can be practised one question at a time. */
export const PYQ_NAME = Object.freeze({ WBSETCL_OE: 'WBSETCL Office Executive' });

export const EH = Object.freeze({
  modelKicker: t('Full practice papers', 'পুরো পরীক্ষার অনুশীলন'),
  modelTitle: {
    WBPSC_CLERKSHIP: t('Clerkship model papers', 'ক্লার্কশিপ মডেল প্রশ্নপত্র'),
    WBSETCL_OE: t('Model papers', 'মডেল প্রশ্নপত্র'),
    ASRB_T3_T4_IT: t('Prelims model papers', 'প্রিলিমস মডেল প্রশ্নপত্র'),
    ASRB_T3_T4_IT_MAINS: t('Mains model papers', 'মেইনস মডেল প্রশ্নপত্র'),
  },
  paperCount: (n) => t(`${n} papers`, `${bnNum(n)}টি প্রশ্নপত্র`),
  modelFacts: (q, min) => t(`${q} questions · ${min} minutes each`, `প্রতিটিতে ${bnNum(q)}টি প্রশ্ন · ${bnNum(min)} মিনিট`),
  modelDone: (done, n) => t(`${done} of ${n} taken`, `${bnNum(n)}টির মধ্যে ${bnNum(done)}টি দিয়েছ`),
  modelOpen: t('Go to the model papers', 'মডেল প্রশ্নপত্রে যাও'),
  pastKicker: t('Questions that were really asked', 'আসল পরীক্ষায় আসা প্রশ্ন'),
  pastTitle: t('Previous years’ papers', 'আগের বছরের প্রশ্নপত্র'),
  pastCount: (n) => t(`${n} sessions`, `${bnNum(n)}টি সেশন`),
  pastTileHint: t('Every session, with the official answers', 'সব সেশন, সরকারি উত্তরসহ'),
  pastOpen: t('See all sessions', 'সব সেশন দেখো'),
  pyqHint: t('Practise real questions by year or by chapter', 'বছর বা অধ্যায় ধরে আসল প্রশ্ন অনুশীলন করো'),
  pyqOpen: t('Go to past questions', 'আগের বছরের প্রশ্নে যাও'),
  pastIntro: t(
    'Take a whole paper with the clock running, just as it was asked. After you submit, you see every answer with its explanation.',
    'ঘড়ি ধরে পুরো প্রশ্নপত্রটা দাও, ঠিক যেমন পরীক্ষায় এসেছিল। জমা দিলে প্রতিটি উত্তর ব্যাখ্যাসহ দেখতে পাবে।',
  ),
  groups: {
    WBSETCL_OE: {
      name: t('WBSETCL Office Executive', 'WBSETCL অফিস এক্সিকিউটিভ'),
      badge: t('Your exam', 'তোমার পরীক্ষা'),
      note: t(
        'Reasoning had 40 questions in 2023 and has 15 in 2026; Arithmetic had 10 and now has 20. Wrong answers cost nothing then, and cost marks now.',
        '২০২৩-এ রিজনিং ছিল ৪০টি, ২০২৬-এ ১৫টি; পাটিগণিত ছিল ১০টি, এখন ২০টি। তখন ভুল উত্তরে নম্বর কাটত না, এখন কাটবে।',
      ),
    },
    WBSEDCL_OE: {
      name: t('WBSEDCL Office Executive', 'WBSEDCL অফিস এক্সিকিউটিভ'),
      badge: t('Similar exam', 'একই রকম পরীক্ষা'),
      note: t(
        'WBSEDCL is a different company (it distributes electricity), so these are not WBSETCL papers. But the post, the 85 questions, the 90 minutes and the −0.33 are the same as in your 2026 exam. There is no Bengali section here.',
        'WBSEDCL আলাদা কোম্পানি (বিদ্যুৎ বণ্টন করে), তাই এগুলো WBSETCL-এর প্রশ্নপত্র নয়। তবে পদের নাম, ৮৫টি প্রশ্ন, ৯০ মিনিট আর ভুলে −০.৩৩, সবই তোমার ২০২৬-এর পরীক্ষার মতো। এতে বাংলা বিভাগ নেই।',
      ),
    },
  },
  sitting: (s) => {
    const m = /^(Shift|Session) (\d+)$/.exec(s ?? '');
    return m ? t(s, `${m[1] === 'Shift' ? 'শিফট' : 'সেশন'} ${bnNum(m[2])}`) : t(s ?? '', s ?? '');
  },
  heldOn: (iso) => {
    const d = new Date(iso);
    const day = (l) => d.toLocaleDateString(l, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
    return t(day('en-GB'), day('bn-IN'));
  },
  facts: (q, min) => t(`${q} questions · ${min} min`, `${bnNum(q)}টি প্রশ্ন · ${bnNum(min)} মিনিট`),
  negative: (n) => (n ? t(`Wrong: −${n}`, `ভুলে −${bnNum(n)}`) : t('No negative marking', 'নেগেটিভ নেই')),
  official: t('Official answers', 'সরকারি উত্তর'),
  take: t('Take the exam', 'পরীক্ষা দাও'),
  takeAgain: t('Take it again', 'আবার দাও'),
  oneByOne: t('One by one', 'একটা একটা করে'),
  pdf: t('Official PDF', 'সরকারি PDF'),
  best: (s, max) => t(`Best ${s}/${max}`, `সেরা ${bnNum(s)}/${bnNum(max)}`),
  noMarks: (n) => t(`${n} without marks: dropped by the board, or the answer is in doubt`, `${bnNum(n)}টি প্রশ্নে নম্বর নেই: বোর্ড বাতিল করেছে, বা উত্তর নিয়ে সন্দেহ আছে`),
  empty: t('No papers to show right now.', 'এখন দেখানোর মতো প্রশ্নপত্র নেই।'),
  subjects: t('Subjects', 'বিষয় ধরে পড়ো'),
  inExam: (n) => t(`${n} in the exam`, `পরীক্ষায় ${bnNum(n)}টি`),
});

/** Section colours, by the names real papers print. */
const SECTION = [
  [/reason/i, 'bg-violet-500', t('Reasoning', 'রিজনিং')],
  [/data/i, 'bg-teal-500', t('Data', 'তথ্য বিশ্লেষণ')],
  [/general (knowledge|awareness)|^gk$/i, 'bg-emerald-500', t('GK', 'সাধারণ জ্ঞান')],
  [/arith|quant|math/i, 'bg-amber-500', t('Arithmetic', 'পাটিগণিত')],
  [/english/i, 'bg-sky-500', t('English', 'ইংরেজি')],
  [/bengali/i, 'bg-rose-500', t('Bengali', 'বাংলা')],
  [/office|computer/i, 'bg-cyan-500', t('MS Office', 'MS Office')],
];
export function sectionLook(name) {
  const row = SECTION.find(([re]) => re.test(name));
  return { tone: row?.[1] ?? 'bg-slate-400', name: row?.[2] ?? { en: name } };
}

/** Colours of a subject card. */
export const SUBJECT_LOOK = Object.freeze({
  quant: { tile: 'from-amber-400 to-orange-600', card: 'from-amber-50 dark:from-amber-500/10', ring: 'ring-amber-200 hover:ring-amber-400 dark:ring-amber-500/25', chip: 'bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-100' },
  reasoning: { tile: 'from-violet-400 to-purple-700', card: 'from-violet-50 dark:from-violet-500/10', ring: 'ring-violet-200 hover:ring-violet-400 dark:ring-violet-500/25', chip: 'bg-violet-100 text-violet-900 dark:bg-violet-500/20 dark:text-violet-100' },
  english: { tile: 'from-sky-400 to-blue-700', card: 'from-sky-50 dark:from-sky-500/10', ring: 'ring-sky-200 hover:ring-sky-400 dark:ring-sky-500/25', chip: 'bg-sky-100 text-sky-900 dark:bg-sky-500/20 dark:text-sky-100' },
  gs: { tile: 'from-emerald-400 to-green-700', card: 'from-emerald-50 dark:from-emerald-500/10', ring: 'ring-emerald-200 hover:ring-emerald-400 dark:ring-emerald-500/25', chip: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-500/20 dark:text-emerald-100' },
  bengali: { tile: 'from-rose-400 to-pink-700', card: 'from-rose-50 dark:from-rose-500/10', ring: 'ring-rose-200 hover:ring-rose-400 dark:ring-rose-500/25', chip: 'bg-rose-100 text-rose-900 dark:bg-rose-500/20 dark:text-rose-100' },
  computer: { tile: 'from-cyan-400 to-teal-700', card: 'from-cyan-50 dark:from-cyan-500/10', ring: 'ring-cyan-200 hover:ring-cyan-400 dark:ring-cyan-500/25', chip: 'bg-cyan-100 text-cyan-900 dark:bg-cyan-500/20 dark:text-cyan-100' },
  agriculture: { tile: 'from-lime-400 to-green-700', card: 'from-lime-50 dark:from-lime-500/10', ring: 'ring-lime-200 hover:ring-lime-400 dark:ring-lime-500/25', chip: 'bg-lime-100 text-lime-900 dark:bg-lime-500/20 dark:text-lime-100' },
  it: { tile: 'from-indigo-400 to-indigo-700', card: 'from-indigo-50 dark:from-indigo-500/10', ring: 'ring-indigo-200 hover:ring-indigo-400 dark:ring-indigo-500/25', chip: 'bg-indigo-100 text-indigo-900 dark:bg-indigo-500/20 dark:text-indigo-100' },
});
export const subjectLook = (code) => SUBJECT_LOOK[code] ?? SUBJECT_LOOK.it;

/** Questions each subject has in the exam's first stage; null when the page covers several exams. */
export function questionsInExam(exams = []) {
  if (exams.length !== 1) return null;
  const out = {};
  for (const s of exams[0].stages?.[0]?.sections ?? []) out[s.subject] = (out[s.subject] ?? 0) + s.questions;
  return out;
}
