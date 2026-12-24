import { Clock, Layers, PlayCircle, Sparkles } from 'lucide-react';
import {
  ALL_GRAMMAR_LESSONS,
  GRAMMAR_CATEGORIES,
  GRAMMAR_PRACTICE_MODES,
} from '@/src/data/grammar/index.ts';
import type {
  DifficultyLevel,
  GrammarCategoryId,
  GrammarChallengeMinutes,
  GrammarChallengeSize,
  GrammarPracticeConfig,
  GrammarPracticeModeFilter,
  GrammarUiLanguage,
} from '@/src/types/index.ts';

export interface GrammarPracticeHubProps {
  uiLanguage: GrammarUiLanguage;
  config: GrammarPracticeConfig;
  isStartingSession: boolean;
  sessionError: string | null;
  unresolvedMistakesCount: number;
  onUpdateConfig: <K extends keyof GrammarPracticeConfig>(
    key: K,
    value: GrammarPracticeConfig[K]
  ) => void;
  onStartSession: (override?: Partial<GrammarPracticeConfig>, label?: string) => void;
}

export function GrammarPracticeHub({
  uiLanguage,
  config,
  isStartingSession,
  sessionError,
  unresolvedMistakesCount,
  onUpdateConfig,
  onStartSession,
}: GrammarPracticeHubProps) {
  const isBn = uiLanguage === 'bn';

  const filteredTopics =
    config.categoryId === 'all'
      ? ALL_GRAMMAR_LESSONS
      : ALL_GRAMMAR_LESSONS.filter((l) => l.categoryId === config.categoryId);

  const challengePresets: Array<{
    id: GrammarPracticeConfig['challengeType'];
    titleEn: string;
    titleBn: string;
    descEn: string;
    descBn: string;
    config: Partial<GrammarPracticeConfig>;
  }> = [
    {
      id: 'mixed_grammar',
      titleEn: 'Mixed Grammar Challenge',
      titleBn: 'মিশ্র ব্যাকরণ চ্যালেঞ্জ',
      descEn: 'Balanced mix across all 5 categories & 8 exercise modes.',
      descBn: 'সব ৫টি বিভাগ ও ৮টি মোড থেকে মিশ্র প্রশ্ন।',
      config: {
        challengeType: 'mixed_grammar',
        mode: 'mixed',
        categoryId: 'all',
        lessonId: 'all',
        timedMinutes: 0,
        mistakesOnly: false,
        revisionOnly: false,
      },
    },
    {
      id: 'tense_challenge',
      titleEn: '12 Tenses Mastery Challenge',
      titleBn: '১২টি টেন্স চ্যালেঞ্জ',
      descEn: 'Focused drills across Present, Past, and Future tenses.',
      descBn: 'সব ১২টি কালের রূপান্তর ও ব্যবহার যাচাই করুন।',
      config: {
        challengeType: 'tense_challenge',
        mode: 'mixed',
        categoryId: 'tenses',
        lessonId: 'all',
        timedMinutes: 0,
        mistakesOnly: false,
        revisionOnly: false,
      },
    },
    {
      id: 'parts_of_speech',
      titleEn: 'Parts of Speech Challenge',
      titleBn: 'পদ প্রকরণ (Parts of Speech) চ্যালেঞ্জ',
      descEn: 'Identify nouns, pronouns, verbs, adjectives, adverbs & connectors.',
      descBn: 'বাক্যে শব্দের পদ ও ভূমিকা সঠিকভাবে শনাক্ত করুন।',
      config: {
        challengeType: 'parts_of_speech',
        mode: 'mixed',
        categoryId: 'basic_grammar',
        lessonId: 'all',
        timedMinutes: 0,
        mistakesOnly: false,
        revisionOnly: false,
      },
    },
    {
      id: 'sentence_correction_challenge',
      titleEn: 'Sentence Correction Challenge',
      titleBn: 'বাক্য শুদ্ধিকরণ চ্যালেঞ্জ',
      descEn: 'Fix real learner errors in tense, prepositions, and agreement.',
      descBn: 'বাস্তব ভুল সংশোধন করে নির্ভুল ইংরেজি বাক্য লিখুন।',
      config: {
        challengeType: 'sentence_correction_challenge',
        mode: 'mixed',
        categoryId: 'all',
        lessonId: 'all',
        timedMinutes: 0,
        mistakesOnly: false,
        revisionOnly: false,
      },
    },
  ];

  return (
    <div className="space-y-6">
      {sessionError ? (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-200"
        >
          {sessionError}
        </div>
      ) : null}

      {/* Custom Practice Builder */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111821]">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
              {isBn ? 'কাস্টম ব্যাকরণ অনুশীলন সেটআপ' : 'Custom Grammar Practice Setup'}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {isBn
                ? '৮টি অনুশীলন মোড, বিভাগ, অধ্যায় বা সময় নির্ধারণ করে অনুশীলন শুরু করুন।'
                : 'Choose any of the 8 interactive modes, category, specific topic, difficulty, and optional timer.'}
            </p>
          </div>
          {unresolvedMistakesCount > 0 ? (
            <button
              type="button"
              onClick={() =>
                onStartSession(
                  {
                    challengeType: 'custom',
                    mode: 'mixed',
                    categoryId: 'all',
                    lessonId: 'all',
                    difficulty: 'all',
                    questionCount: 20,
                    timedMinutes: 0,
                    mistakesOnly: true,
                    revisionOnly: false,
                  },
                  isBn ? 'ভুল প্রশ্ন পুনরায় অনুশীলন' : 'Fix Unresolved Mistakes'
                )
              }
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3.5 text-xs font-semibold text-amber-800 transition-colors hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="tabular-nums">
                {isBn
                  ? `ভুল সংশোধন (${unresolvedMistakesCount})`
                  : `Practice Mistakes (${unresolvedMistakesCount})`}
              </span>
            </button>
          ) : null}
        </div>

        {/* Interactive Mode Selector Grid */}
        <div className="mt-5">
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            {isBn ? 'অনুশীলন মোড নির্বাচন করুন (A–H):' : 'Select Practice Mode (A–H):'}
          </p>
          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            <button
              type="button"
              onClick={() => onUpdateConfig('mode', 'mixed')}
              aria-pressed={config.mode === 'mixed'}
              className={`rounded-lg border p-3 text-left transition-colors ${
                config.mode === 'mixed'
                  ? 'border-emerald-600 bg-emerald-50 text-emerald-900 dark:border-emerald-500 dark:bg-emerald-950/40 dark:text-emerald-100'
                  : 'border-slate-200 bg-slate-50/70 text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              <p className="text-xs font-bold">
                {isBn ? 'মিশ্র মোড (সবগুলো)' : 'Mixed Modes (All 8)'}
              </p>
              <p className="mt-0.5 text-[11px] opacity-80">
                {isBn
                  ? 'MCQ, শূন্যস্থান, অনুবাদ, বাক্য তৈরি ও সংশোধন একসাথে'
                  : 'Combines MCQ, blanks, translation, building & correction'}
              </p>
            </button>

            {GRAMMAR_PRACTICE_MODES.map((mode) => {
              const selected = config.mode === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() =>
                    onUpdateConfig('mode', mode.id as GrammarPracticeModeFilter)
                  }
                  aria-pressed={selected}
                  className={`rounded-lg border p-3 text-left transition-colors ${
                    selected
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-900 dark:border-emerald-500 dark:bg-emerald-950/40 dark:text-emerald-100'
                      : 'border-slate-200 bg-slate-50/70 text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  <p className="text-xs font-bold">
                    {mode.code}. {isBn ? mode.labelBn : mode.labelEn}
                  </p>
                  <p className="mt-0.5 text-[11px] opacity-80">
                    {isBn ? mode.descriptionBn : mode.descriptionEn}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selectors */}
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label
              htmlFor="grammar-practice-cat"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              {isBn ? 'বিভাগ' : 'Category'}
            </label>
            <select
              id="grammar-practice-cat"
              value={config.categoryId}
              onChange={(e) => {
                const nextCat = e.target.value as GrammarCategoryId | 'all';
                onUpdateConfig('categoryId', nextCat);
                onUpdateConfig('lessonId', 'all');
                onUpdateConfig('challengeType', 'custom');
              }}
              className="mt-1.5 min-h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              <option value="all">{isBn ? 'সব বিভাগ' : 'All Categories'}</option>
              {GRAMMAR_CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {isBn ? cat.titleBn : cat.titleEn}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="grammar-practice-topic"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              {isBn ? 'নির্দিষ্ট অধ্যায়' : 'Specific Topic'}
            </label>
            <select
              id="grammar-practice-topic"
              value={config.lessonId}
              onChange={(e) => {
                onUpdateConfig('lessonId', e.target.value);
                onUpdateConfig('challengeType', 'custom');
              }}
              className="mt-1.5 min-h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              <option value="all">{isBn ? 'সব অধ্যায়' : 'All Topics'}</option>
              {filteredTopics.map((lesson) => (
                <option key={lesson.id} value={lesson.id}>
                  {isBn ? lesson.titleBn : lesson.titleEn}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="grammar-practice-diff"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              {isBn ? 'স্তর' : 'Difficulty'}
            </label>
            <select
              id="grammar-practice-diff"
              value={config.difficulty}
              onChange={(e) =>
                onUpdateConfig('difficulty', e.target.value as DifficultyLevel | 'all')
              }
              className="mt-1.5 min-h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              <option value="all">{isBn ? 'সব স্তর' : 'All Levels'}</option>
              <option value="beginner">Beginner</option>
              <option value="elementary">Elementary</option>
              <option value="intermediate">Intermediate</option>
              <option value="upper_intermediate">Upper Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="grammar-practice-count"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              {isBn ? 'প্রশ্ন সংখ্যা' : 'Questions'}
            </label>
            <select
              id="grammar-practice-count"
              value={config.questionCount}
              onChange={(e) =>
                onUpdateConfig('questionCount', Number(e.target.value) as GrammarChallengeSize)
              }
              className="mt-1.5 min-h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-800 tabular-nums dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              <option value={10}>10 {isBn ? 'টি প্রশ্ন' : 'Questions'}</option>
              <option value={20}>20 {isBn ? 'টি প্রশ্ন' : 'Questions'}</option>
              <option value={30}>30 {isBn ? 'টি প্রশ্ন' : 'Questions'}</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="grammar-practice-timer"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              {isBn ? 'টাইমার (ঐচ্ছিক)' : 'Timer (Optional)'}
            </label>
            <select
              id="grammar-practice-timer"
              value={config.timedMinutes}
              onChange={(e) =>
                onUpdateConfig(
                  'timedMinutes',
                  Number(e.target.value) as GrammarChallengeMinutes
                )
              }
              className="mt-1.5 min-h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-800 tabular-nums dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              <option value={0}>{isBn ? 'সময়সীমা নেই' : 'Untimed'}</option>
              <option value={3}>3 {isBn ? 'মিনিট' : 'Minutes'}</option>
              <option value={5}>5 {isBn ? 'মিনিট' : 'Minutes'}</option>
              <option value={10}>10 {isBn ? 'মিনিট' : 'Minutes'}</option>
            </select>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={config.revisionOnly}
              onChange={(e) => onUpdateConfig('revisionOnly', e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-600"
            />
            <span>
              {isBn
                ? 'শুধু রিভিশন ও দুর্বল অধ্যায় অগ্রাধিকার দিন'
                : 'Prioritize Smart Revision & weak topics'}
            </span>
          </label>

          <button
            type="button"
            disabled={isStartingSession}
            onClick={() =>
              onStartSession(
                { challengeType: 'custom', mistakesOnly: false },
                isBn ? 'কাস্টম ব্যাকরণ অনুশীলন' : 'Custom Grammar Practice'
              )
            }
            className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-emerald-700 px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 disabled:opacity-60 dark:bg-emerald-600 dark:hover:bg-emerald-500"
          >
            <PlayCircle className="h-4 w-4" aria-hidden="true" />
            <span>
              {isStartingSession
                ? isBn
                  ? 'লোড হচ্ছে...'
                  : 'Preparing...'
                : isBn
                  ? 'অনুশীলন শুরু করুন'
                  : 'Start Practice Session'}
            </span>
          </button>
        </div>
      </section>

      {/* Quick Challenge Presets + Timed Challenges */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
            {isBn ? 'ঐচ্ছিক ব্যাকরণ চ্যালেঞ্জ ও টাইমড মোড' : 'Optional Grammar Challenges & Timed Mode'}
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {isBn
              ? 'সব চ্যালেঞ্জ শুরু থেকেই উন্মুক্ত'
              : 'All challenges are optional and open from day one'}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {challengePresets.map((preset) => (
            <div
              key={preset.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111821]"
            >
              <div>
                <div className="flex items-center gap-2 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isBn ? 'দ্রুত চ্যালেঞ্জ' : 'Quick Challenge'}</span>
                </div>
                <h3 className="mt-1.5 font-display text-base font-bold text-slate-900 dark:text-slate-100">
                  {isBn ? preset.titleBn : preset.titleEn}
                </h3>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                  {isBn ? preset.descBn : preset.descEn}
                </p>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {([10, 20, 30] as GrammarChallengeSize[]).map((size) => (
                  <button
                    key={size}
                    type="button"
                    disabled={isStartingSession}
                    onClick={() =>
                      onStartSession(
                        { ...preset.config, questionCount: size },
                        `${preset.titleEn} (${size} Q)`
                      )
                    }
                    className="inline-flex min-h-8 items-center rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700 tabular-nums transition-colors hover:border-emerald-600 hover:bg-emerald-50 hover:text-emerald-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    {size} {isBn ? 'প্রশ্ন' : 'Q'}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Timed Grammar Challenge Card */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111821]">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isBn ? 'সময়-নিয়ন্ত্রিত অনুশীলন' : 'Timed Grammar Challenge'}</span>
              </div>
              <h3 className="mt-1 font-display text-base font-bold text-slate-900 dark:text-slate-100">
                {isBn
                  ? 'নির্ধারিত সময়ে মিশ্র ব্যাকরণ চ্যালেঞ্জ'
                  : 'Beat the Clock — Timed Grammar Sprint'}
              </h3>
              <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                {isBn
                  ? '৩, ৫ বা ১০ মিনিটের চ্যালেঞ্জ বেছে নিন এবং দ্রুত নির্ভুল উত্তর দিন।'
                  : 'Choose 3, 5, or 10 minutes with 20 mixed grammar questions.'}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {([3, 5, 10] as GrammarChallengeMinutes[]).map((mins) => (
                <button
                  key={mins}
                  type="button"
                  disabled={isStartingSession}
                  onClick={() =>
                    onStartSession(
                      {
                        challengeType: 'timed_challenge',
                        mode: 'mixed',
                        categoryId: 'all',
                        lessonId: 'all',
                        difficulty: 'all',
                        questionCount: mins === 3 ? 10 : mins === 5 ? 20 : 30,
                        timedMinutes: mins,
                        mistakesOnly: false,
                        revisionOnly: false,
                      },
                      `Timed Challenge (${mins} min)`
                    )
                  }
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 text-xs font-semibold text-white tabular-nums transition-colors hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                >
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {mins} {isBn ? 'মিনিট' : 'Min'}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
