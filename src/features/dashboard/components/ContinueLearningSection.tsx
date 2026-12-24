import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { ModuleAccessRecord } from '@/src/types/index.ts';

export interface ContinueLearningSectionProps {
  recentModules: readonly ModuleAccessRecord[];
  isLoading: boolean;
}

function formatLastVisited(timestamp: number): string {
  const diffMs = Date.now() - timestamp;
  const diffMinutes = Math.floor(diffMs / 60_000);
  if (diffMinutes < 1) {
    return 'Just now';
  }
  if (diffMinutes < 60) {
    return `${diffMinutes} min ago`;
  }
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) {
    return `${diffHours} hr ago`;
  }
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
  }).format(new Date(timestamp));
}

export function ContinueLearningSection({
  recentModules,
  isLoading,
}: ContinueLearningSectionProps) {
  if (isLoading || recentModules.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby="continue-learning-heading" className="space-y-3.5">
      <div>
        <h2
          id="continue-learning-heading"
          className="font-display text-base font-semibold text-slate-900 dark:text-slate-100"
        >
          Recently Visited
        </h2>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          Pick up quickly from your recent modules on this device
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {recentModules.map((entry) => (
          <Link
            key={entry.id}
            to={entry.routePath}
            className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-emerald-600/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 dark:border-slate-800 dark:bg-[#111821] dark:hover:border-emerald-500/60"
          >
            <div>
              <h3 className="font-display text-sm font-semibold text-slate-900 group-hover:text-emerald-700 dark:text-slate-100 dark:group-hover:text-emerald-400">
                {entry.title}
              </h3>
              <p className="mt-1 text-xs text-slate-500 tabular-nums dark:text-slate-400">
                {formatLastVisited(entry.lastAccessedAt)} · {entry.accessCount}{' '}
                {entry.accessCount === 1 ? 'visit' : 'visits'}
              </p>
            </div>
            <span className="mt-3.5 inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
              Resume
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
