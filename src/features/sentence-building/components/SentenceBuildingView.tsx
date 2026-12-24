import {
  AlignLeft,
  BarChart3,
  BookMarked,
  Library,
  ListX,
  MessagesSquare,
  PenTool,
} from 'lucide-react';
import type { SentenceWorkspaceTab } from '@/src/types/index.ts';
import { useSentenceWorkspace } from '../hooks/useSentenceWorkspace.ts';
import { ParagraphConversationSection } from './ParagraphConversationSection.tsx';
import { SentenceLibrarySection } from './SentenceLibrarySection.tsx';
import { SentenceMistakesSection } from './SentenceMistakesSection.tsx';
import { SentenceNotebookSection } from './SentenceNotebookSection.tsx';
import { SentencePracticeHub } from './SentencePracticeHub.tsx';
import { SentenceProgressSection } from './SentenceProgressSection.tsx';
import { SentenceSessionRunner } from './SentenceSessionRunner.tsx';
import { SentenceSessionSummary } from './SentenceSessionSummary.tsx';
import { SentenceStatsStrip } from './SentenceStatsStrip.tsx';

export function SentenceBuildingView() {
  const {
    uiLanguage,
    setUiLanguage,
    activeTab,
    setActiveTab,
    metrics,
    progressMap,
    practiceFilter,
    updatePracticeFilter,
    phase,
    sessionExercises,
    currentIndex,
    currentExercise,
    attemptsBySentenceId,
    pendingSelfReview,
    hintLevelBySentenceId,
    sessionLabel,
    timerSecondsLeft,
    isStartingSession,
    sessionError,
    enrichedVocab,
    startPracticeSession,
    startSpecificSentencesSession,
    submitAnswer,
    resolveSelfReview,
    skipSentence,
    revealAnswer,
    advanceHint,
    retryCurrentSentence,
    goToSentence,
    finishSession,
    exitSession,
    libraryFilter,
    updateLibraryFilter,
    libraryPage,
    isImportingBatch,
    importBatchAction,
    mistakes,
    mistakeFilters,
    updateMistakeFilter,
    isDataActionPending,
    lastDataOperationResult,
    deleteMistakesAction,
    clearAllMistakesAction,
    resetProgressAction,
    completeResetAction,
    notebookPairs,
    saveNotebookPairAction,
    deleteNotebookPairAction,
    toggleSavedAction,
    toggleLearnedAction,
    paragraphCount,
    conversationCount,
  } = useSentenceWorkspace();

  const isBn = uiLanguage === 'bn';

  const tabs: Array<{
    id: SentenceWorkspaceTab;
    labelEn: string;
    labelBn: string;
    count?: number;
    icon: typeof PenTool;
  }> = [
    {
      id: 'practice',
      labelEn: 'Practice Studio',
      labelBn: 'বাক্য গঠন অনুশীলন',
      icon: PenTool,
    },
    {
      id: 'library',
      labelEn: 'Sentence Library',
      labelBn: 'বাক্য ভান্ডার',
      count: metrics?.totalSentencesCount,
      icon: Library,
    },
    {
      id: 'paragraphs',
      labelEn: 'Paragraphs',
      labelBn: 'অনুচ্ছেদ গঠন',
      count: paragraphCount,
      icon: AlignLeft,
    },
    {
      id: 'conversations',
      labelEn: 'Conversations',
      labelBn: 'সংলাপ গঠন',
      count: conversationCount,
      icon: MessagesSquare,
    },
    {
      id: 'mistakes',
      labelEn: 'My Mistakes',
      labelBn: 'ভুলসমূহ ও রিসেট',
      count: metrics?.unresolvedMistakesCount,
      icon: ListX,
    },
    {
      id: 'progress',
      labelEn: 'Progress',
      labelBn: 'অগ্রগতি পরিসংখ্যান',
      icon: BarChart3,
    },
    {
      id: 'notebook',
      labelEn: 'Notebook',
      labelBn: 'ব্যক্তিগত নোটবুক',
      count: notebookPairs.length,
      icon: BookMarked,
    },
  ];

  // Focus mode when actively practicing or viewing session summary
  if (activeTab === 'practice' && phase === 'practicing' && currentExercise) {
    return (
      <div className="space-y-6">
        <SentenceSessionRunner
          uiLanguage={uiLanguage}
          mode={practiceFilter.mode}
          exercises={sessionExercises}
          currentIndex={currentIndex}
          currentExercise={currentExercise}
          attemptsBySentenceId={attemptsBySentenceId}
          pendingSelfReview={pendingSelfReview}
          hintLevel={hintLevelBySentenceId[currentExercise.id] ?? 0}
          sessionLabel={sessionLabel}
          timerSecondsLeft={timerSecondsLeft}
          progressMap={progressMap}
          enrichedVocab={enrichedVocab}
          onSubmitAnswer={submitAnswer}
          onResolveSelfReview={resolveSelfReview}
          onSkipSentence={skipSentence}
          onRevealAnswer={revealAnswer}
          onAdvanceHint={advanceHint}
          onRetrySentence={retryCurrentSentence}
          onGoToSentence={goToSentence}
          onFinishSession={finishSession}
          onExitSession={exitSession}
          onToggleSaved={toggleSavedAction}
          onToggleLearned={toggleLearnedAction}
        />
      </div>
    );
  }

  if (activeTab === 'practice' && phase === 'summary') {
    return (
      <div className="space-y-6">
        <SentenceSessionSummary
          uiLanguage={uiLanguage}
          sessionLabel={sessionLabel}
          exercises={sessionExercises}
          attemptsBySentenceId={attemptsBySentenceId}
          onRetryMistakes={(missedIds) =>
            startSpecificSentencesSession(
              missedIds,
              isBn ? 'ভুল বাক্যের পুনরায় অনুশীলন' : 'Retry Missed Sentences'
            )
          }
          onBackToSetup={exitSession}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header + EN/BN Language Switcher */}
      <section className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-[#111821]">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>{isBn ? 'বাংলা থেকে ইংরেজি বাক্য গঠন' : 'Bangla to English Writing Mastery'}</span>
            <span aria-hidden="true">·</span>
            <span>
              {isBn
                ? `${metrics?.categoriesCount ?? 6}টি বিভাগ · ${metrics?.totalSentencesCount?.toLocaleString() ?? '1,100'}টি বাক্য`
                : `${metrics?.categoriesCount ?? 6} Categories · ${metrics?.totalSentencesCount?.toLocaleString() ?? '1,100'} Sentences`}
            </span>
            <span aria-hidden="true">·</span>
            <span>{isBn ? '৭টি অনুশীলন মোড' : '7 Practice Modes'}</span>
          </div>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {isBn ? 'বাক্য গঠন মাস্টার সিস্টেম (Sentence Building)' : 'Sentence Building Master System'}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            {isBn
              ? 'বাংলা বাক্য বুঝে নিজে ইংরেজিতে লিখুন, সাথে সাথে ভুল সংশোধন দেখুন, অনুচ্ছেদ ও সংলাপ তৈরি করুন এবং নিয়মিত রিভিশনের মাধ্যমে দক্ষতা বাড়ান।'
              : 'Think in Bangla and independently write natural English sentences with instant mistake diagnostics, paragraph & dialogue building, and Smart Revision.'}
          </p>
        </div>

        <div
          className="inline-flex shrink-0 self-start rounded-lg border border-slate-200 bg-slate-50 p-1 sm:self-center dark:border-slate-700 dark:bg-slate-900"
          role="group"
          aria-label="Sentence Building interface language"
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

      {/* Real Learning Statistics Strip */}
      <SentenceStatsStrip metrics={metrics} uiLanguage={uiLanguage} />

      {/* Workspace Navigation Tabs */}
      <nav
        aria-label={isBn ? 'বাক্য গঠন মডিউল মেনু' : 'Sentence Building workspace sections'}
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

      {/* Active Workspace Section */}
      {activeTab === 'practice' ? (
        <SentencePracticeHub
          uiLanguage={uiLanguage}
          filter={practiceFilter}
          isStartingSession={isStartingSession}
          sessionError={sessionError}
          unresolvedMistakesCount={metrics?.unresolvedMistakesCount ?? 0}
          dueRevisionCount={metrics?.dueRevisionCount ?? 0}
          onUpdateFilter={updatePracticeFilter}
          onStartSession={(override, label) => void startPracticeSession(override, label)}
        />
      ) : null}

      {activeTab === 'library' ? (
        <SentenceLibrarySection
          uiLanguage={uiLanguage}
          filter={libraryFilter}
          pageResult={libraryPage}
          isImportingBatch={isImportingBatch}
          onUpdateFilter={updateLibraryFilter}
          onToggleSaved={toggleSavedAction}
          onToggleLearned={toggleLearnedAction}
          onPracticeSingle={(exercise) =>
            startSpecificSentencesSession(
              [exercise],
              isBn ? 'একক বাক্য অনুশীলন' : 'Single Sentence Practice'
            )
          }
          onPracticeFiltered={(exercises) =>
            startSpecificSentencesSession(
              exercises,
              isBn ? 'বাছাইকৃত বাক্য অনুশীলন' : 'Filtered Library Practice'
            )
          }
          onImportBatch={importBatchAction}
        />
      ) : null}

      {activeTab === 'paragraphs' ? (
        <ParagraphConversationSection mode="paragraphs" uiLanguage={uiLanguage} />
      ) : null}

      {activeTab === 'conversations' ? (
        <ParagraphConversationSection mode="conversations" uiLanguage={uiLanguage} />
      ) : null}

      {activeTab === 'mistakes' ? (
        <SentenceMistakesSection
          uiLanguage={uiLanguage}
          mistakes={mistakes}
          filters={mistakeFilters}
          isDataActionPending={isDataActionPending}
          lastResult={lastDataOperationResult}
          onUpdateFilter={updateMistakeFilter}
          onPracticeSentences={startSpecificSentencesSession}
          onToggleSaved={toggleSavedAction}
          onToggleLearned={toggleLearnedAction}
          onDeleteMistakes={deleteMistakesAction}
          onClearAllMistakes={clearAllMistakesAction}
          onResetProgress={resetProgressAction}
          onCompleteReset={completeResetAction}
        />
      ) : null}

      {activeTab === 'progress' ? (
        <SentenceProgressSection
          uiLanguage={uiLanguage}
          metrics={metrics}
          onPracticeTopic={(grammarTopic) =>
            void startPracticeSession(
              {
                mode: 'bangla_to_english',
                categoryId: 'all',
                difficulty: 'all',
                grammarTopic,
                sessionSize: 10,
                challengeType: 'custom',
                timedMinutes: 0,
                revisionOnly: false,
                mistakesOnly: false,
              },
              isBn ? `${grammarTopic} অনুশীলন` : `${grammarTopic} Drill`
            )
          }
        />
      ) : null}

      {activeTab === 'notebook' ? (
        <SentenceNotebookSection
          uiLanguage={uiLanguage}
          pairs={notebookPairs}
          onSavePair={saveNotebookPairAction}
          onDeletePair={deleteNotebookPairAction}
        />
      ) : null}
    </div>
  );
}
