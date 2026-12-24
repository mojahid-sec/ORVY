import type {
  ReadingCategoryMeta,
  ReadingCategorySlug,
  ReadingDatasetPackage,
} from '@/src/types/index.ts';

export const READING_CATEGORIES: readonly ReadingCategoryMeta[] = [
  {
    slug: 'daily-life',
    name: 'Daily Life',
    banglaName: 'দৈনন্দিন জীবন',
    description: 'Practical everyday habits, routines, and personal well-being.',
    order: 1,
  },
  {
    slug: 'short-stories',
    name: 'Short Stories',
    banglaName: 'ছোট গল্প',
    description: 'Engaging short narratives for natural reading flow.',
    order: 2,
  },
  {
    slug: 'everyday-conversations',
    name: 'Everyday Conversations',
    banglaName: 'দৈনন্দিন কথোপকথন',
    description: 'Real-world dialogues for clinics, offices, travel, and daily errands.',
    order: 3,
  },
  {
    slug: 'education',
    name: 'Education',
    banglaName: 'শিক্ষা',
    description: 'Study methods, academic learning, and skill building.',
    order: 4,
  },
  {
    slug: 'science-and-technology',
    name: 'Science and Technology',
    banglaName: 'বিজ্ঞান ও প্রযুক্তি',
    description: 'Modern discoveries, clean energy, and applied science.',
    order: 5,
  },
  {
    slug: 'computer-science',
    name: 'Computer Science',
    banglaName: 'কম্পিউটার বিজ্ঞান',
    description: 'Core algorithms, data structures, and computing principles.',
    order: 6,
  },
  {
    slug: 'programming',
    name: 'Programming',
    banglaName: 'প্রোগ্রামিং',
    description: 'Readable software design, debugging, and engineering habits.',
    order: 7,
  },
  {
    slug: 'networking',
    name: 'Networking',
    banglaName: 'নেটওয়ার্কিং',
    description: 'DNS, TCP/IP, HTTPS, and how the modern internet communicates.',
    order: 8,
  },
  {
    slug: 'linux',
    name: 'Linux',
    banglaName: 'লিনাক্স',
    description: 'Shell fundamentals, file permissions, and open-source systems.',
    order: 9,
  },
  {
    slug: 'cybersecurity',
    name: 'Cybersecurity',
    banglaName: 'সাইবার নিরাপত্তা',
    description: 'Threat awareness, authentication, and safe digital practices.',
    order: 10,
  },
  {
    slug: 'career-and-professional-life',
    name: 'Career and Professional Life',
    banglaName: 'ক্যারিয়ার ও পেশাগত জীবন',
    description: 'Workplace communication, teamwork, and career growth.',
    order: 11,
  },
  {
    slug: 'general-knowledge',
    name: 'General Knowledge',
    banglaName: 'সাধারণ জ্ঞান',
    description: 'Environment, geography, culture, and global understanding.',
    order: 12,
  },
] as const;

export const READING_CATEGORY_BY_SLUG: Record<ReadingCategorySlug, ReadingCategoryMeta> =
  READING_CATEGORIES.reduce(
    (acc, category) => {
      acc[category.slug] = category;
      return acc;
    },
    {} as Record<ReadingCategorySlug, ReadingCategoryMeta>
  );

export interface ReadingDatasetChunkDescriptor {
  id: string;
  label: string;
  loader: () => Promise<ReadingDatasetPackage>;
}

export const READING_DATASET_CHUNKS: readonly ReadingDatasetChunkDescriptor[] = [
  {
    id: 'orvy-reading-chunk-01',
    label: 'Life, Stories, Conversation, Education, Science & General Knowledge',
    loader: async () =>
      (await import('./chunks/reading_01_life_learning.json'))
        .default as unknown as ReadingDatasetPackage,
  },
  {
    id: 'orvy-reading-chunk-02',
    label: 'Computer Science, Programming, Networking, Linux, Cybersecurity & Career',
    loader: async () =>
      (await import('./chunks/reading_02_tech_career.json'))
        .default as unknown as ReadingDatasetPackage,
  },
];
