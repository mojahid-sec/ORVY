import { Suspense, type ReactNode } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import { RouteErrorBoundary } from '@/src/components/index.ts';
import { LEARNING_MODULES } from '@/src/features/index.ts';
import { AppLayout } from '@/src/layouts/index.ts';
import { lazyWithRetry } from '@/src/utils/lazyWithRetry.ts';

const DashboardPage = lazyWithRetry(() =>
  import('@/src/pages/DashboardPage.tsx').then((m) => ({ default: m.DashboardPage }))
);
const DailyCoursePage = lazyWithRetry(() =>
  import('@/src/pages/DailyCoursePage.tsx').then((m) => ({ default: m.DailyCoursePage }))
);
const VocabularyPage = lazyWithRetry(() =>
  import('@/src/pages/VocabularyPage.tsx').then((m) => ({ default: m.VocabularyPage }))
);
const SpellingPage = lazyWithRetry(() =>
  import('@/src/pages/SpellingPage.tsx').then((m) => ({ default: m.SpellingPage }))
);
const GrammarPage = lazyWithRetry(() =>
  import('@/src/pages/GrammarPage.tsx').then((m) => ({ default: m.GrammarPage }))
);
const SentenceBuildingPage = lazyWithRetry(() =>
  import('@/src/pages/SentenceBuildingPage.tsx').then((m) => ({ default: m.SentenceBuildingPage }))
);
const SentencePage = lazyWithRetry(() =>
  import('@/src/pages/SentencePage.tsx').then((m) => ({ default: m.SentencePage }))
);
const TechnicalEnglishPage = lazyWithRetry(() =>
  import('@/src/pages/TechnicalEnglishPage.tsx').then((m) => ({ default: m.TechnicalEnglishPage }))
);
const SettingsPage = lazyWithRetry(() =>
  import('@/src/pages/SettingsPage.tsx').then((m) => ({ default: m.SettingsPage }))
);
const RevisionPage = lazyWithRetry(() =>
  import('@/src/pages/RevisionPage.tsx').then((m) => ({ default: m.RevisionPage }))
);
const GamesPage = lazyWithRetry(() =>
  import('@/src/pages/GamesPage.tsx').then((m) => ({ default: m.GamesPage }))
);
const NotebookPage = lazyWithRetry(() =>
  import('@/src/pages/NotebookPage.tsx').then((m) => ({ default: m.NotebookPage }))
);
const ProgressPage = lazyWithRetry(() =>
  import('@/src/pages/ProgressPage.tsx').then((m) => ({ default: m.ProgressPage }))
);
const ModulePlaceholderPage = lazyWithRetry(() =>
  import('@/src/pages/ModulePlaceholderPage.tsx').then((m) => ({
    default: m.ModulePlaceholderPage,
  }))
);
const NotFoundPage = lazyWithRetry(() =>
  import('@/src/pages/NotFoundPage.tsx').then((m) => ({ default: m.NotFoundPage }))
);

function RouteLoadingFallback() {
  return (
    <div aria-busy="true" aria-label="Loading module" className="space-y-4">
      <div className="h-32 animate-pulse rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111821]" />
      <div className="h-56 animate-pulse rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111821]" />
    </div>
  );
}

function withSuspense(element: ReactNode) {
  return <Suspense fallback={<RouteLoadingFallback />}>{element}</Suspense>;
}

export const APP_ROUTES = {
  home: '/',
  dashboard: '/dashboard',
  dailyCourse: '/daily-course',
  vocabulary: '/vocabulary',
  spelling: '/spelling',
  grammar: '/grammar',
  sentenceBuilding: '/sentence-building',
  sentence: '/sentence',
  technicalEnglish: '/technical-english',
  games: '/games',
  notebook: '/notebook',
  revision: '/revision',
  progress: '/progress',
  settings: '/settings',
} as const;

export const router = createBrowserRouter(
  [
    {
      path: '/',
      element: <AppLayout />,
      errorElement: <RouteErrorBoundary />,
      children: [
        {
          errorElement: <RouteErrorBoundary />,
          children: [
        {
          index: true,
          element: withSuspense(<DashboardPage />),
        },
        {
          path: 'dashboard',
          element: withSuspense(<DashboardPage />),
        },
        {
          path: 'daily-course',
          element: withSuspense(<DailyCoursePage />),
        },
        {
          path: 'vocabulary',
          element: withSuspense(<VocabularyPage />),
        },
        {
          path: 'spelling',
          element: withSuspense(<SpellingPage />),
        },
        {
          path: 'grammar',
          element: withSuspense(<GrammarPage />),
        },
        {
          path: 'sentence-building',
          element: withSuspense(<SentenceBuildingPage />),
        },
        {
          path: 'sentence',
          element: withSuspense(<SentencePage />),
        },
        {
          path: 'technical-english',
          element: withSuspense(<TechnicalEnglishPage />),
        },
        {
          path: 'settings',
          element: withSuspense(<SettingsPage />),
        },
        {
          path: 'revision',
          element: withSuspense(<RevisionPage />),
        },
        {
          path: 'games',
          element: withSuspense(<GamesPage />),
        },
        {
          path: 'notebook',
          element: withSuspense(<NotebookPage />),
        },
        {
          path: 'progress',
          element: withSuspense(<ProgressPage />),
        },
        ...LEARNING_MODULES.filter(
          (module) =>
            module.id !== 'dashboard' &&
            module.id !== 'daily-course' &&
            module.id !== 'vocabulary' &&
            module.id !== 'spelling' &&
            module.id !== 'grammar' &&
            module.id !== 'sentence-building' &&
            module.id !== 'sentence' &&
            module.id !== 'technical-english' &&
            module.id !== 'settings' &&
            module.id !== 'revision' &&
            module.id !== 'games' &&
            module.id !== 'notebook' &&
            module.id !== 'progress'
        ).map((module) => ({
          path: module.routePath.replace(/^\//, ''),
          element: withSuspense(<ModulePlaceholderPage module={module} />),
        })),
        {
          path: '*',
          element: withSuspense(<NotFoundPage />),
        },
          ],
        },
      ],
    },
  ],
  { basename: import.meta.env.BASE_URL }
);
