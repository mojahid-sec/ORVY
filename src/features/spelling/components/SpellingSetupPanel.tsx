import { Clock, Play, RotateCcw, Sparkles } from 'lucide-react';
import type {
  Category,
  DifficultyLevel,
  PartOfSpeech,
  SpellingChallengeMinutes,
  SpellingFilterState,
  SpellingPracticeMode,
  SpellingPracticeScope,
  SpellingSessionSize,
  SpellingUiLanguage,
} from '@/src/types/index.ts';

export interface SpellingSetupPanelProps {
  filters: SpellingFilterState;
  categories: readonly Category[];
  matchingPoolCount: number;
  isSeeding: boolean;
  isStartingSession: boolean;
  sessionError: string | null;
  uiLanguage: SpellingUiLanguage;
  onUpdateFilter: <K extends keyof SpellingFilterState>(
    key: K,
    value: SpellingFilterState[K]
  ) => void;
  onResetFilters: () => void;
  onStartSession: () => void;
}

const MODE_CARDS: ReadonlyArray<{
  id: SpellingPracticeMode;
  code: string;
  titleEn: string;
  titleBn: string;
  descEn: string;
  descBn: string;
}> = [
  {
    id: 'meaning_to_spelling',
    code: 'Mode A',
    titleEn: 'Bangla Meaning to English Spelling',
    titleBn: 'বাংলা অর্থ থেকে ইংরেজি বানান',
    descEn: 'See the Bangla meaning and type the accurate English word.',
    descBn: 'বাংলা অর্থ দেখে সঠিক ইংরেজি বানান লিখুন।',
  },
  {
    id: 'listen_and_spell',
    code: 'Mode B',
    titleEn: 'Listen and Spell',
    titleBn: 'শুনুন এবং বানান লিখুন',
    descEn: 'Hear the word using your Voice Studio settings and type what you hear.',
    descBn: 'ভয়েস স্টুডিও উচ্চারণ শুনে ইংরেজি শব্দটির বানান লিখুন।',
  },
  {
    id: 'missing_letters',
    code: 'Mode C',
    titleEn: 'Missing Letters',
    titleBn: 'বাদ পড়া অক্ষর পূরণ',
    descEn: 'Complete partially masked English words like C_mp_t_r.',
    descBn: 'C_mp_t_r-এর মতো অসম্পূর্ণ শব্দের বাদ পড়া অক্ষর পূরণ করুন।',
  },
  {
    id: 'word_correction',
    code: 'Mode D',
    titleEn: 'Word Correction',
    titleBn: 'ভুল বানান সংশোধন',
    descEn: 'Spot spelling mistakes in tricky words and learn why in Bangla.',
    descBn: 'ভুল বানান শনাক্ত করে ঠিক করুন এবং বাংলায় নিয়ম জানুন।',
  },
  {
    id: 'mixed',
    code: 'Mixed',
    titleEn: 'Mixed Practice (Modes A–D)',
    titleBn: 'মিশ্র অনুশীলন (সবগুলো মোড)',
    descEn: 'Rotate smoothly across meaning, listening, missing letters, and correction.',
    descBn: 'চারটি অনুশীলন মোড মিলিয়ে একসাথে বৈচিত্র্যময় অনুশীলন করুন।',
  },
];

const SESSION_SIZES: readonly SpellingSessionSize[] = [10, 20, 30, 50];

const SCOPE_OPTIONS: ReadonlyArray<{
  value: SpellingPracticeScope;
  labelEn: string;
  labelBn: string;
}> = [
  {
    value: 'all',
    labelEn: 'Smart Revision (All Words)',
    labelBn: 'স্মার্ট রিভিশন (সব শব্দ)',
  },
  {
    value: 'difficult_only',
    labelEn: 'Difficult Words Only',
    labelBn: 'শুধুমাত্র কঠিন শব্দ',
  },
  {
    value: 'wrong_only',
    labelEn: 'Previously Incorrect Only',
    labelBn: 'শুধুমাত্র ভুল হওয়া শব্দ',
  },
  {
    value: 'saved_only',
    labelEn: 'Personal Saved List Only',
    labelBn: 'শুধুমাত্র সংরক্ষিত শব্দ',
  },
];

const CHALLENGE_OPTIONS: ReadonlyArray<{
  value: SpellingChallengeMinutes;
  labelEn: string;
  labelBn: string;
}> = [
  { value: 0, labelEn: 'Untimed', labelBn: 'সময়সীমাহীন' },
  { value: 1, labelEn: '1 Min', labelBn: '১ মিনিট' },
  { value: 3, labelEn: '3 Min', labelBn: '৩ মিনিট' },
  { value: 5, labelEn: '5 Min', labelBn: '৫ মিনিট' },
];

const DIFFICULTY_OPTIONS: Array<{ value: DifficultyLevel | 'all'; labelEn: string; labelBn: string }> = [
  { value: 'all', labelEn: 'All Difficulty Levels', labelBn: 'সব স্তর (শুরু থেকেই উন্মুক্ত)' },
  { value: 'beginner', labelEn: 'Beginner', labelBn: 'শুরু (Beginner)' },
  { value: 'elementary', labelEn: 'Elementary', labelBn: 'প্রাথমিক (Elementary)' },
  { value: 'intermediate', labelEn: 'Intermediate', labelBn: 'মধ্যম (Intermediate)' },
  { value: 'upper_intermediate', labelEn: 'Upper Intermediate', labelBn: 'উচ্চ-মধ্যম' },
  { value: 'advanced', labelEn: 'Advanced', labelBn: 'উন্নত (Advanced)' },
];

const POS_OPTIONS: Array<{ value: PartOfSpeech | 'all'; label: string }> = [
  { value: 'all', label: 'All Parts of Speech' },
  { value: 'noun', label: 'Noun' },
  { value: 'verb', label: 'Verb' },
  { value: 'adjective', label: 'Adjective' },
  { value: 'adverb', label: 'Adverb' },
  { value: 'preposition', label: 'Preposition' },
  { value: 'conjunction', label: 'Conjunction' },
  { value: 'phrase', label: 'Phrase' },
];

export function SpellingSetupPanel({
  filters,
  categories,
  matchingPoolCount,
  isSeeding,
  isStartingSession,
  sessionError,
  uiLanguage,
  onUpdateFilter,
  onResetFilters,
  onStartSession,
}: SpellingSetupPanelProps) {
  const isBn = uiLanguage === 'bn';

  const groupedCategories = categories.reduce<Record<string, Category[]>>((acc, cat) => {
    const group = cat.groupName ?? 'Vocabulary';
    if (!acc[group]) {
      acc[group] = [];
    }
    acc[group]!.push(cat);
    return acc;
  }, {});

  const hasFilters =
    filters.practiceScope !== 'all' ||
    filters.challengeMinutes !== 0 ||
    filters.categoryId !== 'all' ||
    filters.difficulty !== 'all' ||
    filters.partOfSpeech !== 'all' ||
    filters.oxfordOnly;

  return (
    <section
      aria-label="Spelling practice setup"
      className="space-y-6 rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-[#111821]"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            {isBn ? 'বানান অনুশীলনের মোড ও কাস্টমাইজেশন' : 'Configure Your Spelling Session'}
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {isBn
              ? 'স্মার্ট রিভিশন স্বয়ংক্রিয়ভাবে ভুল ও কঠিন শব্দগুলোকে অগ্রাধিকার দেয় এবং পরিচিত শব্দ কম দেখায়।'
              : 'Smart Revision prioritizes due & misspelled words automatically while reducing repetition of words you consistently master.'}
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{isBn ? 'স্মার্ট রিভিশন সক্রিয়' : 'Smart Revision Active'}</span>
        </span>
      </div>

      {/* Mode Selection */}
      <div className="space-y-2.5">
        <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
          {isBn ? '১. অনুশীলন মোড বাছাই করুন' : '1. Choose Practice Mode'}
        </p>
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {MODE_CARDS.map((card) => {
            const isSelected = filters.mode === card.id;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => onUpdateFilter('mode', card.id)}
                aria-pressed={isSelected}
                className={`flex flex-col justify-between rounded-xl border p-4 text-left transition-colors ${
                  isSelected
                    ? 'border-emerald-600 bg-emerald-50/70 dark:border-emerald-500 dark:bg-emerald-950/40'
                    : 'border-slate-200 bg-slate-50/50 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900/40 dark:hover:bg-slate-800/70'
                }`}
              >
                <div>
                  <span
                    className={`text-[11px] font-semibold ${
                      isSelected
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {card.code}
                  </span>
                  <h3 className="mt-1 font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {isBn ? card.titleBn : card.titleEn}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {isBn ? card.descBn : card.descEn}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Practice Scope, Length & Optional Timed Challenge */}
      <div className="grid gap-4 border-t border-slate-100 pt-5 md:grid-cols-12 dark:border-slate-800">
        {/* Question Count: 10, 20, 30, 50 */}
        <div className="space-y-1.5 md:col-span-4">
          <p className="text-xs font-medium text-slate-700 dark:text-slate-300">
            {isBn ? '২. প্রশ্নের সংখ্যা' : '2. Questions Count'}
          </p>
          <div className="flex gap-1.5" role="group" aria-label="Spelling session length">
            {SESSION_SIZES.map((size) => {
              const active = filters.sessionSize === size;
              return (
                <button
                  key={size}
                  type="button"
                  onClick={() => onUpdateFilter('sessionSize', size)}
                  aria-pressed={active}
                  className={`min-h-10 flex-1 rounded-lg border text-xs font-semibold tabular-nums transition-colors ${
                    active
                      ? 'border-emerald-700 bg-emerald-700 text-white dark:border-emerald-600 dark:bg-emerald-600'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  {size}
                </button>
              );
            })}
          </div>
        </div>

        {/* Practice Word Scope */}
        <div className="space-y-1.5 md:col-span-4">
          <label
            htmlFor="spelling-scope-select"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            {isBn ? '৩. শব্দ উৎস (Scope)' : '3. Word Source'}
          </label>
          <select
            id="spelling-scope-select"
            value={filters.practiceScope}
            onChange={(e) =>
              onUpdateFilter('practiceScope', e.target.value as SpellingPracticeScope)
            }
            className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-800 focus:border-emerald-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            {SCOPE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {isBn ? opt.labelBn : opt.labelEn}
              </option>
            ))}
          </select>
        </div>

        {/* Optional Timed Spelling Challenge */}
        <div className="space-y-1.5 md:col-span-4">
          <p className="flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300">
            <Clock className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
            <span>
              {isBn ? '৪. টাইমড চ্যালেঞ্জ (ঐচ্ছিক)' : '4. Timed Challenge (Optional)'}
            </span>
          </p>
          <div className="flex gap-1.5" role="group" aria-label="Timed spelling challenge">
            {CHALLENGE_OPTIONS.map((opt) => {
              const active = filters.challengeMinutes === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onUpdateFilter('challengeMinutes', opt.value)}
                  aria-pressed={active}
                  className={`min-h-10 flex-1 rounded-lg border px-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-emerald-700 bg-emerald-700 text-white dark:border-emerald-600 dark:bg-emerald-600'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  {isBn ? opt.labelBn : opt.labelEn}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Category, Difficulty & Part of Speech */}
      <div className="grid gap-4 border-t border-slate-100 pt-4 md:grid-cols-3 dark:border-slate-800">
        {/* Category */}
        <div className="space-y-1.5">
          <label
            htmlFor="spelling-category-select"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            {isBn ? 'বিভাগ / টপিক' : 'Category'}
          </label>
          <select
            id="spelling-category-select"
            value={filters.categoryId}
            onChange={(e) => onUpdateFilter('categoryId', e.target.value)}
            className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-800 focus:border-emerald-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            <option value="all">
              {isBn ? 'সব বিভাগ (সাধারণ + টেকনিক্যাল)' : 'All Categories'}
            </option>
            {Object.entries(groupedCategories).map(([groupName, groupCats]) => (
              <optgroup key={groupName} label={groupName}>
                {groupCats.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>

        {/* Difficulty */}
        <div className="space-y-1.5">
          <label
            htmlFor="spelling-difficulty-select"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            {isBn ? 'কঠিন্য স্তর' : 'Difficulty'}
          </label>
          <select
            id="spelling-difficulty-select"
            value={filters.difficulty}
            onChange={(e) =>
              onUpdateFilter('difficulty', e.target.value as DifficultyLevel | 'all')
            }
            className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-800 focus:border-emerald-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            {DIFFICULTY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {isBn ? opt.labelBn : opt.labelEn}
              </option>
            ))}
          </select>
        </div>

        {/* Part of Speech */}
        <div className="space-y-1.5">
          <label
            htmlFor="spelling-pos-select"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            {isBn ? 'পদ প্রকরণ (Part of Speech)' : 'Part of Speech'}
          </label>
          <select
            id="spelling-pos-select"
            value={filters.partOfSpeech}
            onChange={(e) =>
              onUpdateFilter('partOfSpeech', e.target.value as PartOfSpeech | 'all')
            }
            className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-800 focus:border-emerald-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            {POS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Oxford 3000 toggle + Pool Indicator + Start Button */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-4">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={filters.oxfordOnly}
              onChange={(e) => onUpdateFilter('oxfordOnly', e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 accent-emerald-700"
            />
            <span>{isBn ? 'শুধুমাত্র Oxford 3000 শব্দ' : 'Oxford 3000 words only'}</span>
          </label>

          <span className="text-xs tabular-nums text-slate-500 dark:text-slate-400">
            {isSeeding
              ? isBn
                ? 'শব্দভান্ডার লোড হচ্ছে...'
                : 'Loading vocabulary database...'
              : isBn
                ? `${matchingPoolCount.toLocaleString()}টি উপযোগী শব্দ পাওয়া গেছে`
                : `${matchingPoolCount.toLocaleString()} matching words available`}
          </span>

          {hasFilters ? (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 underline hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>{isBn ? 'ফিল্টার রিসেট' : 'Reset Filters'}</span>
            </button>
          ) : null}
        </div>

        <button
          type="button"
          disabled={isSeeding || isStartingSession || matchingPoolCount === 0}
          onClick={onStartSession}
          className="inline-flex min-h-10 items-center gap-2 whitespace-nowrap rounded-lg bg-emerald-700 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-emerald-600 dark:hover:bg-emerald-500"
        >
          <Play className="h-4 w-4 fill-current" aria-hidden="true" />
          <span>
            {isStartingSession
              ? isBn
                ? 'সেশন প্রস্তুত হচ্ছে...'
                : 'Preparing Session...'
              : filters.challengeMinutes > 0
                ? isBn
                  ? `${filters.challengeMinutes} মিনিটের চ্যালেঞ্জ শুরু (${filters.sessionSize})`
                  : `Start ${filters.challengeMinutes}-Min Challenge (${filters.sessionSize})`
                : isBn
                  ? `${filters.sessionSize} শব্দের অনুশীলন শুরু করুন`
                  : `Start ${filters.sessionSize}-Word Practice`}
          </span>
        </button>
      </div>

      {sessionError ? (
        <div
          role="alert"
          className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-200"
        >
          {sessionError}
        </div>
      ) : null}
    </section>
  );
}
