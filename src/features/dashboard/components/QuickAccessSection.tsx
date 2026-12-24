import { useState } from 'react';
import {
  BookOpen,
  Cpu,
  Gamepad2,
  Landmark,
  NotebookPen,
  Puzzle,
  RotateCcw,
  SpellCheck,
  Sprout,
  TrendingUp,
  type LucideIcon,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { DAILY_MOTIVATIONS, getMotivationForDate } from '../data/motivations.ts';

interface QuickAccessModuleItem {
  id: string;
  title: string;
  routePath: string;
  description: string;
  icon: LucideIcon;
  iconClass: string;
}

const CORE_PRACTICE_MODULES: readonly QuickAccessModuleItem[] = [
  {
    id: 'vocabulary',
    title: 'Vocabulary',
    routePath: '/vocabulary',
    description: 'Learn new words',
    icon: BookOpen,
    iconClass: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
  },
  {
    id: 'grammar',
    title: 'Grammar',
    routePath: '/grammar',
    description: 'Master grammar',
    icon: Landmark,
    iconClass: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300',
  },
  {
    id: 'sentence-building',
    title: 'Sentence Builder',
    routePath: '/sentence-building',
    description: 'Make your own sentences',
    icon: Puzzle,
    iconClass: 'bg-sky-50 text-sky-700 dark:bg-sky-950/50 dark:text-sky-300',
  },
  {
    id: 'technical-english',
    title: 'Technical English',
    routePath: '/technical-english',
    description: 'CS, IT & tech terms',
    icon: Cpu,
    iconClass: 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300',
  },
] as const;

const BONUS_PRACTICE_TOOLS: readonly Omit<QuickAccessModuleItem, 'iconClass'>[] = [
  {
    id: 'spelling',
    title: 'Spelling',
    routePath: '/spelling',
    description: 'Dictation & accuracy',
    icon: SpellCheck,
  },
  {
    id: 'games',
    title: 'Game Center',
    routePath: '/games',
    description: 'Bonus Practice games',
    icon: Gamepad2,
  },
  {
    id: 'notebook',
    title: 'My Notebook',
    routePath: '/notebook',
    description: 'Personal notes & words',
    icon: NotebookPen,
  },
  {
    id: 'revision',
    title: 'Smart Revision',
    routePath: '/revision',
    description: 'Spaced review queue',
    icon: RotateCcw,
  },
  {
    id: 'progress',
    title: 'Progress',
    routePath: '/progress',
    description: 'Mastery & activity logs',
    icon: TrendingUp,
  },
] as const;

export function QuickAccessSection() {
  const initialQuote = getMotivationForDate();
  const initialIndex = Math.max(
    0,
    DAILY_MOTIVATIONS.findIndex((item) => item.id === initialQuote.id)
  );
  const [quoteIndex, setQuoteIndex] = useState(initialIndex);
  const currentQuote = DAILY_MOTIVATIONS[quoteIndex] ?? DAILY_MOTIVATIONS[0]!;

  return (
    <section aria-labelledby="quick-access-heading" className="space-y-6">
      <h2 id="quick-access-heading" className="sr-only">
        Practice Modules and Daily Encouragement
      </h2>

      {/* Bottom 5-Card Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {CORE_PRACTICE_MODULES.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.id}
              to={item.routePath}
              className="group flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-4 py-5 text-center transition-colors duration-150 hover:border-emerald-600/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 dark:border-slate-800 dark:bg-[#111821] dark:hover:border-emerald-500/60"
            >
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-xl transition-transform duration-150 group-hover:scale-105 ${item.iconClass}`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>

              <h3 className="mt-3.5 font-display text-sm font-bold text-slate-900 dark:text-slate-100">
                {item.title}
              </h3>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {item.description}
              </p>
            </Link>
          );
        })}

        {/* Encouragement Card */}
        <button
          type="button"
          onClick={() => setQuoteIndex((prev) => (prev + 1) % DAILY_MOTIVATIONS.length)}
          title="Click for next study encouragement"
          className="group relative flex flex-col items-center justify-center overflow-hidden rounded-2xl border border-emerald-200/80 bg-emerald-50/75 px-4 py-5 text-center transition-colors hover:border-emerald-600/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 dark:border-emerald-900/60 dark:bg-[#111821] dark:hover:border-emerald-500/50"
        >
          <Sprout
            className="mb-2 h-5 w-5 text-emerald-700 transition-transform duration-150 group-hover:scale-110 dark:text-emerald-400"
            aria-hidden="true"
          />
          <p className="font-display text-sm font-semibold leading-snug text-slate-900 dark:text-slate-100 [text-wrap:balance]">
            &ldquo;{currentQuote.english}&rdquo;
          </p>
          <p className="mt-1.5 text-[11px] font-medium text-emerald-800 dark:text-emerald-300">
            {currentQuote.focus} · Tap for next
          </p>
        </button>
      </div>

      {/* Bonus Practice & Study Tools Strip */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
            Bonus Practice &amp; Study Tools
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Extra practice modules and saved progress tools
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {BONUS_PRACTICE_TOOLS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.id}
                to={item.routePath}
                className="group flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 transition-colors duration-150 hover:border-emerald-600/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 dark:border-slate-800 dark:bg-[#111821] dark:hover:border-emerald-500/60"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-emerald-700 transition-colors group-hover:bg-emerald-50 dark:bg-slate-800 dark:text-emerald-400 dark:group-hover:bg-emerald-950/60">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <h4 className="truncate font-display text-xs font-bold text-slate-900 dark:text-slate-100 sm:text-sm">
                    {item.title}
                  </h4>
                  <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                    {item.description}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
