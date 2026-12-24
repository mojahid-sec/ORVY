import type {
  ListeningCategoryMeta,
  ListeningCategorySlug,
  ListeningDatasetPackage,
  ListeningPracticeMode,
} from '@/src/types/index.ts';

export const LISTENING_CATEGORIES: readonly ListeningCategoryMeta[] = [
  {
    slug: 'daily-conversations',
    name: 'Daily Conversations',
    banglaName: 'দৈনন্দিন কথোপকথন',
    description: 'Natural two-person exchanges in cafes, homes, and neighborhood errands.',
    order: 1,
  },
  {
    slug: 'everyday-english',
    name: 'Everyday English',
    banglaName: 'প্রতিদিনের ইংরেজি',
    description: 'Practical spoken English for buses, calls, schedules, and errands.',
    order: 2,
  },
  {
    slug: 'greetings-and-introductions',
    name: 'Greetings and Introductions',
    banglaName: 'অভিবাদন ও পরিচিতি',
    description: 'Polite ways to greet people, introduce yourself, and start conversations.',
    order: 3,
  },
  {
    slug: 'questions-and-answers',
    name: 'Questions and Answers',
    banglaName: 'প্রশ্ন ও উত্তর',
    description: 'Common everyday questions and clear, natural responses.',
    order: 4,
  },
  {
    slug: 'short-stories',
    name: 'Short Stories',
    banglaName: 'ছোট গল্প',
    description: 'Engaging short audio stories to build connected listening comprehension.',
    order: 5,
  },
  {
    slug: 'educational-conversations',
    name: 'Educational Conversations',
    banglaName: 'শিক্ষামূলক কথোপকথন',
    description: 'Discussions with teachers, study partners, and mentors.',
    order: 6,
  },
  {
    slug: 'academic-english',
    name: 'Academic English',
    banglaName: 'একাডেমিক ইংরেজি',
    description: 'Lecture-style explanations, arguments, and structured study concepts.',
    order: 7,
  },
  {
    slug: 'travel-and-shopping',
    name: 'Travel and Shopping',
    banglaName: 'ভ্রমণ ও কেনাকাটা',
    description: 'Tickets, prices, platforms, directions, and store conversations.',
    order: 8,
  },
  {
    slug: 'workplace-english',
    name: 'Workplace English',
    banglaName: 'কর্মক্ষেত্রের ইংরেজি',
    description: 'Professional calls, team updates, deadlines, and polite requests.',
    order: 9,
  },
  {
    slug: 'computer-science',
    name: 'Computer Science',
    banglaName: 'কম্পিউটার বিজ্ঞান',
    description: 'Computer fundamentals, operating systems, memory, and databases.',
    order: 10,
  },
  {
    slug: 'programming',
    name: 'Programming',
    banglaName: 'প্রোগ্রামিং',
    description: 'Core coding concepts, Python, OOP, HTML, CSS, and JavaScript.',
    order: 11,
  },
  {
    slug: 'networking',
    name: 'Networking',
    banglaName: 'নেটওয়ার্কিং',
    description: 'IP addressing, subnetting, routers, and packet delivery.',
    order: 12,
  },
  {
    slug: 'linux',
    name: 'Linux',
    banglaName: 'লিনাক্স',
    description: 'Command-line workflows, shell pipes, and Linux system habits.',
    order: 13,
  },
  {
    slug: 'cybersecurity',
    name: 'Cybersecurity',
    banglaName: 'সাইবার নিরাপত্তা',
    description: 'Secure software practices, password hashing, and threat awareness.',
    order: 14,
  },
  {
    slug: 'technology-and-science',
    name: 'Technology and Science',
    banglaName: 'প্রযুক্তি ও বিজ্ঞান',
    description: 'Weather science, modern tools, and everyday scientific phenomena.',
    order: 15,
  },
] as const;

export const LISTENING_CATEGORY_BY_SLUG: Record<
  ListeningCategorySlug,
  ListeningCategoryMeta
> = LISTENING_CATEGORIES.reduce(
  (acc, category) => {
    acc[category.slug] = category;
    return acc;
  },
  {} as Record<ListeningCategorySlug, ListeningCategoryMeta>
);

export const LISTENING_PRACTICE_MODE_META: Record<
  ListeningPracticeMode,
  { label: string; banglaLabel: string; description: string }
> = {
  listen_and_understand: {
    label: 'Listen & Understand',
    banglaLabel: 'শুনে বোঝা',
    description: 'Listen to a complete conversation or talk and answer comprehension questions.',
  },
  listen_and_choose: {
    label: 'Listen & Choose',
    banglaLabel: 'শুনে সঠিক উত্তর বাছাই',
    description: 'Hear a spoken sentence and select the matching answer from multiple choices.',
  },
  listen_and_fill_blank: {
    label: 'Listen & Fill in the Blanks',
    banglaLabel: 'শুনে শূন্যস্থান পূরণ',
    description: 'Listen to an English sentence and type the missing word you hear.',
  },
  listen_and_type: {
    label: 'Listen & Type',
    banglaLabel: 'শুনে বাক্য লেখা (ডিকটেশন)',
    description: 'Hear a full sentence and transcribe it accurately to practice spelling and punctuation.',
  },
  listen_and_identify: {
    label: 'Listen & Identify',
    banglaLabel: 'শুনে অর্থ বা প্রসঙ্গ শনাক্ত',
    description: 'Listen to a word or phrase and identify its true meaning or usage context.',
  },
};

export interface ListeningDatasetChunkDescriptor {
  id: string;
  label: string;
  loader: () => Promise<ListeningDatasetPackage>;
}

export const LISTENING_DATASET_CHUNKS: readonly ListeningDatasetChunkDescriptor[] = [
  {
    id: 'orvy-listening-chunk-01',
    label: 'Everyday Conversations, Greetings, Q&A, Short Stories, Travel & Education',
    loader: async () =>
      (await import('./chunks/listening_01_everyday_stories.json'))
        .default as unknown as ListeningDatasetPackage,
  },
  {
    id: 'orvy-listening-chunk-02',
    label: 'Academic, Workplace, Science & Everyday Dictation',
    loader: async () =>
      (await import('./chunks/listening_02_academic_workplace.json'))
        .default as unknown as ListeningDatasetPackage,
  },
  {
    id: 'orvy-listening-chunk-03',
    label: 'Technical English Listening (CS, Programming, Networking, Linux & Security)',
    loader: async () =>
      (await import('./chunks/listening_03_technical_english.json'))
        .default as unknown as ListeningDatasetPackage,
  },
];
