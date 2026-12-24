import { Clock, Code2, MessageSquare, Play, RotateCcw, Sparkles, Zap } from 'lucide-react';
import {
  SENTENCE_CATEGORIES,
  SENTENCE_GRAMMAR_TOPICS,
  SENTENCE_PRACTICE_MODES,
} from '@/src/data/sentence-building/index.ts';
import type {
  DifficultyLevel,
  SentenceCategoryId,
  SentencePracticeFilter,
  SentenceUiLanguage,
} from '@/src/types/index.ts';

interface SentencePracticeHubProps {
  uiLanguage: SentenceUiLanguage;
  filter: SentencePracticeFilter;
  isStartingSession: boolean;
  sessionError: string | null;
  unresolvedMistakesCount: number;
  dueRevisionCount: number;
  onUpdateFilter: <K extends keyof SentencePracticeFilter>(
    key: K,
    value: SentencePracticeFilter[K]
  ) => void;
  onStartSession: (override?: Partial<SentencePracticeFilter>, label?: string) => void;
}

const DIFFICULTY_OPTIONS: Array<{ value: DifficultyLevel | 'all'; labelEn: string; labelBn: string }> = [
  { value: 'all', labelEn: 'All Levels (Unlocked)', labelBn: 'সব স্তর (উন্মুক্ত)' },
  { value: 'beginner', labelEn: 'Beginner', labelBn: 'প্রাথমিক (Beginner)' },
  { value: 'elementary', labelEn: 'Elementary', labelBn: 'মৌলিক (Elementary)' },
  { value: 'intermediate', labelEn: 'Intermediate', labelBn: 'মধ্যম (Intermediate)' },
  { value: 'upper_intermediate', labelEn: 'Upper Intermediate', labelBn: 'উচ্চ-মধ্যম' },
  { value: 'advanced', labelEn: 'Advanced', labelBn: 'উন্নত (Advanced)' },
];

export function SentencePracticeHub({
  uiLanguage,
  filter,
  isStartingSession,
  sessionError,
  unresolvedMistakesCount,
  dueRevisionCount,
  onUpdateFilter,
  onStartSession,
}: SentencePracticeHubProps) {
  const isBn = uiLanguage === 'bn';

  return (
    <div className="space-y-6">
      {/* Quick Challenges & Smart Revision Launchers */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111821]">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
              {isBn ? 'দ্রুত চ্যালেঞ্জ ও স্মার্ট অনুশীলন' : 'Quick Challenges & Smart Practice'}
            </h2>
            <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">
              {isBn
                ? 'সব বিভাগ ও স্তর শুরু থেকেই উন্মুক্ত। বাংলা থেকে ইংরেজি বাক্য তৈরির যেকোনো চ্যালেঞ্জ শুরু করুন।'
                : 'All categories and difficulty levels are unlocked from the start. Launch a targeted writing challenge right away.'}
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <button
            type="button"
            disabled={isStartingSession}
            onClick={() =>
              onStartSession(
                {
                  challengeType: 'mixed_challenge',
                  mode: 'bangla_to_english',
                  categoryId: 'all',
                  difficulty: 'all',
                  grammarTopic: 'all',
                  sessionSize: 10,
                  timedMinutes: 0,
                  revisionOnly: false,
                  mistakesOnly: false,
                },
                isBn ? 'মিশ্র বাক্য চ্যালেঞ্জ (১০টি)' : 'Mixed Sentence Challenge (10)'
              )
            }
            className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-left transition-colors hover:border-emerald-500 hover:bg-emerald-50/50 dark:border-slate-800 dark:bg-slate-900/50 dark:hover:border-emerald-500 dark:hover:bg-emerald-950/20"
          >
            <Zap className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700 dark:text-emerald-400" />
            <div>
              <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {isBn ? 'মিশ্র বাক্য চ্যালেঞ্জ' : 'Mixed Sentence Challenge'}
              </div>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {isBn
                  ? 'সব বিভাগ থেকে ১০টি বাছাই করা বাংলা থেকে ইংরেজি বাক্য'
                  : '10 balanced Bangla-to-English sentences across all categories'}
              </p>
            </div>
          </button>

          <button
            type="button"
            disabled={isStartingSession}
            onClick={() =>
              onStartSession(
                {
                  challengeType: 'daily_conversation',
                  mode: 'situation_writing',
                  categoryId: 'all',
                  difficulty: 'all',
                  grammarTopic: 'all',
                  sessionSize: 10,
                  timedMinutes: 0,
                  revisionOnly: false,
                  mistakesOnly: false,
                },
                isBn ? 'দৈনন্দিন কথোপকথন চ্যালেঞ্জ' : 'Daily Conversation Challenge'
              )
            }
            className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-left transition-colors hover:border-emerald-500 hover:bg-emerald-50/50 dark:border-slate-800 dark:bg-slate-900/50 dark:hover:border-emerald-500 dark:hover:bg-emerald-950/20"
          >
            <MessageSquare className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700 dark:text-emerald-400" />
            <div>
              <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {isBn ? 'দৈনন্দিন কথোপকথন' : 'Daily Conversation Challenge'}
              </div>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {isBn
                  ? 'বাস্তব জীবন ও ব্যক্তিগত আলাপের পরিস্থিতি অনুযায়ী লেখা'
                  : 'Everyday situations, speaking prompts, and natural responses'}
              </p>
            </div>
          </button>

          <button
            type="button"
            disabled={isStartingSession}
            onClick={() =>
              onStartSession(
                {
                  challengeType: 'technical_challenge',
                  mode: 'technical_building',
                  categoryId: 'technology_cs',
                  difficulty: 'all',
                  grammarTopic: 'all',
                  sessionSize: 10,
                  timedMinutes: 0,
                  revisionOnly: false,
                  mistakesOnly: false,
                },
                isBn ? 'টেকনিক্যাল ও সিএস চ্যালেঞ্জ' : 'Technical & CS Sentence Challenge'
              )
            }
            className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-left transition-colors hover:border-emerald-500 hover:bg-emerald-50/50 dark:border-slate-800 dark:bg-slate-900/50 dark:hover:border-emerald-500 dark:hover:bg-emerald-950/20"
          >
            <Code2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700 dark:text-emerald-400" />
            <div>
              <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {isBn ? 'প্রযুক্তি ও সিএস চ্যালেঞ্জ' : 'Technical & CS Challenge'}
              </div>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {isBn
                  ? 'প্রোগ্রামিং, লিনাক্স, নেটওয়ার্ক, সাইবার নিরাপত্তা ও এআই বাক্য'
                  : 'Programming, Linux, Networking, Security, SQL & AI sentences'}
              </p>
            </div>
          </button>

          <button
            type="button"
            disabled={isStartingSession}
            onClick={() =>
              onStartSession(
                {
                  challengeType: 'timed_challenge',
                  mode: 'bangla_to_english',
                  categoryId: 'all',
                  difficulty: 'all',
                  grammarTopic: 'all',
                  sessionSize: 20,
                  timedMinutes: 5,
                  revisionOnly: false,
                  mistakesOnly: false,
                },
                isBn ? '৫ মিনিট স্পিড চ্যালেঞ্জ' : '5-Minute Timed Writing Challenge'
              )
            }
            className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-left transition-colors hover:border-emerald-500 hover:bg-emerald-50/50 dark:border-slate-800 dark:bg-slate-900/50 dark:hover:border-emerald-500 dark:hover:bg-emerald-950/20"
          >
            <Clock className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700 dark:text-emerald-400" />
            <div>
              <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {isBn ? '৫ মিনিট টাইমড চ্যালেঞ্জ' : '5-Min Timed Challenge'}
              </div>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {isBn
                  ? 'নির্ধারিত সময়ে দ্রুত ও নির্ভুল ইংরেজি বাক্য গঠনের পরীক্ষা'
                  : 'Build up to 20 sentences accurately before the 5-minute clock ends'}
              </p>
            </div>
          </button>

          <button
            type="button"
            disabled={isStartingSession}
            onClick={() =>
              onStartSession(
                {
                  challengeType: 'custom',
                  mode: 'bangla_to_english',
                  categoryId: 'all',
                  difficulty: 'all',
                  grammarTopic: 'all',
                  sessionSize: 20,
                  timedMinutes: 0,
                  revisionOnly: true,
                  mistakesOnly: false,
                },
                isBn ? 'স্মার্ট রিভিশন সেশন' : 'Smart Sentence Revision'
              )
            }
            className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-left transition-colors hover:border-emerald-500 hover:bg-emerald-50/50 dark:border-slate-800 dark:bg-slate-900/50 dark:hover:border-emerald-500 dark:hover:bg-emerald-950/20"
          >
            <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700 dark:text-emerald-400" />
            <div>
              <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {isBn ? 'স্মার্ট রিভিশন' : 'Smart Revision'}
                {dueRevisionCount > 0 ? (
                  <span className="ml-1.5 text-xs font-normal text-emerald-700 tabular-nums dark:text-emerald-400">
                    ({dueRevisionCount})
                  </span>
                ) : null}
              </div>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {isBn
                  ? 'কঠিন ও ভুলে যাওয়া বাক্যগুলো অগ্রাধিকার দিয়ে পুনর্চর্চা'
                  : 'Prioritizes due, difficult, and previously missed sentences'}
              </p>
            </div>
          </button>

          <button
            type="button"
            disabled={isStartingSession || unresolvedMistakesCount === 0}
            onClick={() =>
              onStartSession(
                {
                  challengeType: 'custom',
                  mode: 'bangla_to_english',
                  categoryId: 'all',
                  difficulty: 'all',
                  grammarTopic: 'all',
                  sessionSize: 20,
                  timedMinutes: 0,
                  revisionOnly: false,
                  mistakesOnly: true,
                },
                isBn ? 'ভুল বাক্যের পুনরায় অনুশীলন' : 'Practice My Mistake Sentences'
              )
            }
            className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-left transition-colors hover:border-emerald-500 hover:bg-emerald-50/50 disabled:cursor-not-allowed disabled:opacity-55 dark:border-slate-800 dark:bg-slate-900/50 dark:hover:border-emerald-500 dark:hover:bg-emerald-950/20"
          >
            <RotateCcw className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700 dark:text-emerald-400" />
            <div>
              <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {isBn ? 'আমার ভুলগুলো অনুশীলন' : 'Practice My Mistakes'}
                <span className="ml-1.5 text-xs font-normal text-slate-500 tabular-nums dark:text-slate-400">
                  ({unresolvedMistakesCount})
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {unresolvedMistakesCount > 0
                  ? isBn
                    ? 'আগের ভুল করা বাক্যগুলো আবার লিখে সংশোধন করুন'
                    : 'Retry previously incorrect sentences until mastered'
                  : isBn
                    ? 'এখনো কোনো অমীমাংসিত ভুল নেই'
                    : 'No unresolved sentence mistakes right now'}
              </p>
            </div>
          </button>
        </div>
      </section>

      {/* Custom 7-Mode Session Builder */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111821]">
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
          {isBn ? '৭টি অনুশীলন মোড ও কাস্টম সেশন' : '7 Practice Modes & Custom Session'}
        </h2>
        <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">
          {isBn
            ? 'অনুশীলনের ধরন, বিভাগ, ব্যাকরণের টপিক, কঠিনতা এবং সময় বা বাক্যের সংখ্যা নির্বাচন করুন।'
            : 'Choose your writing mode, category, difficulty level, grammar topic, and session length.'}
        </p>

        {/* Mode A-G Cards */}
        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {SENTENCE_PRACTICE_MODES.map((modeItem) => {
            const isSelected = filter.mode === modeItem.id;
            return (
              <button
                key={modeItem.id}
                type="button"
                onClick={() => {
                  onUpdateFilter('mode', modeItem.id);
                  onUpdateFilter('challengeType', 'custom');
                }}
                aria-pressed={isSelected}
                className={`rounded-xl border p-3.5 text-left transition-colors ${
                  isSelected
                    ? 'border-emerald-600 bg-emerald-50/70 dark:border-emerald-500 dark:bg-emerald-950/30'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-[#111821] dark:hover:border-slate-700 dark:hover:bg-slate-900/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                    {isBn ? `মোড ${modeItem.code}` : `Mode ${modeItem.code}`}
                  </span>
                </div>
                <div className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {isBn ? modeItem.labelBn : modeItem.labelEn}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  {isBn ? modeItem.descriptionBn : modeItem.descriptionEn}
                </p>
              </button>
            );
          })}
        </div>

        {/* Filter Selectors */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label
              htmlFor="sb-filter-category"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              {isBn ? 'বিভাগ (Category)' : 'Category'}
            </label>
            <select
              id="sb-filter-category"
              value={filter.categoryId}
              onChange={(e) =>
                onUpdateFilter('categoryId', e.target.value as SentenceCategoryId | 'all')
              }
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              <option value="all">{isBn ? 'সব বিভাগ (৬টি)' : 'All 6 Categories'}</option>
              {SENTENCE_CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {isBn ? cat.titleBn : cat.titleEn}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="sb-filter-difficulty"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              {isBn ? 'স্তর (Difficulty)' : 'Difficulty Level'}
            </label>
            <select
              id="sb-filter-difficulty"
              value={filter.difficulty}
              onChange={(e) =>
                onUpdateFilter('difficulty', e.target.value as DifficultyLevel | 'all')
              }
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              {DIFFICULTY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {isBn ? opt.labelBn : opt.labelEn}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="sb-filter-topic"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              {isBn ? 'ব্যাকরণ টপিক' : 'Grammar Topic'}
            </label>
            <select
              id="sb-filter-topic"
              value={filter.grammarTopic}
              onChange={(e) => onUpdateFilter('grammarTopic', e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              <option value="all">{isBn ? 'সব ব্যাকরণ টপিক' : 'All Grammar Topics'}</option>
              {SENTENCE_GRAMMAR_TOPICS.map((topic) => (
                <option key={topic} value={topic}>
                  {topic}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="sb-filter-size"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              {isBn ? 'বাক্যের সংখ্যা' : 'Sentences Count'}
            </label>
            <select
              id="sb-filter-size"
              value={filter.sessionSize}
              onChange={(e) =>
                onUpdateFilter('sessionSize', Number(e.target.value) as 10 | 20 | 30 | 50)
              }
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 tabular-nums focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              <option value={10}>{isBn ? '১০টি বাক্য' : '10 sentences'}</option>
              <option value={20}>{isBn ? '২০টি বাক্য' : '20 sentences'}</option>
              <option value={30}>{isBn ? '৩০টি বাক্য' : '30 sentences'}</option>
              <option value={50}>{isBn ? '৫০টি বাক্য' : '50 sentences'}</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="sb-filter-timer"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              {isBn ? 'সময়সীমা (ঐচ্ছিক)' : 'Timed Challenge'}
            </label>
            <select
              id="sb-filter-timer"
              value={filter.timedMinutes}
              onChange={(e) =>
                onUpdateFilter('timedMinutes', Number(e.target.value) as 0 | 3 | 5 | 10)
              }
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 tabular-nums focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              <option value={0}>{isBn ? 'সময়সীমা নেই' : 'Untimed'}</option>
              <option value={3}>{isBn ? '৩ মিনিট চ্যালেঞ্জ' : '3 minutes'}</option>
              <option value={5}>{isBn ? '৫ মিনিট চ্যালেঞ্জ' : '5 minutes'}</option>
              <option value={10}>{isBn ? '১০ মিনিট চ্যালেঞ্জ' : '10 minutes'}</option>
            </select>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={filter.revisionOnly}
                onChange={(e) => onUpdateFilter('revisionOnly', e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-600"
              />
              <span>{isBn ? 'শুধু রিভিশন অগ্রাধিকার' : 'Prioritize Due Revision'}</span>
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={filter.mistakesOnly}
                onChange={(e) => onUpdateFilter('mistakesOnly', e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-600"
              />
              <span>{isBn ? 'শুধু ভুল করা বাক্য' : 'Unresolved Mistakes Only'}</span>
            </label>
          </div>

          <button
            type="button"
            disabled={isStartingSession}
            onClick={() =>
              onStartSession({
                challengeType: filter.timedMinutes > 0 ? 'timed_challenge' : 'custom',
              })
            }
            className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-emerald-700 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 disabled:opacity-60 dark:bg-emerald-600 dark:hover:bg-emerald-500"
          >
            <Play className="h-4 w-4" aria-hidden="true" />
            <span>
              {isStartingSession
                ? isBn
                  ? 'প্রস্তুত হচ্ছে...'
                  : 'Preparing...'
                : isBn
                  ? 'বাক্য গঠন অনুশীলন শুরু করুন'
                  : 'Start Sentence Practice'}
            </span>
          </button>
        </div>

        {sessionError ? (
          <p
            role="alert"
            className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200"
          >
            {sessionError}
          </p>
        ) : null}
      </section>
    </div>
  );
}
