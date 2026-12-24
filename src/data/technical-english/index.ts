import type { CategoryImportInput, VocabularyDatasetImportItem } from '@/src/types/index.ts';
import { TECHNICAL_CATEGORIES } from './categories.ts';

export * from './categories.ts';

export const ALL_TECHNICAL_CATEGORIES: readonly CategoryImportInput[] = TECHNICAL_CATEGORIES;

export interface TechnicalBatchDescriptor {
  batchId: string;
  label: string;
  recordCount: number;
  loader: () => Promise<VocabularyDatasetImportItem[]>;
}

export const TECHNICAL_BATCH_CHUNKS: readonly TechnicalBatchDescriptor[] = [
  {
    batchId: 'batch-01',
    label: 'Computer Fundamentals & Operating Systems',
    recordCount: 154,
    loader: async () =>
      ((await import('./batches/tech_batch_01.json')) as unknown as { default: VocabularyDatasetImportItem[] }).default,
  },
  {
    batchId: 'batch-02',
    label: 'Hardware & Electronics',
    recordCount: 138,
    loader: async () =>
      ((await import('./batches/tech_batch_02.json')) as unknown as { default: VocabularyDatasetImportItem[] }).default,
  },
  {
    batchId: 'batch-03',
    label: 'Programming Fundamentals & Algorithms',
    recordCount: 141,
    loader: async () =>
      ((await import('./batches/tech_batch_03.json')) as unknown as { default: VocabularyDatasetImportItem[] }).default,
  },
  {
    batchId: 'batch-04',
    label: 'Python Programming & Data Ecosystem',
    recordCount: 150,
    loader: async () =>
      ((await import('./batches/tech_batch_04.json')) as unknown as { default: VocabularyDatasetImportItem[] }).default,
  },
  {
    batchId: 'batch-05',
    label: 'C, C++, Java & OOP',
    recordCount: 104,
    loader: async () =>
      ((await import('./batches/tech_batch_05.json')) as unknown as { default: VocabularyDatasetImportItem[] }).default,
  },
  {
    batchId: 'batch-06',
    label: 'Web Development, JavaScript & TypeScript',
    recordCount: 122,
    loader: async () =>
      ((await import('./batches/tech_batch_06.json')) as unknown as { default: VocabularyDatasetImportItem[] }).default,
  },
  {
    batchId: 'batch-07',
    label: 'Networking & Internet Protocols',
    recordCount: 100,
    loader: async () =>
      ((await import('./batches/tech_batch_07.json')) as unknown as { default: VocabularyDatasetImportItem[] }).default,
  },
  {
    batchId: 'batch-08',
    label: 'Linux, Unix & Command Line',
    recordCount: 100,
    loader: async () =>
      ((await import('./batches/tech_batch_08.json')) as unknown as { default: VocabularyDatasetImportItem[] }).default,
  },
  {
    batchId: 'batch-09',
    label: 'Cybersecurity & Cryptography',
    recordCount: 100,
    loader: async () =>
      ((await import('./batches/tech_batch_09.json')) as unknown as { default: VocabularyDatasetImportItem[] }).default,
  },
  {
    batchId: 'batch-10',
    label: 'Databases, SQL & Data Engineering',
    recordCount: 100,
    loader: async () =>
      ((await import('./batches/tech_batch_10.json')) as unknown as { default: VocabularyDatasetImportItem[] }).default,
  },
  {
    batchId: 'batch-11',
    label: 'Software Engineering, Architecture & Git',
    recordCount: 100,
    loader: async () =>
      ((await import('./batches/tech_batch_11.json')) as unknown as { default: VocabularyDatasetImportItem[] }).default,
  },
  {
    batchId: 'batch-12',
    label: 'AI, Machine Learning & Cloud DevOps',
    recordCount: 100,
    loader: async () =>
      ((await import('./batches/tech_batch_12.json')) as unknown as { default: VocabularyDatasetImportItem[] }).default,
  },
  {
    batchId: 'batch-13',
    label: 'Mobile, Academic IT & Multi-Meaning Technical Terms',
    recordCount: 91,
    loader: async () =>
      ((await import('./batches/tech_batch_13.json')) as unknown as { default: VocabularyDatasetImportItem[] }).default,
  },
  {
    batchId: 'batch-14',
    label: 'Computer Architecture & CPU Internals',
    recordCount: 50,
    loader: async () =>
      ((await import('./batches/tech_batch_14.json')) as unknown as { default: VocabularyDatasetImportItem[] }).default,
  },
  {
    batchId: 'batch-15',
    label: 'Memory Hierarchy, Cache & Storage',
    recordCount: 50,
    loader: async () =>
      ((await import('./batches/tech_batch_15.json')) as unknown as { default: VocabularyDatasetImportItem[] }).default,
  },
  {
    batchId: 'batch-16',
    label: 'Digital Logic, Buses & Electronics',
    recordCount: 50,
    loader: async () =>
      ((await import('./batches/tech_batch_16.json')) as unknown as { default: VocabularyDatasetImportItem[] }).default,
  },
  {
    batchId: 'batch-17',
    label: 'Hardware Peripherals, Firmware & Embedded',
    recordCount: 50,
    loader: async () =>
      ((await import('./batches/tech_batch_17.json')) as unknown as { default: VocabularyDatasetImportItem[] }).default,
  },
  {
    batchId: 'batch-18',
    label: 'Programming Logic, Types & Data Structures',
    recordCount: 50,
    loader: async () =>
      ((await import('./batches/tech_batch_18.json')) as unknown as { default: VocabularyDatasetImportItem[] }).default,
  },
  {
    batchId: 'batch-19',
    label: 'Algorithms, Complexity & Concurrency',
    recordCount: 50,
    loader: async () =>
      ((await import('./batches/tech_batch_19.json')) as unknown as { default: VocabularyDatasetImportItem[] }).default,
  },
  {
    batchId: 'batch-20',
    label: 'Python OOP, Typing & Async Ecosystem',
    recordCount: 50,
    loader: async () =>
      ((await import('./batches/tech_batch_20.json')) as unknown as { default: VocabularyDatasetImportItem[] }).default,
  },
  {
    batchId: 'batch-21',
    label: 'Python Scientific Stack, Packaging & Testing',
    recordCount: 50,
    loader: async () =>
      ((await import('./batches/tech_batch_21.json')) as unknown as { default: VocabularyDatasetImportItem[] }).default,
  },
  {
    batchId: 'batch-22',
    label: 'C & C++ Memory, Pointers & Compilation',
    recordCount: 50,
    loader: async () =>
      ((await import('./batches/tech_batch_22.json')) as unknown as { default: VocabularyDatasetImportItem[] }).default,
  },
  {
    batchId: 'batch-23',
    label: 'Java JVM, Generics & Object-Oriented Design',
    recordCount: 50,
    loader: async () =>
      ((await import('./batches/tech_batch_23.json')) as unknown as { default: VocabularyDatasetImportItem[] }).default,
  },
  {
    batchId: 'batch-24',
    label: 'HTML5 Semantics, Accessibility & Modern CSS',
    recordCount: 50,
    loader: async () =>
      ((await import('./batches/tech_batch_24.json')) as unknown as { default: VocabularyDatasetImportItem[] }).default,
  },
  {
    batchId: 'batch-25',
    label: 'JavaScript Runtime, TypeScript & Frontend Frameworks',
    recordCount: 50,
    loader: async () =>
      ((await import('./batches/tech_batch_25.json')) as unknown as { default: VocabularyDatasetImportItem[] }).default,
  },
  {
    batchId: 'batch-26',
    label: 'Web APIs, Browsers, Caching & Performance',
    recordCount: 50,
    loader: async () =>
      ((await import('./batches/tech_batch_26.json')) as unknown as { default: VocabularyDatasetImportItem[] }).default,
  },
  {
    batchId: 'batch-27',
    label: 'Networking Protocols, Routing & Switching',
    recordCount: 50,
    loader: async () =>
      ((await import('./batches/tech_batch_27.json')) as unknown as { default: VocabularyDatasetImportItem[] }).default,
  },
  {
    batchId: 'batch-28',
    label: 'DNS, Load Balancing, Wi-Fi & Transport',
    recordCount: 50,
    loader: async () =>
      ((await import('./batches/tech_batch_28.json')) as unknown as { default: VocabularyDatasetImportItem[] }).default,
  },
  {
    batchId: 'batch-29',
    label: 'Linux CLI, Filesystems & Shell Administration',
    recordCount: 50,
    loader: async () =>
      ((await import('./batches/tech_batch_29.json')) as unknown as { default: VocabularyDatasetImportItem[] }).default,
  },
  {
    batchId: 'batch-30',
    label: 'Linux Kernel, systemd & Process Control',
    recordCount: 50,
    loader: async () =>
      ((await import('./batches/tech_batch_30.json')) as unknown as { default: VocabularyDatasetImportItem[] }).default,
  },
  {
    batchId: 'batch-31',
    label: 'Windows Administration, Registry & PowerShell',
    recordCount: 50,
    loader: async () =>
      ((await import('./batches/tech_batch_31.json')) as unknown as { default: VocabularyDatasetImportItem[] }).default,
  },
  {
    batchId: 'batch-32',
    label: 'OS Scheduling, Virtual Memory & Synchronization',
    recordCount: 50,
    loader: async () =>
      ((await import('./batches/tech_batch_32.json')) as unknown as { default: VocabularyDatasetImportItem[] }).default,
  },
  {
    batchId: 'batch-33',
    label: 'Cybersecurity Operations, Threat Defense & IAM',
    recordCount: 50,
    loader: async () =>
      ((await import('./batches/tech_batch_33.json')) as unknown as { default: VocabularyDatasetImportItem[] }).default,
  },
  {
    batchId: 'batch-34',
    label: 'Application Security, OWASP Defense & Hardening',
    recordCount: 50,
    loader: async () =>
      ((await import('./batches/tech_batch_34.json')) as unknown as { default: VocabularyDatasetImportItem[] }).default,
  },
  {
    batchId: 'batch-35',
    label: 'Cryptography, PKI Certificates & Network Security',
    recordCount: 50,
    loader: async () =>
      ((await import('./batches/tech_batch_35.json')) as unknown as { default: VocabularyDatasetImportItem[] }).default,
  },
  {
    batchId: 'batch-36',
    label: 'Relational Databases, SQL Queries & Constraints',
    recordCount: 50,
    loader: async () =>
      ((await import('./batches/tech_batch_36.json')) as unknown as { default: VocabularyDatasetImportItem[] }).default,
  },
  {
    batchId: 'batch-37',
    label: 'Database Internals, Replication, NoSQL & Storage',
    recordCount: 50,
    loader: async () =>
      ((await import('./batches/tech_batch_37.json')) as unknown as { default: VocabularyDatasetImportItem[] }).default,
  },
  {
    batchId: 'batch-38',
    label: 'Software Architecture, Design Patterns & Clean Code',
    recordCount: 50,
    loader: async () =>
      ((await import('./batches/tech_batch_38.json')) as unknown as { default: VocabularyDatasetImportItem[] }).default,
  },
  {
    batchId: 'batch-39',
    label: 'Software Testing, QA, Git Workflows & Releases',
    recordCount: 50,
    loader: async () =>
      ((await import('./batches/tech_batch_39.json')) as unknown as { default: VocabularyDatasetImportItem[] }).default,
  },
  {
    batchId: 'batch-40',
    label: 'AI, Machine Learning & Transformer Deep Learning',
    recordCount: 50,
    loader: async () =>
      ((await import('./batches/tech_batch_40.json')) as unknown as { default: VocabularyDatasetImportItem[] }).default,
  },
  {
    batchId: 'batch-41',
    label: 'LLMs, AI Agents, Cloud & Container Infrastructure',
    recordCount: 50,
    loader: async () =>
      ((await import('./batches/tech_batch_41.json')) as unknown as { default: VocabularyDatasetImportItem[] }).default,
  },
  {
    batchId: 'batch-42',
    label: 'Android, iOS & Cross-Platform Mobile Engineering',
    recordCount: 50,
    loader: async () =>
      ((await import('./batches/tech_batch_42.json')) as unknown as { default: VocabularyDatasetImportItem[] }).default,
  },
  {
    batchId: 'batch-43',
    label: 'Professional IT Documentation & Multi-Meaning Technical Terms',
    recordCount: 50,
    loader: async () =>
      ((await import('./batches/tech_batch_43.json')) as unknown as { default: VocabularyDatasetImportItem[] }).default,
  },
];

export async function loadTechnicalEnglishCategories(): Promise<CategoryImportInput[]> {
  return [...TECHNICAL_CATEGORIES];
}

export async function loadTechnicalEnglishDataset(): Promise<VocabularyDatasetImportItem[]> {
  const parts = await Promise.all([
    import('./technicalWordsPart1.ts').then((m) => m.TECHNICAL_WORDS_PART_1),
    import('./technicalWordsPart2.ts').then((m) => m.TECHNICAL_WORDS_PART_2),
    import('./technicalWordsPart3.ts').then((m) => m.TECHNICAL_WORDS_PART_3),
    import('./technicalWordsPart4.ts').then((m) => m.TECHNICAL_WORDS_PART_4),
    import('./technicalWordsPart5.ts').then((m) => m.TECHNICAL_WORDS_PART_5),
    import('./technicalWordsPart6.ts').then((m) => m.TECHNICAL_WORDS_PART_6),
    import('./technicalWordsPart7.ts').then((m) => m.TECHNICAL_WORDS_PART_7),
    import('./technicalWordsPart8.ts').then((m) => m.TECHNICAL_WORDS_PART_8),
    import('./technicalWordsPart9.ts').then((m) => m.TECHNICAL_WORDS_PART_9),
    import('./technicalWordsPart10.ts').then((m) => m.TECHNICAL_WORDS_PART_10),
  ]);
  return parts.flat();
}
