import { AlertCircle } from 'lucide-react';
import { getDailyCourseSnapshot } from '@/src/features/daily-course/services/dailyCourse.service.ts';
import { useLiveQuery } from '@/src/hooks/index.ts';
import { ContinueLearningSection } from './components/ContinueLearningSection.tsx';
import { DailyCourseHighlightCard } from './components/DailyCourseHighlightCard.tsx';
import { LearningStatsSection } from './components/LearningStatsSection.tsx';
import { QuickAccessSection } from './components/QuickAccessSection.tsx';
import { WelcomeSection } from './components/WelcomeSection.tsx';
import { useDashboardData } from './hooks/useDashboardData.ts';

export function DashboardView() {
  const { snapshot, isLoading, loadError } = useDashboardData();
  const { data: courseSnapshot, isLoading: isCourseLoading } = useLiveQuery(
    () => getDailyCourseSnapshot(),
    []
  );

  return (
    <div className="space-y-6">
      <WelcomeSection />

      {loadError ? (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-medium">Unable to sync local dashboard state</p>
            <p className="mt-0.5 text-xs opacity-90">{loadError}</p>
          </div>
        </div>
      ) : null}

      <LearningStatsSection
        stats={snapshot?.stats}
        courseSnapshot={courseSnapshot}
        isLoading={isLoading}
      />

      <DailyCourseHighlightCard courseSnapshot={courseSnapshot} isLoading={isCourseLoading} />

      <QuickAccessSection />

      <ContinueLearningSection
        recentModules={snapshot?.recentModules ?? []}
        isLoading={isLoading}
      />
    </div>
  );
}
