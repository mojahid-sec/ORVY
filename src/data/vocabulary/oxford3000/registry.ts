import type { DatasetManifest, VocabularyDatasetPackage } from '@/src/types/index.ts';

export interface OxfordChunkDescriptor {
  chunkId: string;
  partNumber: number;
  label: string;
  recordCount: number;
  loader: () => Promise<VocabularyDatasetPackage>;
}

export async function loadOxford3000Manifest(): Promise<DatasetManifest> {
  const mod = (await import('./manifest.json')) as { default: DatasetManifest };
  return mod.default;
}

export const OXFORD_3000_CHUNKS: readonly OxfordChunkDescriptor[] = [
  {
    chunkId: 'oxford-3000-v1-part-01',
    partNumber: 1,
    label: 'Oxford 3000 Part 1 of 12',
    recordCount: 250,
    loader: async () =>
      ((await import('./oxford3000_01.json')) as { default: VocabularyDatasetPackage }).default,
  },
  {
    chunkId: 'oxford-3000-v1-part-02',
    partNumber: 2,
    label: 'Oxford 3000 Part 2 of 12',
    recordCount: 250,
    loader: async () =>
      ((await import('./oxford3000_02.json')) as { default: VocabularyDatasetPackage }).default,
  },
  {
    chunkId: 'oxford-3000-v1-part-03',
    partNumber: 3,
    label: 'Oxford 3000 Part 3 of 12',
    recordCount: 250,
    loader: async () =>
      ((await import('./oxford3000_03.json')) as { default: VocabularyDatasetPackage }).default,
  },
  {
    chunkId: 'oxford-3000-v1-part-04',
    partNumber: 4,
    label: 'Oxford 3000 Part 4 of 12',
    recordCount: 250,
    loader: async () =>
      ((await import('./oxford3000_04.json')) as { default: VocabularyDatasetPackage }).default,
  },
  {
    chunkId: 'oxford-3000-v1-part-05',
    partNumber: 5,
    label: 'Oxford 3000 Part 5 of 12',
    recordCount: 250,
    loader: async () =>
      ((await import('./oxford3000_05.json')) as { default: VocabularyDatasetPackage }).default,
  },
  {
    chunkId: 'oxford-3000-v1-part-06',
    partNumber: 6,
    label: 'Oxford 3000 Part 6 of 12',
    recordCount: 250,
    loader: async () =>
      ((await import('./oxford3000_06.json')) as { default: VocabularyDatasetPackage }).default,
  },
  {
    chunkId: 'oxford-3000-v1-part-07',
    partNumber: 7,
    label: 'Oxford 3000 Part 7 of 12',
    recordCount: 250,
    loader: async () =>
      ((await import('./oxford3000_07.json')) as { default: VocabularyDatasetPackage }).default,
  },
  {
    chunkId: 'oxford-3000-v1-part-08',
    partNumber: 8,
    label: 'Oxford 3000 Part 8 of 12',
    recordCount: 250,
    loader: async () =>
      ((await import('./oxford3000_08.json')) as { default: VocabularyDatasetPackage }).default,
  },
  {
    chunkId: 'oxford-3000-v1-part-09',
    partNumber: 9,
    label: 'Oxford 3000 Part 9 of 12',
    recordCount: 250,
    loader: async () =>
      ((await import('./oxford3000_09.json')) as { default: VocabularyDatasetPackage }).default,
  },
  {
    chunkId: 'oxford-3000-v1-part-10',
    partNumber: 10,
    label: 'Oxford 3000 Part 10 of 12',
    recordCount: 250,
    loader: async () =>
      ((await import('./oxford3000_10.json')) as { default: VocabularyDatasetPackage }).default,
  },
  {
    chunkId: 'oxford-3000-v1-part-11',
    partNumber: 11,
    label: 'Oxford 3000 Part 11 of 12',
    recordCount: 250,
    loader: async () =>
      ((await import('./oxford3000_11.json')) as { default: VocabularyDatasetPackage }).default,
  },
  {
    chunkId: 'oxford-3000-v1-part-12',
    partNumber: 12,
    label: 'Oxford 3000 Part 12 of 12',
    recordCount: 240,
    loader: async () =>
      ((await import('./oxford3000_12.json')) as { default: VocabularyDatasetPackage }).default,
  },
];
