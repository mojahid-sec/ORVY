import type { CategoryImportInput, VocabularyDatasetPackage } from '@/src/types/index.ts';

export async function loadStarterCategories(): Promise<CategoryImportInput[]> {
  const mod = (await import('./metadata/categories.json')) as {
    default: CategoryImportInput[];
  };
  return mod.default;
}

export const STARTER_VOCABULARY_LOADERS: readonly (() => Promise<VocabularyDatasetPackage>)[] = [
  async () => ((await import('./daily/daily_conversation.json')) as { default: VocabularyDatasetPackage }).default,
  async () => ((await import('./general/general_core.json')) as { default: VocabularyDatasetPackage }).default,
  async () => ((await import('./academic/academic_core.json')) as { default: VocabularyDatasetPackage }).default,
  async () => ((await import('./technical/technical_core.json')) as { default: VocabularyDatasetPackage }).default,
  async () => ((await import('./programming/programming_core.json')) as { default: VocabularyDatasetPackage }).default,
  async () => ((await import('./networking/networking_core.json')) as { default: VocabularyDatasetPackage }).default,
  async () => ((await import('./linux/linux_core.json')) as { default: VocabularyDatasetPackage }).default,
  async () => ((await import('./cybersecurity/cybersecurity_core.json')) as { default: VocabularyDatasetPackage }).default,
];

export {
  loadOxford3000Manifest,
  OXFORD_3000_CHUNKS,
  type OxfordChunkDescriptor,
} from './oxford3000/registry.ts';

