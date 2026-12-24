import {
  BarChart3,
  Bookmark,
  BookOpen,
  ListX,
  PlayCircle,
  Sparkles,
} from 'lucide-react';
import type { GrammarWorkspaceTab } from '@/src/types/index.ts';
import { GrammarLessonDetail } from './components/GrammarLessonDetail.tsx';
import { GrammarLibraryView } from './components/GrammarLibraryView.tsx';
import { GrammarMistakesSection } from './components/GrammarMistakesSection.tsx';
import { GrammarPracticeHub } from './components/GrammarPracticeHub.tsx';
import {
  GrammarProgressSection,
  GrammarRevisionSection,
  GrammarSavedLessonsSection,
} from './components/GrammarSecondaryTabs.tsx';
import { GrammarSessionRunner } from './components/GrammarSessionRunner.tsx';
import { GrammarSessionSummary } from './components/GrammarSessionSummary.tsx';
import { GrammarStatsStrip } from './components/GrammarStatsStrip.tsx';
import { useGrammarWorkspace } from './hooks/useGrammarWorkspace.ts';

export function GrammarPracticeView() {
  const {
    uiLanguage,
    setUiLanguage,
    activeTab,
    setActiveTab,
    selectedCategoryFilter,
    setSelectedCategoryFilter,
    selectedDifficultyFilter,
    setSelectedDifficultyFilter,
    lessonSearchQuery,
    setLessonSearchQuery,
    filteredLessons,
    activeLesson,
    linkedVocabWords,
    isLoadingVocab,
    openLesson,
    closeLesson,
    handleToggleCompleted,
    handleToggleSaved,
    handleToggleDifficult,
    metrics,
    topicProgressList,
    topicProgressMap,
    savedTopics,
    revisionSuggestions,
    mistakes,
    mistakeFilters,
    updateMistakeFilter,
    practiceConfig,
    updatePracticeConfig,
    phase,
    sessionQuestions,
    currentIndex,
    currentQuestion,
    attemptsByQuestionId,
    pendingSelfReview,
    sessionLabel,
    timerSecondsLeft,
    isStartingSession,
    sessionError,
    startPracticeSession,
    startLessonPractice,
    startSpecificQuestionsSession,
    submitAnswer,
    resolveSelfReview,
    skipQuestion,
    retryCurrentQuestion,
    goToQuestion,
    finishSession,
    exitSession,
    isDataActionPending,
    lastDataOperationResult,
    deleteMistakeRecordsAction,
    clearAllMistakesAction,
    resetProgressAction,
    completeResetAction,
  } = useGrammarWorkspace();

  const isBn = uiLanguage === 'bn';

  const tabs: Array<{
    id: GrammarWorkspaceTab;
    labelEn: string;
    labelBn: string;
    count?: number;
    icon: typeof BookOpen;
  }> = [
    {
      id: 'learning',
      labelEn: 'Grammar Learning',
      labelBn: 'ব্যাকরণ পাঠ',
      count: metrics?.totalLessons ?? 61,
      icon: BookOpen,
    },
    {
      id: 'practice',
      labelEn: 'Grammar Practice',
      labelBn: 'অনুশীলন ও চ্যালেঞ্জ',
      icon: PlayCircle,
    },
    {
      id: 'mistakes',
      labelEn: 'My Mistakes',
      labelBn: 'আমার ভুলসমূহ',
      count: metrics?.unresolvedMistakesCount,
      icon: ListX,
    },
    {
      id: 'revision',
      labelEn: 'Revision',
      labelBn: 'স্মার্ট রিভিশন',
      count: metrics?.dueRevisionTopicsCount,
      icon: Sparkles,
    },
    {
      id: 'saved',
      labelEn: 'Saved Lessons',
      labelBn: 'সংরক্ষিত অধ্যায়',
      count: savedTopics.length,
      icon: Bookmark,
    },
    {
      id: 'progress',
      labelEn: 'Grammar Progress',
      labelBn: 'অগ্রগতি পরিসংখ্যান',
      icon: BarChart3,
    },
  ];

  // When actively practicing or reviewing session summary, show full focus workspace
  if (activeTab === 'practice' && phase === 'practicing' && currentQuestion) {
    return (
      <div className="space-y-6">
        <GrammarSessionRunner
          uiLanguage={uiLanguage}
          questions={sessionQuestions}
          currentIndex={currentIndex}
          currentQuestion={currentQuestion}
          attemptsByQuestionId={attemptsByQuestionId}
          pendingSelfReview={pendingSelfReview}
          sessionLabel={sessionLabel}
          timerSecondsLeft={timerSecondsLeft}
          topicProgressMap={topicProgressMap}
          onSubmitAnswer={submitAnswer}
          onResolveSelfReview={resolveSelfReview}
          onSkipQuestion={skipQuestion}
          onRetryQuestion={retryCurrentQuestion}
          onGoToQuestion={goToQuestion}
          onFinishSession={finishSession}
          onExitSession={exitSession}
          onToggleDifficult={(id) => void handleToggleDifficult(id)}
        />
      </div>
    );
  }

  if (activeTab === 'practice' && phase === 'summary') {
    return (
      <div className="space-y-6">
        <GrammarSessionSummary
          uiLanguage={uiLanguage}
          sessionLabel={sessionLabel}
          questions={sessionQuestions}
          attemptsByQuestionId={attemptsByQuestionId}
          onRetryMistakes={(qIds) =>
            startSpecificQuestionsSession(
              qIds,
              isBn ? 'ভুল প্রশ্নের পুনরায় অনুশীলন' : 'Retry Missed Questions'
            )
          }
          onPracticeWeakTopic={(lessonId) => void startLessonPractice(lessonId)}
          onOpenLesson={(lessonId) => void openLesson(lessonId)}
          onBackToSetup={exitSession}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header + EN/BN Switcher */}
      <section className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111821] sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>{isBn ? 'ইংরেজি ব্যাকরণ ও প্রয়োগ' : 'English Grammar Mastery'}</span>
            <span aria-hidden="true">·</span>
            <span>{isBn ? '৫টি বিভাগ · ৬১টি অধ্যায়' : '5 Categories · 61 Lessons'}</span>
            <span aria-hidden="true">·</span>
            <span>{isBn ? '৮টি অনুশীলন মোড' : '8 Practice Modes'}</span>
          </div>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {isBn ? 'ইংরেজি ব্যাকরণ ও অনুশীলন (Grammar)' : 'English Grammar & Practice'}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            {isBn
              ? 'সহজ বাংলা ও ইংরেজি ব্যাখ্যা, অডিও উদাহরণ, ৮ ধরনের ইন্টারেক্টিভ অনুশীলন, স্মার্ট রিভিশন এবং শব্দভান্ডার-বানান সংযোগসহ সম্পূর্ণ ব্যাকরণ শিক্ষা।'
              : 'Learn all essential and practical English grammar rules with clear Bangla & English explanations, audio examples, 8 interactive modes, and Smart Revision.'}
          </p>
        </div>

        <div
          className="inline-flex shrink-0 self-start rounded-lg border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-900 sm:self-center"
          role="group"
          aria-label="Grammar interface language"
        >
          <button
            type="button"
            onClick={() => setUiLanguage('en')}
            aria-pressed={uiLanguage === 'en'}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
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
            className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              uiLanguage === 'bn'
                ? 'bg-emerald-700 text-white dark:bg-emerald-600'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-slate-100'
            }`}
          >
            বাংলা
          </button>
        </div>
      </section>

      {/* Real Learning Statistics Strip */}
      <GrammarStatsStrip metrics={metrics} uiLanguage={uiLanguage} />

      {/* Workspace Navigation Tabs */}
      <nav
        aria-label={isBn ? 'ব্যাকরণ মডিউল মেনু' : 'Grammar workspace sections'}
        className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-[#111821]"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id);
                if (tab.id !== 'learning') {
                  closeLesson();
                }
              }}
              aria-current={isActive ? 'page' : undefined}
              className={`inline-flex min-h-9 items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                isActive
                  ? 'bg-emerald-700 text-white dark:bg-emerald-600'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100'
              }`}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isBn ? tab.labelBn : tab.labelEn}</span>
              {typeof tab.count === 'number' && tab.count > 0 ? (
                <span
                  className={`tabular-nums ${
                    isActive ? 'text-emerald-100' : 'text-slate-400 dark:text-slate-500'
                  }`}
                >
                  ({tab.count})
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>

      {/* Active Workspace Section */}
      {activeTab === 'learning' ? (
        activeLesson ? (
          <GrammarLessonDetail
            lesson={activeLesson}
            progress={topicProgressMap[activeLesson.id]}
            linkedVocabWords={linkedVocabWords}
            isLoadingVocab={isLoadingVocab}
            uiLanguage={uiLanguage}
            onBack={closeLesson}
            onOpenLesson={(lessonId) => void openLesson(lessonId)}
            onStartPractice={(lessonId) => void startLessonPractice(lessonId)}
            onToggleCompleted={(lessonId) => void handleToggleCompleted(lessonId)}
            onToggleSaved={(lessonId) => void handleToggleSaved(lessonId)}
            onToggleDifficult={(lessonId) => void handleToggleDifficult(lessonId)}
          />
        ) : (
          <GrammarLibraryView
            uiLanguage={uiLanguage}
            selectedCategoryFilter={selectedCategoryFilter}
            onSelectCategoryFilter={setSelectedCategoryFilter}
            selectedDifficultyFilter={selectedDifficultyFilter}
            onSelectDifficultyFilter={setSelectedDifficultyFilter}
            lessonSearchQuery={lessonSearchQuery}
            onChangeSearchQuery={setLessonSearchQuery}
            filteredLessons={filteredLessons}
            topicProgressMap={topicProgressMap}
            onOpenLesson={(lessonId) => void openLesson(lessonId)}
            onQuickPracticeLesson={(lessonId) => void startLessonPractice(lessonId)}
            onToggleSaved={(lessonId) => void handleToggleSaved(lessonId)}
          />
        )
      ) : null}

      {activeTab === 'practice' ? (
        <GrammarPracticeHub
          uiLanguage={uiLanguage}
          config={practiceConfig}
          isStartingSession={isStartingSession}
          sessionError={sessionError}
          unresolvedMistakesCount={metrics?.unresolvedMistakesCount ?? 0}
          onUpdateConfig={updatePracticeConfig}
          onStartSession={(override, label) => void startPracticeSession(override, label)}
        />
      ) : null}

      {activeTab === 'mistakes' ? (
        <GrammarMistakesSection
          uiLanguage={uiLanguage}
          mistakes={mistakes}
          filters={mistakeFilters}
          isDataActionPending={isDataActionPending}
          lastResult={lastDataOperationResult}
          onUpdateFilter={updateMistakeFilter}
          onPracticeQuestions={startSpecificQuestionsSession}
          onOpenLesson={(lessonId) => void openLesson(lessonId)}
          onToggleSavedTopic={(lessonId) => void handleToggleSaved(lessonId)}
          onDeleteSelectedMistakes={deleteMistakeRecordsAction}
          onClearAllMistakes={clearAllMistakesAction}
          onResetProgress={resetProgressAction}
          onCompleteReset={completeResetAction}
        />
      ) : null}

      {activeTab === 'revision' ? (
        <GrammarRevisionSection
          uiLanguage={uiLanguage}
          suggestions={revisionSuggestions}
          onStartMixedRevision={() =>
            void startPracticeSession(
              {
                challengeType: 'custom',
                mode: 'mixed',
                categoryId: 'all',
                lessonId: 'all',
                difficulty: 'all',
                questionCount: 20,
                timedMinutes: 0,
                revisionOnly: true,
                mistakesOnly: false,
              },
              isBn ? 'স্মার্ট মিশ্র রিভিশন' : 'Smart Grammar Revision'
            )
          }
          onPracticeTopic={(lessonId) => void startLessonPractice(lessonId)}
          onOpenLesson={(lessonId) => void openLesson(lessonId)}
        />
      ) : null}

      {activeTab === 'saved' ? (
        <GrammarSavedLessonsSection
          uiLanguage={uiLanguage}
          savedTopics={savedTopics}
          onOpenLesson={(lessonId) => void openLesson(lessonId)}
          onPracticeTopic={(lessonId) => void startLessonPractice(lessonId)}
          onToggleSaved={(lessonId) => void handleToggleSaved(lessonId)}
          onToggleDifficult={(lessonId) => void handleToggleDifficult(lessonId)}
        />
      ) : null}

      {activeTab === 'progress' ? (
        <GrammarProgressSection
          uiLanguage={uiLanguage}
          metrics={metrics}
          topicProgressList={topicProgressList}
          onOpenLesson={(lessonId) => void openLesson(lessonId)}
          onPracticeTopic={(lessonId) => void startLessonPractice(lessonId)}
        />
      ) : null}
    </div>
  );
}
