import { Bookmark, Database, ListX, PlayCircle } from 'lucide-react';
import type { SpellingWorkspaceTab } from '@/src/types/index.ts';
import { PersonalWordListSection } from './components/PersonalWordListSection.tsx';
import { SpellingDataManagementSection } from './components/SpellingDataManagementSection.tsx';
import { SpellingSessionRunner } from './components/SpellingSessionRunner.tsx';
import { SpellingSessionSummary } from './components/SpellingSessionSummary.tsx';
import { SpellingSetupPanel } from './components/SpellingSetupPanel.tsx';
import { SpellingStatsOverview } from './components/SpellingStatsOverview.tsx';
import { WrongAnswersManager } from './components/WrongAnswersManager.tsx';
import { useSpellingWorkspace } from './hooks/useSpellingWorkspace.ts';

export function SpellingPracticeView() {
  const {
    uiLanguage,
    setUiLanguage,
    activeTab,
    setActiveTab,
    filters,
    updateFilter,
    resetFilters,
    wrongFilters,
    updateWrongFilter,
    resetWrongFilters,
    isSeeding,
    seedError,
    categories,
    matchingPoolCount,
    metrics,
    wrongWordsResult,
    isLoadingWrongWords,
    savedWords,
    savedWordIds,
    isLoadingSavedWords,
    dataSummary,
    isDataActionPending,
    phase,
    sessionRunId,
    sessionSource,
    sessionQuestions,
    currentIndex,
    attemptsByQuestionId,
    sessionMeta,
    isStartingSession,
    sessionError,
    startLibrarySession,
    startWrongWordsSession,
    startSavedWordsSession,
    submitCurrentAnswer,
    skipCurrentQuestion,
    retryCurrentQuestion,
    goToQuestion,
    finishSession,
    restartSameSession,
    retryMissedFromSummary,
    exitToSetup,
    handleResolveWrongWord,
    handleToggleSavedWord,
    deleteSelectedWrongWords,
    clearAllWrongWordsAction,
    resetProgressAction,
    clearHistoryAction,
    completeResetAction,
    exportBackupAction,
  } = useSpellingWorkspace();

  const isBn = uiLanguage === 'bn';

  const handleDownloadJsonBackup = async () => {
    const payload = await exportBackupAction();
    const jsonText = JSON.stringify(payload, null, 2);
    const blob = new Blob([jsonText], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `orvy-spelling-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  const tabs: Array<{
    id: SpellingWorkspaceTab;
    labelEn: string;
    labelBn: string;
    count?: number;
    icon: typeof PlayCircle;
  }> = [
    {
      id: 'practice',
      labelEn: 'Practice',
      labelBn: 'অনুশীলন',
      icon: PlayCircle,
    },
    {
      id: 'wrong_answers',
      labelEn: 'Wrong Answers Manager',
      labelBn: 'ভুল উত্তর ব্যবস্থাপনা',
      count: metrics?.wrongWordsToReviseCount,
      icon: ListX,
    },
    {
      id: 'saved_words',
      labelEn: 'Personal Word List',
      labelBn: 'ব্যক্তিগত শব্দ তালিকা',
      count: savedWords.length,
      icon: Bookmark,
    },
    {
      id: 'data_settings',
      labelEn: 'Spelling Settings & Data',
      labelBn: 'সেটিংস ও ডেটা পরিচালনা',
      icon: Database,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header + EN/BN Interface Switcher */}
      <section className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111821] sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>{isBn ? 'বানান দক্ষতা ও সংশোধন' : 'English Orthography & Recall'}</span>
            <span aria-hidden="true">·</span>
            <span>{isBn ? '৪টি অনুশীলন মোড' : '4 Practice Modes'}</span>
            {metrics ? (
              <>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {metrics.totalVocabularyCount.toLocaleString()}{' '}
                  {isBn ? 'শব্দ' : 'words'}
                </span>
              </>
            ) : null}
          </div>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {isBn ? 'বানান অনুশীলন (Spelling Practice)' : 'Spelling Practice'}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            {isBn
              ? 'স্মার্ট রিভিশন, টাইমড চ্যালেঞ্জ, ব্যক্তিগত শব্দ তালিকা ও নিরাপদ ভুল-উত্তর ব্যবস্থাপনার মাধ্যমে ইংরেজি বানানে দক্ষ হোন।'
              : 'Master English spelling across Oxford 3000 and technical terms with Smart Revision, timed challenges, a personal word list, and full data management.'}
          </p>
        </div>

        {/* Language Toggle */}
        <div
          className="inline-flex shrink-0 self-start rounded-lg border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-900 sm:self-center"
          role="group"
          aria-label="Spelling interface language"
        >
          <button
            type="button"
            onClick={() => setUiLanguage('en')}
            aria-pressed={uiLanguage === 'en'}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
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
            className={`rounded-md px-3 py-1.5 font-reading-bn text-xs font-semibold transition-colors ${
              uiLanguage === 'bn'
                ? 'bg-emerald-700 text-white dark:bg-emerald-600'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-slate-100'
            }`}
          >
            বাংলা
          </button>
        </div>
      </section>

      {seedError ? (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-200"
        >
          {seedError}
        </div>
      ) : null}

      {phase === 'practicing' ? (
        <SpellingSessionRunner
          questions={sessionQuestions}
          currentIndex={currentIndex}
          sessionRunId={sessionRunId}
          challengeMinutes={sessionMeta.challengeMinutes}
          attemptsByQuestionId={attemptsByQuestionId}
          savedWordIds={savedWordIds}
          sessionSource={sessionSource}
          uiLanguage={uiLanguage}
          onSubmitAnswer={submitCurrentAnswer}
          onSkipQuestion={skipCurrentQuestion}
          onRetryQuestion={retryCurrentQuestion}
          onToggleSaveWord={handleToggleSavedWord}
          onNavigate={goToQuestion}
          onFinishSession={(opts) => void finishSession(opts)}
          onRestartSession={restartSameSession}
          onExitSession={exitToSetup}
        />
      ) : phase === 'summary' ? (
        <SpellingSessionSummary
          questions={sessionQuestions}
          attemptsByQuestionId={attemptsByQuestionId}
          sessionMeta={sessionMeta}
          savedWordIds={savedWordIds}
          uiLanguage={uiLanguage}
          onToggleSaveWord={handleToggleSavedWord}
          onRetryMissedWords={() => void retryMissedFromSummary()}
          onRestartSession={restartSameSession}
          onBackToSetup={exitToSetup}
        />
      ) : (
        <>
          {/* Section Navigation Tabs */}
          <nav
            aria-label="Spelling workspace sections"
            className="flex flex-wrap gap-2 border-b border-slate-200 pb-3 dark:border-slate-800"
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
                  className={`inline-flex min-h-9 items-center gap-2 rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    isActive
                      ? 'border-emerald-700 bg-emerald-700 text-white dark:border-emerald-600 dark:bg-emerald-600'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-[#111821] dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isBn ? tab.labelBn : tab.labelEn}</span>
                  {tab.count !== undefined && tab.count > 0 ? (
                    <span
                      className={`tabular-nums text-[11px] ${
                        isActive ? 'text-emerald-100' : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      ({tab.count})
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>

          {activeTab === 'practice' ? (
            <>
              <SpellingStatsOverview metrics={metrics} uiLanguage={uiLanguage} />

              <SpellingSetupPanel
                filters={filters}
                categories={categories}
                matchingPoolCount={matchingPoolCount}
                isSeeding={isSeeding}
                isStartingSession={isStartingSession}
                sessionError={sessionError}
                uiLanguage={uiLanguage}
                onUpdateFilter={updateFilter}
                onResetFilters={resetFilters}
                onStartSession={() => void startLibrarySession()}
              />

              <WrongAnswersManager
                wrongWordsResult={wrongWordsResult}
                categories={categories}
                filters={wrongFilters}
                isLoading={isLoadingWrongWords}
                isBusy={isDataActionPending}
                totalVocabularyCount={metrics?.totalVocabularyCount ?? 0}
                uiLanguage={uiLanguage}
                onUpdateFilter={updateWrongFilter}
                onResetFilters={resetWrongFilters}
                onPracticeWrongWords={(ids) => void startWrongWordsSession(ids)}
                onResolveWord={(id) => void handleResolveWrongWord(id)}
                onToggleSaveWord={handleToggleSavedWord}
                onDeleteWords={deleteSelectedWrongWords}
                onClearAllWrongAnswers={clearAllWrongWordsAction}
                onOfferBackup={handleDownloadJsonBackup}
              />
            </>
          ) : activeTab === 'wrong_answers' ? (
            <WrongAnswersManager
              wrongWordsResult={wrongWordsResult}
              categories={categories}
              filters={wrongFilters}
              isLoading={isLoadingWrongWords}
              isBusy={isDataActionPending}
              totalVocabularyCount={metrics?.totalVocabularyCount ?? 0}
              uiLanguage={uiLanguage}
              onUpdateFilter={updateWrongFilter}
              onResetFilters={resetWrongFilters}
              onPracticeWrongWords={(ids) => void startWrongWordsSession(ids)}
              onResolveWord={(id) => void handleResolveWrongWord(id)}
              onToggleSaveWord={handleToggleSavedWord}
              onDeleteWords={deleteSelectedWrongWords}
              onClearAllWrongAnswers={clearAllWrongWordsAction}
              onOfferBackup={handleDownloadJsonBackup}
            />
          ) : activeTab === 'saved_words' ? (
            <PersonalWordListSection
              savedWords={savedWords}
              isLoading={isLoadingSavedWords}
              uiLanguage={uiLanguage}
              onToggleSaveWord={handleToggleSavedWord}
              onPracticeSavedWords={(ids) => void startSavedWordsSession(ids)}
            />
          ) : (
            <SpellingDataManagementSection
              uiLanguage={uiLanguage}
              summary={dataSummary}
              isBusy={isDataActionPending}
              onClearWrongAnswers={clearAllWrongWordsAction}
              onResetProgress={resetProgressAction}
              onClearHistory={clearHistoryAction}
              onCompleteReset={completeResetAction}
              onExportBackup={handleDownloadJsonBackup}
            />
          )}
        </>
      )}
    </div>
  );
}
