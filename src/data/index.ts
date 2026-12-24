import type { DatasetManifest } from '@/src/types/index.ts';

export type DatasetDomain =
  | 'vocabulary'
  | 'grammar'
  | 'sentence-building'
  | 'spelling'
  | 'reading'
  | 'listening'
  | 'technical';

const MANIFEST_LOADERS: Record<DatasetDomain, () => Promise<{ default: DatasetManifest }>> = {
  vocabulary: () => import('./vocabulary/manifest.json') as Promise<{ default: DatasetManifest }>,
  grammar: () => import('./grammar/manifest.json') as Promise<{ default: DatasetManifest }>,
  'sentence-building': () =>
    import('./sentence-building/manifest.json') as Promise<{ default: DatasetManifest }>,
  spelling: () => import('./spelling/manifest.json') as Promise<{ default: DatasetManifest }>,
  reading: () => import('./reading/manifest.json') as Promise<{ default: DatasetManifest }>,
  listening: () => import('./listening/manifest.json') as Promise<{ default: DatasetManifest }>,
  technical: () => import('./technical/manifest.json') as Promise<{ default: DatasetManifest }>,
};

export async function loadDatasetManifest(domain: DatasetDomain): Promise<DatasetManifest> {
  const loader = MANIFEST_LOADERS[domain];
  const module = await loader();
  return module.default;
}
