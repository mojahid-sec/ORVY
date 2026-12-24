import { BarChart3, BookOpen, Layers, Library, PenTool } from 'lucide-react';
import type { TechnicalWorkspaceTab } from '../hooks/useTechnicalWorkspace.ts';
import { useTechnicalWorkspace } from '../hooks/useTechnicalWorkspace.ts';
import { TechnicalMultiMeaningSection } from './TechnicalMultiMeaningSection.tsx';
import { TechnicalNotebookSection } from './TechnicalNotebookSection.tsx';
import { TechnicalPracticeHub } from './TechnicalPracticeHub.tsx';
import { TechnicalProgressSection } from './TechnicalProgressSection.tsx';
import { TechnicalStatsStrip } from './TechnicalStatsStrip.tsx';
import { TechnicalVocabularySection } from './TechnicalVocabularySection.tsx';

export function TechnicalBuildingView() {
  const {
    uiLanguage,
    setUiLanguage,
    activeTab,
    setActiveTab,
    isLoading,
    actionError,
    clearActionError,
    metrics,
    filter,
    updateFilter,
    pageResult,
    toggleFavAction,
    toggleDiffAction,
    markLearnedAction,
  } = useTechnicalWorkspace();

  const isBn = uiLanguage === 'bn';

  const tabs: Array<{
    id: TechnicalWorkspaceTab;
    labelEn: string;
    labelBn: string;
    count?: number;
    icon: typeof BookOpen;
  }> = [
    {
      id: 'vocabulary',
      labelEn: 'Technical Dictionary',
      labelBn: 'টেকনিক্যাল অভিধান',
      count: metrics?.totalTechnicalWords,
      icon: Library,
    },
    {
      id: 'multi_meaning',
      labelEn: 'Multi-Meaning Words',
      labelBn: 'বহু-অর্থবোধক শব্দ',
      count: 8,
      icon: Layers,
    },
    {
      id: 'practice',
      labelEn: 'Practice & Drills',
      labelBn: 'প্র্যাকটিস ও চ্যালেঞ্জ',
      icon: PenTool,
    },
    {
      id: 'notebook',
      labelEn: 'Personal Wordbook',
      labelBn: 'ব্যক্তিগত নোটবুক',
      icon: BookOpen,
    },
    {
      id: 'progress',
      labelEn: 'Progress',
      labelBn: 'অগ্রগতি পরিসংখ্যান',
      icon: BarChart3,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header + EN/BN Language Switcher */}
      <section className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-[#111821]">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>{isBn ? 'কম্পিউটার সায়েন্স ও আইটি ইংরেজি' : 'Computer Science & IT English'}</span>
            <span aria-hidden="true">·</span>
            <span>{isBn ? '১৪টি বিশেষায়িত ক্যাটাগরি ট্র্যাক' : '14 Specialized IT Tracks'}</span>
            <span aria-hidden="true">·</span>
            <span>{isBn ? 'বিনামূল্যে ব্রাউজারভিত্তিক শিক্ষা' : '100% Free Browser Learning'}</span>
          </div>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {isBn ? 'টেকনিক্যাল ইংরেজি শিক্ষা ও প্র্যাকটিস সিস্টেম' : 'Technical English Learning System'}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            {isBn
              ? 'কম্পিউটার ফান্ডামেন্টালস, প্রোগ্রামিং, পাইথন, ওয়েব ডেভেলপমেন্ট, নেটওয়ার্কিং, লিনাক্স কমান্ড, সাইবার নিরাপত্তা ও ডাটাবেসের অপরিহার্য ইংরেজি শব্দ ও সংজ্ঞা শিখুন।'
              : 'Master computer science, programming, networking, Linux commands, and cybersecurity terminology with accurate Bangla meanings and examples.'}
          </p>
        </div>

        <div
          className="inline-flex shrink-0 self-start rounded-lg border border-slate-200 bg-slate-50 p-1 sm:self-center dark:border-slate-700 dark:bg-slate-900"
          role="group"
          aria-label="Technical English interface language"
        >
          <button
            type="button"
            onClick={() => setUiLanguage('en')}
            aria-pressed={uiLanguage === 'en'}
            className={`shrink-0 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
              uiLanguage === 'en'
                ? 'bg-emerald-700 text-white dark:bg-emerald-600'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-slate-100'
            }`}
          >
            English
          </button>
          <button
            type="button"
            onClick={() => setUiLanguage('bn')}
            aria-pressed={uiLanguage === 'bn'}
            className={`shrink-0 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
              uiLanguage === 'bn'
                ? 'bg-emerald-700 text-white dark:bg-emerald-600'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-slate-100'
            }`}
          >
            বাংলা
          </button>
        </div>
      </section>

      {/* Statistics Strip */}
      <TechnicalStatsStrip metrics={metrics} uiLanguage={uiLanguage} />

      {/* Workspace Navigation Tabs */}
      <nav
        aria-label={isBn ? 'টেকনিক্যাল ইংরেজি মেনু' : 'Technical English sections'}
        className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-[#111821]"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`inline-flex min-h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                isActive
                  ? 'bg-emerald-700 text-white dark:bg-emerald-600'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100'
              }`}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isBn ? tab.labelBn : tab.labelEn}</span>
              {typeof tab.count === 'number' ? (
                <span
                  className={`tabular-nums text-[11px] ${
                    isActive ? 'text-emerald-100' : 'text-slate-400 dark:text-slate-500'
                  }`}
                >
                  ({tab.count.toLocaleString()})
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>

      {/* Active Tab Content */}
      {activeTab === 'vocabulary' ? (
        <TechnicalVocabularySection
          uiLanguage={uiLanguage}
          filter={filter}
          pageResult={pageResult}
          isLoading={isLoading}
          actionError={actionError}
          onClearActionError={clearActionError}
          onUpdateFilter={updateFilter}
          onToggleFavorite={toggleFavAction}
          onToggleDifficult={toggleDiffAction}
          onMarkLearned={markLearnedAction}
        />
      ) : null}

      {activeTab === 'multi_meaning' ? (
        <TechnicalMultiMeaningSection uiLanguage={uiLanguage} />
      ) : null}

      {activeTab === 'practice' ? (
        <TechnicalPracticeHub uiLanguage={uiLanguage} />
      ) : null}

      {activeTab === 'notebook' ? (
        <TechnicalNotebookSection uiLanguage={uiLanguage} />
      ) : null}

      {activeTab === 'progress' ? (
        <TechnicalProgressSection uiLanguage={uiLanguage} metrics={metrics} />
      ) : null}
    </div>
  );
}
