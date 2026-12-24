import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export interface ModulePlaceholderProps {
  title: string;
  description: string;
  routePath: string;
}

export function ModulePlaceholder({ title, description, routePath }: ModulePlaceholderProps) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111821] sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
        <span>Learning Module</span>
        <span className="font-mono">{routePath}</span>
      </div>
      <h1 className="mt-2 font-display text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
        {title}
      </h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        {description}
      </p>
      <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
        This module is scheduled for an upcoming development phase. Your visit has been recorded in
        local history so you can resume from the Dashboard.
      </p>
      <div className="mt-6">
        <Link
          to="/dashboard"
          className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Dashboard
        </Link>
      </div>
    </section>
  );
}
