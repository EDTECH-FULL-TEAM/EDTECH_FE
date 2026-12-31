/** Copy for the exam roadmap page (/roadmap/:examCode) and the links to it. */
const t = (en, bn) => ({ en, bn });
const bnNum = (n) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d]);
/** Marks can be below zero: a real minus sign, in both languages. */
const both = (n) => { const s = String(n).replace('-', '−'); return [s, bnNum(s)]; };

/** Exams that have a roadmap (backend db/roadmaps), by category for the exam page. */
export const ROADMAP_OF_CATEGORY = Object.freeze({ WBSETCL: 'WBSETCL_OE', ASRB: 'ASRB_T3_T4_IT' });
export const hasRoadmap = (examCode) => Object.values(ROADMAP_OF_CATEGORY).includes(examCode);
export const roadmapPath = (examCode) => `/roadmap/${examCode}`;

export const RM = Object.freeze({
  title: t('Your roadmap', 'তোমার রোডম্যাপ'),
  sub: t('What to study first, what next, and when to take a mock.', 'কোনটা আগে পড়বে, কোনটা পরে, আর মক কখন দেবে।'),
  ours: t(
    'No board publishes a study order, so this one is our advice. Nothing is locked: open any chapter or paper whenever you like.',
    'কোনো বোর্ড পড়ার ক্রম জানায় না, তাই এই ক্রমটা আমাদের পরামর্শ। কিছুই আটকানো নেই: যেকোনো অধ্যায় বা প্রশ্নপত্র যখন খুশি খুলতে পারো।',
  ),
  otherExam: t('The other exam', 'অন্য পরীক্ষা'),
  signIn: t('Sign in to see your own progress on this road.', 'এই পথে তুমি কতটা এগিয়েছ দেখতে সাইন ইন করো।'),
  signInBtn: t('Sign in', 'সাইন ইন'),

  nextTitle: t('Study this now', 'এখন এটা পড়ো'),
  dailyTitle: t('And a little for Mains', 'আর মেইনসের জন্য একটু'),
  allReady: t('Every chapter is ready. Keep revising, and take a full paper every week.', 'সব অধ্যায় তৈরি। রিভিশন চালিয়ে যাও, আর সপ্তাহে একটা পুরো প্রশ্নপত্র দাও।'),
  read: t('Read', 'পড়ো'),
  practise: t('Practise', 'অনুশীলন'),
  questions: (n) => t(`${n} questions`, `${bnNum(n)}টি প্রশ্ন`),

  dueTitle: t('Revision', 'রিভিশন'),
  due: (n) => t(`${n} ${n === 1 ? 'question is' : 'questions are'} due today`, `আজ ${bnNum(n)}টি প্রশ্ন রিভিশন বাকি`),
  dueNone: t('Nothing is due today.', 'আজ রিভিশনের কিছু বাকি নেই।'),
  dueBtn: t('Revise now', 'রিভিশন করো'),
  weakTitle: t('Weak chapters', 'দুর্বল অধ্যায়'),
  weakNone: t('No weak chapter so far. One shows here when more than half your answers in it are wrong.', 'এখনো কোনো দুর্বল অধ্যায় নেই। কোনো অধ্যায়ে অর্ধেকের বেশি উত্তর ভুল হলে এখানে দেখাবে।'),
  accuracy: (p) => t(`${p}% right`, `${bnNum(p)}% ঠিক`),

  steps: t('The road, step by step', 'ধাপে ধাপে পথ'),
  step: (n) => t(`Step ${n}`, `ধাপ ${bnNum(n)}`),
  daily: t('Every day', 'রোজ'),
  here: t('You are here', 'তুমি এখানে'),
  done: t('Done', 'শেষ'),
  ready: (a, b) => t(`${a} of ${b} chapters ready`, `${bnNum(b)}টির মধ্যে ${bnNum(a)}টি অধ্যায় তৈরি`),
  chapters: (n) => t(`${n} chapters`, `${bnNum(n)}টি অধ্যায়`),
  readyMeans: t(
    'A chapter is ready when its score passes 50: about 15 answers, most of them right. After that, revision keeps it fresh.',
    'কোনো অধ্যায়ে স্কোর ৫০ পেরোলে সেটা তৈরি ধরা হয়: মোটামুটি ১৫টি উত্তর, যার বেশির ভাগ ঠিক। তারপর রিভিশন সেটা মনে রাখাবে।',
  ),

  mocks: t('Full papers', 'পুরো প্রশ্নপত্র'),
  facts: (q, m) => t(`${q} questions · ${m} minutes`, `${bnNum(q)}টি প্রশ্ন · ${bnNum(m)} মিনিট`),
  taken: (a, b) => t(`${a} of ${b} taken`, `${bnNum(b)}টির মধ্যে ${bnNum(a)}টি দেওয়া`),
  why: {
    first: t('Your first full paper. Start with an easy one, to learn the clock and the pattern.', 'তোমার প্রথম পুরো প্রশ্নপত্র। সহজ একটা দিয়ে শুরু করো, ঘড়ি আর ধাঁচ চেনার জন্য।'),
    easy_again: t('Your last easy paper was under 50%. Fix the weak parts below, then take one more easy one.', 'শেষ সহজ প্রশ্নপত্রে ৫০%-এর কম পেয়েছ। নিচের দুর্বল জায়গাগুলো ঠিক করে আরেকটা সহজ প্রশ্নপত্র দাও।'),
    easy_done: t('You got 50% or more on an easy paper. Now try the exam level.', 'সহজ প্রশ্নপত্রে ৫০% বা তার বেশি পেয়েছ। এবার পরীক্ষার মানেরটা দাও।'),
    weekly: t('One exam-level paper a week. Hard ones come after three scores of 60% or more in a row, close to each other.', 'সপ্তাহে একটা করে পরীক্ষার মানের প্রশ্নপত্র। পরপর তিনটিতে ৬০% বা তার বেশি পেলে, আর নম্বর কাছাকাছি থাকলে, কঠিনটা দেবে।'),
    steady: t('Your last three exam-level scores are steady, all 60% or more. Time for a hard paper.', 'পরীক্ষার মানের শেষ তিনটি প্রশ্নপত্রেই ৬০% বা তার বেশি, নম্বরও কাছাকাছি। এবার কঠিন একটা দাও।'),
  },
  whenNow: t('Take it now', 'এখনই দাও'),
  whenDays: (n) => t(`Best in ${n} ${n === 1 ? 'day' : 'days'}`, `${bnNum(n)} দিন পরে দিলে ভালো`),
  whenChapters: (a, b) => t(`Best after ${b} chapters are ready; ${a} so far`, `${bnNum(b)}টি অধ্যায় তৈরি হলে দিলে ভালো; এখন হয়েছে ${bnNum(a)}টি`),
  openPapers: t('Go to the model papers', 'মডেল প্রশ্নপত্রে যাও'),
  noPaper: t('No paper of this level is open right now.', 'এই স্তরের কোনো প্রশ্নপত্র এখন খোলা নেই।'),
  readiness: t('How ready are you?', 'তুমি কতটা তৈরি?'),
  readinessFrom: (n) => t(`Average of your last ${n === 1 ? 'paper' : `${n} papers`}`, n === 1 ? 'তোমার শেষ প্রশ্নপত্র থেকে' : `তোমার শেষ ${bnNum(n)}টি প্রশ্নপত্রের গড়`),
  readinessNone: t('Take a full paper to see your marks in each part here.', 'একটা পুরো প্রশ্নপত্র দিলে এখানে প্রতি বিভাগের নম্বর দেখতে পাবে।'),
  counted: t('A paper with less than a quarter of its questions answered is not counted.', 'যে প্রশ্নপত্রে সিকিভাগেরও কম প্রশ্নের উত্তর দিয়েছ, সেটা হিসাবে ধরা হয় না।'),
  part: t('Part', 'বিভাগ'),
  average: t('Average', 'গড়'),
  minimum: t('Must get', 'পেতেই হবে'),
  outOf: (a, b) => { const [ae, ab] = both(a); const [be, bb] = both(b); return t(`${ae} / ${be}`, `${ab} / ${bb}`); },
  reached: (min, a, n) => t(`${min}: reached in ${a} of ${n}`, `${bnNum(min)}: ${bnNum(n)}টির মধ্যে ${bnNum(a)}টিতে পেয়েছ`),
  weakUnits: t('Chapters with the fewest right answers', 'যে অধ্যায়গুলোয় সবচেয়ে কম উত্তর ঠিক হয়েছে'),
  unitLine: (c, n) => t(`${c} of ${n} right`, `${bnNum(n)}টির মধ্যে ${bnNum(c)}টি ঠিক`),
  recent: t('Your latest papers', 'তোমার শেষ প্রশ্নপত্র'),
  official: t('What the board says about minimum marks', 'ন্যূনতম নম্বর নিয়ে বোর্ড যা বলেছে'),
  source: t('Official notification', 'সরকারি বিজ্ঞপ্তি'),
  noCutoff: t('No cut-off is shown, because none is announced before the exam.', 'কাট-অফ দেখানো হয় না, কারণ পরীক্ষার আগে তা ঘোষণা হয় না।'),

  tileTitle: t('What should I study first?', 'কোনটা আগে পড়ব?'),
  tileSub: t('Your roadmap: chapters in order, weak spots, and when to take a mock', 'তোমার রোডম্যাপ: পরপর অধ্যায়, দুর্বল জায়গা, আর মক দেওয়ার সময়'),
  open: t('Open the roadmap', 'রোডম্যাপ খোলো'),
});
