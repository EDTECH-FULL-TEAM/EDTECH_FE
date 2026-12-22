import { BOOK_FOR_CARD, bnNum } from './bookCopy';

/**
 * India Knowledge Hub ("ভারত জানো", /learn/gk/india): words and paths. Content is Bengali-first (owner decision
 * of 2026-12-22); English shows where it exists. Plan: EDTECH_BE/docs/INDIA_KNOWLEDGE_HUB_ROADMAP.md.
 */
const t = (en, bn) => ({ en, bn });
const N = (n) => t(String(n), bnNum(n));

export const INDIA_PATH = '/learn/gk/india';
export const GK_REVISION = '/learn/gk/revision';
const slug = (id) => id.replace(/_/g, '-');
/** URL segment back to an id ("west-bengal" -> "west_bengal"). */
export const idFromSlug = (s = '') => s.replace(/-/g, '_');
export const indiaPaths = Object.freeze({
  home: () => INDIA_PATH,
  section: (section) => `${INDIA_PATH}/${slug(section)}`,
  entity: (section, id) => `${INDIA_PATH}/${slug(section)}/${slug(id)}`,
});
export const progressKey = (section, id) => `${section}:${id}`;

/** Study book -> the GK card whose pages hold it (inverse of BOOK_FOR_CARD). */
export const CARD_FOR_BOOK = Object.freeze(Object.fromEntries(Object.entries(BOOK_FOR_CARD).map(([cardCode, book]) => [book, cardCode])));

export const IN = Object.freeze({
  title: t('India Knowledge Hub', 'ভারত জানো'),
  tagline: t('See · Understand · Remember · Practise · Revise', 'দেখো · বোঝো · মনে রাখো · অনুশীলন করো · ঝালিয়ে নাও'),
  heroSub: t(
    'India through maps, tables and short notes: states, rivers, mountains, minerals, defence, space and more. Every fact comes with its official source.',
    'মানচিত্র, ছক আর ছোট ব্যাখ্যায় ভারতকে জানো: রাজ্য, নদী, পর্বত, খনিজ, প্রতিরক্ষা, মহাকাশ ও আরও অনেক কিছু। প্রতিটি তথ্যের সঙ্গে তার সরকারি উৎস।',
  ),
  stats: (sections, live, entities) => [
    { value: N(sections), label: t('sections', 'বিভাগ') },
    { value: N(live), label: t('open now', 'চালু') },
    { value: N(entities), label: t('topics', 'বিষয়') },
  ],
  open: t('Open', 'খোলো'),
  soon: t('Coming soon', 'শীঘ্রই আসছে'),
  liveCount: (n) => t(`${n} topics`, `${bnNum(n)}টি বিষয়`),
  continueTitle: t('Continue learning', 'যেখানে ছিলে'),
  quickTitle: t('Quick learning', 'দ্রুত শেখা'),
  mapQuiz: t('Map quiz', 'মানচিত্র কুইজ'),
  mapQuizSub: t('Find states, rivers and parks on the map', 'মানচিত্রে রাজ্য, নদী, উদ্যান খুঁজে বের করো'),
  practiseGeo: t('Practise geography', 'ভূগোল অনুশীলন'),
  practiseGeoSub: t('Questions from the GK bank with explanations', 'ব্যাখ্যাসহ প্রশ্ন, জিকে প্রশ্নভান্ডার থেকে'),
  revision: t('Revision centre', 'রিভিশন সেন্টার'),
  revisionSub: t('Daily GK, facts due, bookmarks, mistakes', 'দৈনিক জিকে, বাকি তথ্য, বুকমার্ক ও ভুলের খাতা'),
  seeAll: t('See the whole hub', 'পুরো ভারত জানো দেখো'),
  teaserTitle: t('India Knowledge Hub', 'ভারত জানো'),
  teaserSub: t('A visual atlas of India for exams: open one topic, see it, learn it, test it.', 'পরীক্ষার জন্য ভারতের ছবিসহ অ্যাটলাস: একটি বিষয় খোলো, দেখো, শেখো, যাচাই করো।'),
  studied: (n, of) => t(`${n} of ${of} studied`, `${bnNum(of)}টির মধ্যে ${bnNum(n)}টি পড়া হয়েছে`),
  signInForProgress: t('Sign in to keep track of what you have studied on every device.', 'কোনটা পড়া হল তা সব ডিভাইসে রাখতে সাইন ইন করো।'),
  // Section page
  search: t('Search', 'খুঁজুন'),
  searchPlaceholder: t('Type a name…', 'নাম লিখুন…'),
  all: t('All', 'সব'),
  noMatch: t('Nothing matches this search.', 'এই নামে কিছু পাওয়া গেল না।'),
  emptyTitle: t('This section is being written', 'এই বিভাগটি লেখা চলছে'),
  emptySub: t('Every fact is checked against an official source before it is published. Meanwhile, read the book chapter or practise.', 'প্রতিটি তথ্য সরকারি উৎসের সঙ্গে মিলিয়ে তবেই প্রকাশ হয়। ততক্ষণ বইয়ের অধ্যায় পড়ো বা অনুশীলন করো।'),
  readBook: t('Read in the book', 'বইয়ে পড়ো'),
  practise: t('Practise', 'অনুশীলন করো'),
  backToHub: t('India Knowledge Hub', 'ভারত জানো'),
  // Entity page
  levelLabel: t('How deep', 'কতটা গভীরে'),
  levels: [
    { level: 1, label: t('Basics', 'শুরু'), hint: t('Basic understanding', 'মৌলিক ধারণা') },
    { level: 2, label: t('Exam', 'পরীক্ষা'), hint: t('Important exam facts', 'পরীক্ষার গুরুত্বপূর্ণ তথ্য') },
    { level: 3, label: t('Advanced', 'গভীরে'), hint: t('For WBCS and higher exams', 'WBCS ও উচ্চতর পরীক্ষার জন্য') },
  ],
  expandAll: t('Open all', 'সব খোলো'),
  keyFactLegend: t('★ must-know fact', '★ চিহ্ন: অবশ্যই মনে রাখার তথ্য'),
  collapseAll: t('Close all', 'সব বন্ধ করো'),
  markStudied: t('Mark as studied', 'পড়া হয়েছে'),
  studiedDone: t('Studied', 'পড়া হয়েছে ✓'),
  bookmark: t('Bookmark', 'বুকমার্ক'),
  bookmarked: t('Bookmarked', 'বুকমার্ক করা'),
  examTitle: t('Exam corner', 'পরীক্ষার কোণ'),
  traps: t('Common traps', 'যেখানে ভুল হয়'),
  memory: t('Memory trick', 'মনে রাখার কৌশল'),
  quick: t('Quick revision', 'এক নজরে ঝালিয়ে নাও'),
  linksTitle: t('Learn more here', 'আরও পড়ো'),
  factLinks: t('GK facts', 'জিকে তথ্য'),
  sourcesTitle: t('Sources', 'উৎস'),
  sourcesNote: t('Open to see each source and the exact words every fact was taken from.', 'খুললে প্রতিটি তথ্যের উৎস আর হুবহু উদ্ধৃতি দেখা যাবে।'),
  accessed: (d) => t(`read on ${d}`, `${d} তারিখে দেখা`),
  asOf: (v) => t(`as of ${v}`, `${bnNum(v)} অনুযায়ী`),
  figure: { final: t('final', 'চূড়ান্ত'), provisional: t('provisional', 'অস্থায়ী'), estimate: t('estimate', 'আনুমানিক'), advance_estimate: t('advance estimate', 'অগ্রিম আনুমানিক') },
  previous: t('Previous', 'আগের'),
  next: t('Next', 'পরের'),
  sourceRef: (n) => t(`Source ${n}`, `উৎস ${bnNum(n)}`),
  levelHidden: (n) => t(`${n} more at a deeper level`, `আরও ${bnNum(n)}টি তথ্য গভীর স্তরে`),
});

/** Kind labels for filters and chips. */
export const KIND = Object.freeze({
  state: t('State', 'রাজ্য'),
  union_territory: t('Union Territory', 'কেন্দ্রশাসিত অঞ্চল'),
  overview: t('Overview', 'সার্বিক'),
  topic: t('Topic', 'বিষয়'),
  river_system: t('River system', 'নদী ব্যবস্থা'),
  river: t('River', 'নদী'),
  lake: t('Lake', 'হ্রদ'),
  dam: t('Dam', 'বাঁধ'),
  waterfall: t('Waterfall', 'জলপ্রপাত'),
  range: t('Range', 'পর্বতশ্রেণি'),
  hills: t('Hills', 'পাহাড়'),
  peak: t('Peak', 'শৃঙ্গ'),
  pass: t('Pass', 'গিরিপথ'),
  plateau: t('Plateau', 'মালভূমি'),
  glacier: t('Glacier', 'হিমবাহ'),
  mineral: t('Mineral', 'খনিজ'),
  energy: t('Energy', 'শক্তি'),
  crop: t('Crop', 'ফসল'),
  soil: t('Soil', 'মৃত্তিকা'),
  climate: t('Climate', 'জলবায়ু'),
  national_park: t('National park', 'জাতীয় উদ্যান'),
  sanctuary: t('Sanctuary', 'অভয়ারণ্য'),
  biosphere: t('Biosphere reserve', 'বায়োস্ফিয়ার রিজার্ভ'),
  tiger_reserve: t('Tiger reserve', 'ব্যাঘ্র প্রকল্প'),
  ramsar: t('Ramsar site', 'রামসার এলাকা'),
  species: t('Species', 'প্রজাতি'),
  force: t('Force', 'বাহিনী'),
  agency: t('Agency', 'সংস্থা'),
  organisation: t('Organisation', 'সংস্থা'),
  centre: t('Centre', 'কেন্দ্র'),
  mission: t('Mission', 'অভিযান'),
  vehicle: t('Launch vehicle', 'উৎক্ষেপণ যান'),
  institution: t('Institution', 'প্রতিষ্ঠান'),
  scientist: t('Scientist', 'বিজ্ঞানী'),
  infrastructure: t('Infrastructure', 'পরিকাঠামো'),
  period: t('Period', 'যুগ'),
  body: t('Body', 'সংস্থা'),
  award: t('Award', 'পুরস্কার'),
});
