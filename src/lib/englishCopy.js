/**
 * UI strings for the English module (/english). Lesson content itself comes from the API in Bengali with English
 * examples; these are only the labels around it. Plan: EDTECH_BE/docs/ENGLISH_LEARNING_ROADMAP.md.
 */
import { bnNum } from './bookCopy';

const t = (en, bn) => Object.freeze({ en, bn });

export const englishPaths = {
  home: () => '/english',
  book: () => '/english/book',
  chapter: (id) => `/english/book/${id}`,
  part: (partId) => `/english/book/${partId.slice(0, 5)}/${partId}`,
};

export const EN = Object.freeze({
  // Navigation
  nav: t('English: from zero', 'ইংরেজি শেখো'),
  navSub: t('From the alphabet to exam writing, explained in Bengali', 'বর্ণমালা থেকে পরীক্ষার লেখা পর্যন্ত, বাংলায় বুঝে'),

  // English home
  homeTitle: t('Learn English', 'ইংরেজি শেখো'),
  homeSub: t('Start from zero. Every rule is explained in Bengali, with examples from daily life. Go at your own pace: nothing is locked.', 'একদম শূন্য থেকে শুরু। প্রতিটি নিয়ম বাংলায় বোঝানো, রোজকার জীবনের উদাহরণসহ। নিজের গতিতে পড়ো: কিছুই বন্ধ নেই।'),
  bookCard: t('English Book', 'ইংরেজি বই'),
  bookCardSub: t('7 levels: from letters and sounds to précis, reports and translation', '৭টি লেভেল: অক্ষর আর উচ্চারণ থেকে précis, report আর অনুবাদ পর্যন্ত'),
  writeCard: t('Sentence Builder', 'বাক্য গঠন অনুশীলন'),
  writeCardSub: t('Write a sentence and get your mistakes explained in Bengali', 'নিজে বাক্য লেখো, ভুলগুলো বাংলায় বুঝিয়ে দেওয়া হবে'),
  speakCard: t('Spoken English', 'স্পোকেন ইংলিশ'),
  speakCardSub: t('Everyday conversations, role-play and listening practice', 'রোজকার কথোপকথন, রোল-প্লে আর শোনার অনুশীলন'),
  comingSoon: t('Coming soon', 'শীঘ্রই আসছে'),
  continueTitle: t('Continue learning', 'যেখানে থেমেছিলে'),
  continueCta: t('Continue', 'পড়া চালিয়ে যাও'),
  startTitle: t('Start here', 'এখান থেকে শুরু করো'),
  startHint: t('New to English? Begin with the first lesson. You can open any chapter whenever you like.', 'ইংরেজি একদম নতুন? প্রথম পাঠ থেকে শুরু করো। যেকোনো অধ্যায় যখন খুশি খুলতে পারো।'),
  startCta: t('Start the first lesson', 'প্রথম পাঠ শুরু করো'),
  openBook: t('Open the book', 'বইটি খোলো'),
  noContentYet: t('Lessons are being written. The table of contents is ready; chapters appear here as they are published.', 'পাঠগুলো লেখা চলছে। সূচিপত্র তৈরি; প্রতিটি অধ্যায় প্রকাশ হলেই এখানে দেখা যাবে।'),
  partsDone: (done, total) => t(`${done} of ${total} lessons done`, `${bnNum(total)}টি পাঠের মধ্যে ${bnNum(done)}টি শেষ`),
  percentDone: (p) => t(`${p}% done`, `${bnNum(p)}% শেষ`),
  signInToSave: t('Sign in to keep your progress on every device. Without signing in, it is saved on this device only.', 'সব ডিভাইসে অগ্রগতি রাখতে লগইন করো। লগইন না করলে শুধু এই ডিভাইসে থাকবে।'),

  // Book home
  bookTitle: t('English Book', 'ইংরেজি বই'),
  bookSub: t('Follow the suggested order, or jump to any chapter. Each chapter is split into short lessons.', 'প্রস্তাবিত ক্রমে পড়ো, অথবা যেকোনো অধ্যায়ে চলে যাও। প্রতিটি অধ্যায় ছোট ছোট পাঠে ভাগ করা।'),
  suggestedNext: t('Suggested next lesson', 'পরের প্রস্তাবিত পাঠ'),
  allDone: t('You have completed every published lesson. New chapters are added regularly.', 'প্রকাশিত সব পাঠ শেষ! নতুন অধ্যায় নিয়মিত যোগ হচ্ছে।'),
  level: (n) => t(`Level ${n}`, `লেভেল ${bnNum(n)}`),
  chapterNo: (id) => t(`Chapter ${id}`, `অধ্যায় ${id}`),
  chaptersReady: (ready, total) => t(`${ready} of ${total} chapters ready`, `${bnNum(total)}টি অধ্যায়ের ${bnNum(ready)}টি তৈরি`),
  lessons: (n) => t(`${n} lessons`, `${bnNum(n)}টি পাঠ`),
  minutes: (n) => t(`${n} min`, `${bnNum(n)} মিনিট`),
  search: t('Search chapters', 'অধ্যায় খোঁজো'),
  searchEmpty: t('No chapter matches.', 'কোনো অধ্যায় মেলেনি।'),
  examBadge: t('For exams', 'পরীক্ষার জন্য'),
  draftBadge: t('Draft', 'খসড়া'),
  status: {
    soon: t('Coming soon', 'শীঘ্রই আসছে'),
    not_started: t('Not started', 'শুরু হয়নি'),
    reading: t('In progress', 'চলছে'),
    done: t('Done', 'শেষ'),
  },

  // Chapter overview
  backToBook: t('English Book', 'ইংরেজি বই'),
  readFirst: t('Helpful to read first', 'আগে পড়ে নিলে সুবিধা হবে'),
  readFirstHint: t('A suggestion only: you can start this chapter now.', 'এটা শুধু পরামর্শ: চাইলে এখনই এই অধ্যায় শুরু করতে পারো।'),
  partsTitle: t('Lessons in this chapter', 'এই অধ্যায়ের পাঠ'),
  startChapter: t('Start this chapter', 'অধ্যায় শুরু করো'),
  continueChapter: t('Continue this chapter', 'অধ্যায় চালিয়ে যাও'),
  reviewChapter: t('Read again from the start', 'আবার শুরু থেকে পড়ো'),
  examPractice: t('Exam practice on this topic', 'এই বিষয়ে পরীক্ষার অনুশীলন'),
  examPracticeHint: t('Exam-style lessons and questions for the same topic', 'একই বিষয়ের পরীক্ষা-মানের পাঠ ও প্রশ্ন'),
  chapterSoon: t('This chapter is being written. You can read the other chapters meanwhile.', 'এই অধ্যায়টি লেখা চলছে। ততক্ষণ অন্য অধ্যায়গুলো পড়তে পারো।'),
  previousChapter: t('Previous chapter', 'আগের অধ্যায়'),
  nextChapter: t('Next chapter', 'পরের অধ্যায়'),
  notFound: t('This chapter does not exist.', 'এই অধ্যায়টি পাওয়া যায়নি।'),

  // Part reader
  partOf: (n, of) => t(`Lesson ${n} of ${of}`, `পাঠ ${bnNum(n)} / ${bnNum(of)}`),
  partNotFound: t('This lesson is not available yet.', 'এই পাঠটি এখনো পাওয়া যাচ্ছে না।'),
  sections: {
    learn: t('What will we learn?', 'কী শিখব?'),
    why: t('Why does it matter?', 'কেন দরকার?'),
    concept: t('The idea, in Bengali', 'বাংলায় ধারণা'),
    explain: t('Explained in detail', 'বিস্তারিত ব্যাখ্যা'),
    rules: t('Rules and formulas', 'নিয়ম ও সূত্র'),
    examples: t('Step-by-step examples', 'ধাপে ধাপে উদাহরণ'),
    translate: t('From Bengali to English', 'বাংলা থেকে ইংরেজি'),
    rightWrong: t('Right or wrong?', 'ঠিক বনাম ভুল'),
    mistakes: t('Mistakes Bengali students often make', 'বাঙালি ছাত্রছাত্রীদের সাধারণ ভুল'),
    realLife: t('In real life', 'বাস্তব জীবনে'),
    revision: t('Quick revision', 'এক নজরে রিভিশন'),
    practice: t('Practice', 'অনুশীলন'),
  },
  literal: t('Word by word (wrong)', 'শব্দে শব্দে (ভুল)'),
  natural: t('Correct English', 'সঠিক ইংরেজি'),
  wrongLabel: t('Wrong', 'ভুল'),
  rightLabel: t('Right', 'ঠিক'),
  whyLabel: t('Why', 'কেন'),
  contents: t('Lessons in this chapter', 'এই অধ্যায়ের পাঠ'),
  jumpToRevision: t('Quick revision', 'এক নজরে রিভিশন'),
  bookmark: t('Bookmark', 'বুকমার্ক করো'),
  bookmarked: t('Bookmarked', 'বুকমার্ক করা আছে'),
  markDone: t('Mark as completed', 'পাঠ শেষ হয়েছে'),
  markedDone: t('Completed ✓ (tap to undo)', 'শেষ হয়েছে ✓ (বাতিল করতে চাপো)'),
  previous: t('Previous lesson', 'আগের পাঠ'),
  next: t('Next lesson', 'পরের পাঠ'),
  practiceCount: (n) => t(`${n} practice questions are ready for this lesson.`, `এই পাঠের জন্য ${bnNum(n)}টি অনুশীলনের প্রশ্ন তৈরি।`),
  practiceSoon: t('The practice test for each lesson (and the revision test across lessons) is being built next.', 'প্রতিটি পাঠের অনুশীলন পরীক্ষা (আর আগের পাঠ মিলিয়ে রিভিশন পরীক্ষা) এর পরেই তৈরি হচ্ছে।'),
  draftNotice: t('Draft: not yet reviewed. Only visible in preview.', 'খসড়া: এখনো যাচাই হয়নি। শুধু প্রিভিউতে দেখা যায়।'),
});
