// Copy for the fixed full-length model papers (/model-papers) and their section scores.
const t = (en, bn) => ({ en, bn });
const bnNum = (n) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d]);

export const MP = Object.freeze({
  title: { WBPSC_CLERKSHIP: t('WBPSC Clerkship model papers', 'WBPSC ক্লার্কশিপ মডেল প্রশ্নপত্র'), WBSETCL_OE: t('WBSETCL Office Executive model papers', 'WBSETCL অফিস এক্সিকিউটিভ মডেল প্রশ্নপত্র'), ASRB_T3_T4_IT: t('ASRB T-3 / T-4 Prelims model papers', 'ASRB T-3 / T-4 প্রিলিমস মডেল প্রশ্নপত্র'), ASRB_T3_T4_IT_MAINS: t('ASRB T-3 / T-4 Mains model papers (IT)', 'ASRB T-3 / T-4 মেইনস মডেল প্রশ্নপত্র (IT)') },
  intro: { WBPSC_CLERKSHIP: t(
    'Fifteen full papers in the real Part-I pattern, at three levels: start Easy, move to Exam level, then test yourself on Hard. Every student gets the same paper, so your rank is a fair comparison. Questions come from our checked bank, matched to the topic mix of the real Clerkship papers.',
    'আসল পার্ট-I ধাঁচে পনেরোটি পূর্ণ প্রশ্নপত্র, তিনটি স্তরে: সহজ দিয়ে শুরু করো, তারপর পরীক্ষার মান, শেষে কঠিন। সবাই একই প্রশ্নপত্র পায়, তাই তোমার র‍্যাঙ্ক ন্যায্য তুলনা। প্রশ্নগুলো আমাদের যাচাই করা প্রশ্নভান্ডার থেকে, আসল ক্লার্কশিপ প্রশ্নপত্রের টপিক-অনুপাত মেনে।',
  ),
  WBSETCL_OE: t(
    'Twenty-five full practice papers in the 2026 pattern, at three levels: start Easy, move to Exam level, then test yourself on Hard. These are our own practice questions, not past ones. The real papers of earlier years are on the exam page.',
    '২০২৬-এর ধাঁচে পঁচিশটি পূর্ণ অনুশীলন প্রশ্নপত্র, তিনটি স্তরে: সহজ দিয়ে শুরু করো, তারপর পরীক্ষার মান, শেষে কঠিন। এগুলো আমাদের নিজেদের অনুশীলনের প্রশ্ন, আগের বছরের প্রশ্ন নয়। আগের বছরের আসল প্রশ্নপত্র আছে পরীক্ষার পাতায়।',
  ),
  ASRB_T3_T4_IT: t(
    'Twenty-five full Prelims practice papers in the official pattern, at three levels: start Easy, move to Exam level, then test yourself on Hard. These are our own practice questions, not past ones; no official earlier paper was found. The syllabus gives no marks per chapter, so the mix inside each part is our choice.',
    'সরকারি ধাঁচে প্রিলিমসের পঁচিশটি পূর্ণ অনুশীলন প্রশ্নপত্র, তিনটি স্তরে: সহজ দিয়ে শুরু করো, তারপর পরীক্ষার মান, শেষে কঠিন। এগুলো আমাদের নিজেদের অনুশীলনের প্রশ্ন, আগের বছরের প্রশ্ন নয়; এই পরীক্ষার কোনো সরকারি পুরোনো প্রশ্নপত্র পাওয়া যায়নি। কোন অধ্যায় থেকে কত নম্বর, সিলেবাসে তা বলা নেই, তাই প্রতি বিভাগের ভেতরের ভাগ আমাদের ঠিক করা।',
  ),
  ASRB_T3_T4_IT_MAINS: t(
    'Twenty-five full Mains practice papers for the Information Technology group, at three levels: 300 marks each, and only the Mains marks decide the merit list. These are our own practice questions, not past ones; no official earlier paper was found. The syllabus gives no marks per unit, so we take 10 questions from each of its 10 units.',
    'তথ্যপ্রযুক্তি বিভাগের মেইনসের পঁচিশটি পূর্ণ অনুশীলন প্রশ্নপত্র, তিনটি স্তরে: প্রতিটি ৩০০ নম্বরের, আর মেধা তালিকা হয় শুধু মেইনসের নম্বরে। এগুলো আমাদের নিজেদের অনুশীলনের প্রশ্ন, আগের বছরের প্রশ্ন নয়; এই পরীক্ষার কোনো সরকারি পুরোনো প্রশ্নপত্র পাওয়া যায়নি। কোন ইউনিট থেকে কত নম্বর, সিলেবাসে তা বলা নেই, তাই ১০টি ইউনিটের প্রতিটি থেকে ১০টি করে প্রশ্ন নেওয়া হয়েছে।',
  ) },
  // Exams whose real papers are on the site.
  hasRealPapers: ['WBSETCL_OE'],
  examPicker: t('Choose your exam', 'তোমার পরীক্ষা বাছো'),
  realPapers: t('See the real papers', 'আসল প্রশ্নপত্র দেখো'),
  pattern: t('Exam pattern', 'পরীক্ষার ধাঁচ'),
  patternLine: (q, min, neg, pos = 1) => t(`${q} questions · ${min} minutes · +${pos} for a right answer, −${neg} for a wrong one`, `${bnNum(q)}টি প্রশ্ন · ${bnNum(min)} মিনিট · সঠিক উত্তরে +${bnNum(pos)}, ভুলে −${bnNum(neg)}`),
  sectionCount: (n) => t(`${n} questions`, `${bnNum(n)}টি প্রশ্ন`),
  // The pass mark some exams set inside a section.
  minimum: (n) => t(`minimum ${n} marks`, `ন্যূনতম ${bnNum(n)} নম্বর`),
  minimumMet: (n) => t(`✓ Minimum ${n} reached`, `✓ ন্যূনতম ${bnNum(n)} পেয়েছ`),
  minimumMissed: (n) => t(`✗ Below the minimum of ${n}`, `✗ ন্যূনতম ${bnNum(n)}-এর নিচে`),
  realExam: (min) => t(`Like the real exam, the clock does not stop once you start. Keep ${min} minutes free.`, `আসল পরীক্ষার মতো, শুরু করলে ঘড়ি থামে না। ${bnNum(min)} মিনিট সময় হাতে রেখে শুরু করো।`),
  start: t('Start paper', 'প্রশ্নপত্র শুরু করো'),
  again: t('Take again', 'আবার দাও'),
  starting: t('Starting…', 'শুরু হচ্ছে…'),
  best: (score, max) => t(`Best: ${score} / ${max}`, `সেরা: ${bnNum(score)} / ${bnNum(max)}`),
  attempts: (n) => t(n === 1 ? '1 attempt' : `${n} attempts`, `${bnNum(n)} বার দেওয়া`),
  report: t('See report', 'রিপোর্ট দেখো'),
  unavailable: t('Being updated', 'হালনাগাদ চলছে'),
  signIn: t('Sign in to take a paper', 'প্রশ্নপত্র দিতে সাইন ইন করো'),
  language: t('Question language', 'প্রশ্নের ভাষা'),
  failed: t('Could not start the paper. Please try again.', 'প্রশ্নপত্র শুরু করা গেল না। আবার চেষ্টা করো।'),
  empty: t('Model papers are not available right now.', 'এখন মডেল প্রশ্নপত্র পাওয়া যাচ্ছে না।'),
  allLevels: t('All', 'সব'),
  levelFilter: t('Paper level', 'প্রশ্নপত্রের স্তর'),
  // Results page: marks per section of a full paper.
  sections: t('Section scores', 'বিভাগভিত্তিক নম্বর'),
  sectionLine: (c, w, s) => t(`${c} right · ${w} wrong · ${s} skipped`, `${bnNum(c)} সঠিক · ${bnNum(w)} ভুল · ${bnNum(s)} ছাড়া`),
  menu: t('Model papers', 'মডেল প্রশ্নপত্র'),
  menuSub: t('90 full papers: Clerkship, WBSETCL, ASRB · easy to hard', '৯০টি পূর্ণ প্রশ্নপত্র: ক্লার্কশিপ, WBSETCL, ASRB · সহজ থেকে কঠিন'),
});
