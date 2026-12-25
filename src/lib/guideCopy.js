// The study buddy on the Learn page (components/learn/SubjectGuide.jsx): one character per subject with a greeting
// and short study tips. Tips are general study advice, not facts, so they never need a source.
const t = (en, bn) => ({ en, bn });

export const GUIDE = {
  hi: (name) => (name ? t(`Hi ${name}! 👋`, `হাই ${name}! 👋`) : t('Hi! 👋', 'হাই! 👋')),
  iAm: (subject) => t(`I'm your ${subject.en} study buddy.`, `আমি তোমার ${subject.bn} পড়ার সঙ্গী।`),
  nextTip: t('Another tip', 'আরেকটা টিপ'),
  listen: t('Listen', 'শোনো'),
  voiceLater: t('My voice is getting ready, try again in a moment.', 'কণ্ঠ তৈরি হচ্ছে, একটু পরে আবার চাপো।'),
  buddy: (subject) => t(`${subject.en} study buddy`, `${subject.bn} পড়ার সঙ্গী`),
};

export const GUIDE_TIPS = {
  quant: [
    t('Solve a few sums by hand every day: doing beats watching.', 'প্রতিদিন অল্প হলেও নিজে হাতে অঙ্ক কষো। দেখে বোঝার চেয়ে নিজে করা অনেক বেশি মনে থাকে।'),
    t('Percentage, profit and loss, and ratio are linked. Master percentage first.', 'শতকরা, লাভ-ক্ষতি আর অনুপাত একে অপরের সঙ্গে জড়িয়ে আছে। আগে শতকরা পাকা করো।'),
    t('Redo the sum you got wrong, without looking at the answer.', 'যে অঙ্কটা ভুল হয়েছিল, উত্তর না দেখে আবার করো। সেটাই সবচেয়ে ভালো অনুশীলন।'),
    t('Practise with a timer: in the exam, speed scores too.', 'সময় ধরে অনুশীলন করো। পরীক্ষায় গতিও নম্বর আনে।'),
  ],
  english: [
    t('Learn five new words a day and make a sentence with each.', 'রোজ পাঁচটা নতুন শব্দ শেখো, আর প্রতিটা দিয়ে একটা করে বাক্য বানাও।'),
    t('Check that the subject and the verb agree: this one rule stops many mistakes.', 'কর্তা আর ক্রিয়ার মিল ঠিক আছে কি না দেখো। এই একটা নিয়ম অনেক ভুল আটকায়।'),
    t('Read a short part of an English newspaper aloud every day.', 'ইংরেজি খবরের কাগজের একটা ছোট অংশ রোজ জোরে জোরে পড়ো।'),
    t('Write down the sentences you got wrong and read them again once a week.', 'ভুল হওয়া বাক্যগুলো খাতায় লিখে রাখো, সপ্তাহে একবার আবার পড়ো।'),
  ],
  reasoning: [
    t("Put the question's facts into a small diagram or table first, then look for the answer.", 'প্রশ্নের তথ্যগুলো আগে একটা ছোট ছবি বা ছকে সাজিয়ে নাও, তারপর উত্তর খোঁজো।'),
    t('In a number series, look at the differences between neighbours: most rules hide there.', 'সংখ্যার সারিতে পাশাপাশি দুটো সংখ্যার পার্থক্য দেখো। বেশিরভাগ নিয়ম সেখানেই লুকিয়ে থাকে।'),
    t('Checking the options backwards is a good trick too.', 'অপশনগুলো দিয়ে উল্টো দিক থেকে মিলিয়ে দেখাও একটা ভালো কৌশল।'),
    t('Stuck? Move on, and come back at the end.', 'আটকে গেলে প্রশ্নটা ছেড়ে এগিয়ে যাও, শেষে ফিরে এসো।'),
  ],
  gs: [
    t('The next day, ask yourself two questions on what you read.', 'যা পড়লে, পরের দিন নিজেকে তার উপর দুটো প্রশ্ন করো। মনে রাখার সহজ উপায়।'),
    t('Write dates and events together on a small timeline.', 'সাল আর ঘটনা একসঙ্গে একটা ছোট সময়রেখায় লিখে রাখো।'),
    t('Study rivers, states and places on a map: they stay longer.', 'মানচিত্র দেখে নদী, রাজ্য আর জায়গা মিলিয়ে পড়ো। অনেক দিন মনে থাকে।'),
    t('Read a little news every day, especially about West Bengal.', 'রোজ অল্প করে খবর পড়ো, বিশেষ করে পশ্চিমবঙ্গের খবর।'),
  ],
};
