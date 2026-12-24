import { db, DEFAULT_LOCAL_USER_ID } from '@/src/database/index.ts';
import { getLocalDateKey } from '@/src/features/dashboard/services/dashboard.service.ts';
import type {
  Category,
  DifficultyLevel,
  MasteryLevel,
  Mistake,
  PaginatedResult,
  PracticeHistoryRecord,
  RevisionRecord,
  SavedSpellingWordItem,
  SpellingBackupExportPayload,
  SpellingCardMode,
  SpellingChallengeMinutes,
  SpellingDailyHistoryPoint,
  SpellingDataOperationResult,
  SpellingDataSummary,
  SpellingDifficultWordItem,
  SpellingEvaluationResult,
  SpellingFilterState,
  SpellingOverviewMetrics,
  SpellingPracticeMode,
  SpellingQuestionItem,
  SpellingSearchWordSuggestion,
  SpellingUiLanguage,
  UserProgress,
  Word,
  WordMeaning,
  WrongAnswersFilterState,
  WrongWordListItem,
} from '@/src/types/index.ts';
import { generateId } from '@/src/utils/index.ts';

export const SPELLING_UI_LANG_STORAGE_KEY = 'orvy:spellingUiLanguage';
export const SPELLING_PREFS_STORAGE_KEY = 'orvy:spellingPrefs';

const CARD_MODES: readonly SpellingCardMode[] = [
  'meaning_to_spelling',
  'listen_and_spell',
  'missing_letters',
  'word_correction',
];

const DIFFICULTY_LABELS: Record<DifficultyLevel, string> = {
  beginner: 'Beginner',
  elementary: 'Elementary',
  intermediate: 'Intermediate',
  upper_intermediate: 'Upper Intermediate',
  advanced: 'Advanced',
};

export function getSpellingDifficultyLabel(level: DifficultyLevel): string {
  return DIFFICULTY_LABELS[level];
}

/**
 * Normalizes curly apostrophes and non-breaking/repeated whitespace so keyboard
 * input cleanly matches typography from datasets (e.g. `o’clock` vs `o'clock`).
 */
export function normalizeSpellingText(raw: string): string {
  return raw
    .replace(/[\u2018\u2019\u02BC]/g, "'")
    .replace(/\u00A0/g, ' ')
    .trim()
    .replace(/\s+/g, ' ');
}

export function isSpellableHeadword(headword: string): boolean {
  const normalized = normalizeSpellingText(headword);
  if (normalized.length < 2 || normalized.length > 40) {
    return false;
  }
  if (normalized.includes('/') || normalized.includes('(') || normalized.includes(')')) {
    return false;
  }
  return /^[a-zA-Z][a-zA-Z\s'-]*[a-zA-Z]$/.test(normalized);
}

/**
 * Generates an incomplete spelling pattern such as `C_mp_t_r` while preserving spaces,
 * hyphens, apostrophes, and at least one visible anchor letter.
 */
export function generateMissingLettersPattern(headword: string): string {
  const cleanHeadword = normalizeSpellingText(headword);
  const chars = Array.from(cleanHeadword);
  const letterIndices: number[] = [];

  for (let i = 0; i < chars.length; i += 1) {
    if (/[a-zA-Z]/.test(chars[i] ?? '')) {
      letterIndices.push(i);
    }
  }

  if (letterIndices.length < 2) {
    return cleanHeadword;
  }

  const targetMaskCount =
    letterIndices.length <= 3
      ? 1
      : Math.max(2, Math.min(letterIndices.length - 2, Math.round(letterIndices.length * 0.42)));

  const maskedIndices = new Set<number>();
  const startFrom = letterIndices.length >= 3 ? 1 : 0;

  // First pass: prefer vowels in interior positions (creates natural hints like C_mp_t_r).
  for (
    let idx = startFrom;
    idx < letterIndices.length && maskedIndices.size < targetMaskCount;
    idx += 1
  ) {
    const charIdx = letterIndices[idx]!;
    const ch = (chars[charIdx] ?? '').toLowerCase();
    if ('aeiou'.includes(ch)) {
      maskedIndices.add(charIdx);
    }
  }

  // Second pass: evenly hide alternating remaining interior letters if needed.
  for (
    let step = startFrom + 1;
    step < letterIndices.length && maskedIndices.size < targetMaskCount;
    step += 2
  ) {
    maskedIndices.add(letterIndices[step]!);
  }

  // Final pass: guarantee at least one hidden character if word had no vowels/short length.
  if (maskedIndices.size === 0) {
    const fallbackIdx = letterIndices[Math.min(1, letterIndices.length - 1)]!;
    maskedIndices.add(fallbackIdx);
  }

  return chars.map((ch, idx) => (maskedIndices.has(idx) ? '_' : ch)).join('');
}

interface MisspellingRuleResult {
  misspelled: string;
  explanationBangla: string;
  explanationEnglish: string;
}

/**
 * Deterministically creates a realistic English spelling mistake and a clear
 * Bangla + English explanation of what needs correction.
 */
export function generateRealisticMisspelling(headword: string): MisspellingRuleResult {
  const original = normalizeSpellingText(headword);
  const lower = original.toLowerCase();

  const preserveLeadingCase = (candidate: string): string => {
    if (!candidate) {
      return candidate;
    }
    const first = original[0] ?? '';
    if (first >= 'A' && first <= 'Z') {
      return candidate[0]!.toUpperCase() + candidate.slice(1);
    }
    return candidate;
  };

  // 1. Double-letter omission (e.g. programming -> programing, address -> addres)
  const doubleLetterMatch = lower.match(/([a-z])\1/);
  if (doubleLetterMatch && doubleLetterMatch.index !== undefined) {
    const doubled = doubleLetterMatch[0];
    const single = doubleLetterMatch[1]!;
    const idx = doubleLetterMatch.index;
    const candidate = preserveLeadingCase(
      lower.slice(0, idx) + single + lower.slice(idx + 2)
    );
    if (candidate.toLowerCase() !== lower) {
      return {
        misspelled: candidate,
        explanationBangla: `ভুল: '${candidate}' — এখানে '${single}' এর পরিবর্তে জোড়া বর্ণ '${doubled}' হবে। সঠিক বানান: '${original}'।`,
        explanationEnglish: `Missing double letter '${doubled}' (written as '${single}' in '${candidate}').`,
      };
    }
  }

  // 2. Classic ie <-> ei confusion
  if (lower.includes('ie')) {
    const candidate = preserveLeadingCase(lower.replace('ie', 'ei'));
    if (candidate.toLowerCase() !== lower) {
      return {
        misspelled: candidate,
        explanationBangla: `ভুল: '${candidate}' — এখানে 'ei' নয়, 'ie' ক্রমে বসবে। সঠিক বানান: '${original}'।`,
        explanationEnglish: `Vowel order confusion: replace 'ei' with 'ie'.`,
      };
    }
  }
  if (lower.includes('ei')) {
    const candidate = preserveLeadingCase(lower.replace('ei', 'ie'));
    if (candidate.toLowerCase() !== lower) {
      return {
        misspelled: candidate,
        explanationBangla: `ভুল: '${candidate}' — এখানে 'ie' নয়, 'ei' ক্রমে বসবে। সঠিক বানান: '${original}'।`,
        explanationEnglish: `Vowel order confusion: replace 'ie' with 'ei'.`,
      };
    }
  }

  // 3. Phonetic pattern substitutions (-tion -> -sion, ph -> f, qu -> kw)
  const phoneticRules: Array<{
    search: string;
    replace: string;
    bn: string;
    en: string;
  }> = [
    {
      search: 'tion',
      replace: 'sion',
      bn: "প্রত্যয় ভুল: এখানে '-sion' নয়, '-tion' হবে।",
      en: "Suffix spelling: use '-tion' instead of '-sion'.",
    },
    {
      search: 'sion',
      replace: 'tion',
      bn: "প্রত্যয় ভুল: এখানে '-tion' নয়, '-sion' হবে।",
      en: "Suffix spelling: use '-sion' instead of '-tion'.",
    },
    {
      search: 'ph',
      replace: 'f',
      bn: "ধ্বনি-বানান ভুল: এখানে 'f' এর বদলে 'ph' বসবে।",
      en: "Digraph spelling: use 'ph' instead of 'f'.",
    },
    {
      search: 'qu',
      replace: 'kw',
      bn: "বর্ণগুচ্ছ ভুল: এখানে 'kw' নয়, 'qu' হবে।",
      en: "Use 'qu' instead of phonetic 'kw'.",
    },
    {
      search: 'ck',
      replace: 'k',
      bn: "এখানে শুধু 'k' নয়, 'ck' বসবে।",
      en: "Use 'ck' rather than single 'k'.",
    },
    {
      search: 'th',
      replace: 't',
      bn: "এখানে 't' এর পরিবর্তে 'th' বর্ণগুচ্ছ হবে।",
      en: "Missing 'h' in the 'th' digraph.",
    },
  ];

  for (const rule of phoneticRules) {
    if (lower.includes(rule.search)) {
      const candidate = preserveLeadingCase(lower.replace(rule.search, rule.replace));
      if (candidate.toLowerCase() !== lower) {
        return {
          misspelled: candidate,
          explanationBangla: `ভুল: '${candidate}' — ${rule.bn} সঠিক বানান: '${original}'।`,
          explanationEnglish: rule.en,
        };
      }
    }
  }

  // 4. Silent trailing 'e' dropped (for words ending in consonant + e, len >= 5)
  if (lower.length >= 5 && /[bcdfghjklmnpqrstvwxyz]e$/.test(lower)) {
    const candidate = preserveLeadingCase(lower.slice(0, -1));
    if (candidate.toLowerCase() !== lower) {
      return {
        misspelled: candidate,
        explanationBangla: `ভুল: '${candidate}' — শব্দের শেষে উহ্য থাকা 'e' বর্ণটি বাদ পড়েছে। সঠিক বানান: '${original}'।`,
        explanationEnglish: `Missing silent ending '-e' at the end of '${original}'.`,
      };
    }
  }

  // 5. Adjacent interior letter transposition (for length >= 4)
  if (lower.length >= 4) {
    const chars = Array.from(lower);
    for (let i = 1; i < chars.length - 1; i += 1) {
      const a = chars[i]!;
      const b = chars[i + 1]!;
      if (/[a-z]/.test(a) && /[a-z]/.test(b) && a !== b) {
        const swapped = [...chars];
        swapped[i] = b;
        swapped[i + 1] = a;
        const candidate = preserveLeadingCase(swapped.join(''));
        if (candidate.toLowerCase() !== lower) {
          return {
            misspelled: candidate,
            explanationBangla: `ভুল: '${candidate}' — এখানে '${b}${a}' বর্ণ দুটির ক্রম উল্টে গেছে; সঠিকভাবে '${a}${b}' বসবে। সঠিক বানান: '${original}'।`,
            explanationEnglish: `Transposed letters '${b}${a}' should be ordered '${a}${b}'.`,
          };
        }
      }
    }
  }

  // 6. Single vowel substitution for short words (len >= 2)
  const vowelSwap: Record<string, string> = {
    a: 'e',
    e: 'a',
    i: 'e',
    o: 'u',
    u: 'o',
  };
  const chars = Array.from(lower);
  for (let i = 0; i < chars.length; i += 1) {
    const ch = chars[i]!;
    if (vowelSwap[ch]) {
      const modified = [...chars];
      modified[i] = vowelSwap[ch]!;
      const candidate = preserveLeadingCase(modified.join(''));
      if (candidate.toLowerCase() !== lower) {
        return {
          misspelled: candidate,
          explanationBangla: `ভুল: '${candidate}' — এখানে ভুল স্বরবর্ণ '${vowelSwap[ch]}' ব্যবহৃত হয়েছে; সঠিক স্থানে '${ch}' বসবে। সঠিক বানান: '${original}'।`,
          explanationEnglish: `Replace incorrect vowel '${vowelSwap[ch]}' with '${ch}'.`,
        };
      }
    }
  }

  // Absolute fallback if a word has no standard vowels (e.g. "dry")
  const fallback = preserveLeadingCase(`${lower}e`);
  return {
    misspelled: fallback,
    explanationBangla: `ভুল: '${fallback}' — এখানে অতিরিক্ত বর্ণ যুক্ত হয়েছে। সঠিক বানান: '${original}'।`,
    explanationEnglish: `Extra letter added; correct spelling is '${original}'.`,
  };
}

function levenshteinDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[] = Array.from({ length: n + 1 }, (_, j) => j);

  for (let i = 1; i <= m; i += 1) {
    let prevDiag = dp[0]!;
    dp[0] = i;
    for (let j = 1; j <= n; j += 1) {
      const temp = dp[j]!;
      if (a[i - 1] === b[j - 1]) {
        dp[j] = prevDiag;
      } else {
        dp[j] = 1 + Math.min(prevDiag, dp[j]!, dp[j - 1]!);
      }
      prevDiag = temp;
    }
  }

  return dp[n] ?? Math.max(m, n);
}

/**
 * Smart Spelling Evaluation:
 * - Trims outer spaces & normalizes apostrophe typography (`’` -> `'`).
 * - Compares case-insensitively on exact orthography.
 * - Rejects misplaced internal spaces (e.g. `comp uter` != `computer`) and typos.
 * - Detects near-misses for encouraging, clear bilingual feedback.
 */
export function evaluateSpellingAnswer(
  expectedHeadword: string,
  rawUserAnswer: string
): SpellingEvaluationResult {
  const cleanExpected = normalizeSpellingText(expectedHeadword);
  const cleanUser = normalizeSpellingText(rawUserAnswer);
  const normalizedExpected = cleanExpected.toLowerCase();
  const normalizedUserAnswer = cleanUser.toLowerCase();

  if (!normalizedUserAnswer) {
    return {
      isCorrect: false,
      isNearMiss: false,
      normalizedUserAnswer: '',
      normalizedExpected,
      feedbackTitleEn: 'No Answer Entered',
      feedbackTitleBn: 'কোনো উত্তর লেখা হয়নি',
      feedbackDetailEn: `Enter the spelling for "${cleanExpected}" or skip to review later.`,
      feedbackDetailBn: `"${cleanExpected}" শব্দটির সঠিক বানান লিখে জমা দিন অথবা পরে অনুশীলনের জন্য স্কিপ করুন।`,
    };
  }

  if (normalizedUserAnswer === normalizedExpected) {
    const exactCaseMatch = cleanUser === cleanExpected;
    return {
      isCorrect: true,
      isNearMiss: false,
      normalizedUserAnswer,
      normalizedExpected,
      feedbackTitleEn: exactCaseMatch ? 'Accurate Spelling!' : 'Correct Spelling!',
      feedbackTitleBn: 'সঠিক বানান হয়েছে!',
      feedbackDetailEn: exactCaseMatch
        ? `Great job — "${cleanExpected}" is spelled accurately.`
        : `Correct spelling! Standard capitalization is "${cleanExpected}".`,
      feedbackDetailBn: `দারুণ হয়েছে — "${cleanExpected}" শব্দটির বানান সঠিকভাবে লিখেছেন।`,
    };
  }

  const distance = levenshteinDistance(normalizedUserAnswer, normalizedExpected);
  const isNearMiss =
    distance <= 1 || (normalizedExpected.length >= 6 && distance <= 2);

  return {
    isCorrect: false,
    isNearMiss,
    normalizedUserAnswer,
    normalizedExpected,
    feedbackTitleEn: isNearMiss
      ? 'So Close! Let’s Check One Detail'
      : 'Keep Going — Review & Try Again',
    feedbackTitleBn: isNearMiss
      ? 'প্রায় হয়ে গিয়েছিল! সামান্য পার্থক্য হয়েছে'
      : 'কোনো সমস্যা নেই — সঠিক বানানটি দেখে নিন',
    feedbackDetailEn: isNearMiss
      ? `You wrote "${cleanUser}". Notice how "${cleanExpected}" is spelled just ${distance === 1 ? 'one character' : 'two characters'} differently.`
      : `You wrote "${cleanUser}". Compare letter by letter with "${cleanExpected}" and review it in Wrong Words.`,
    feedbackDetailBn: isNearMiss
      ? `আপনি লিখেছেন "${cleanUser}" — সঠিক বানান "${cleanExpected}"-এর খুব কাছাকাছি ছিলেন। অক্ষরের পার্থক্যটি খেয়াল করুন।`
      : `আপনি লিখেছেন "${cleanUser}"। সঠিক বানান "${cleanExpected}" অক্ষরে অক্ষরে মিলিয়ে দেখুন, পরের বার আরও সহজে মনে থাকবে।`,
  };
}

function buildQuestionFromWord(
  word: Word,
  primaryMeaning: WordMeaning | undefined,
  requestedMode: SpellingPracticeMode,
  index: number
): SpellingQuestionItem {
  const cleanHeadword = normalizeSpellingText(word.headword);
  const resolvedMode: SpellingCardMode =
    requestedMode === 'mixed' ? CARD_MODES[index % CARD_MODES.length]! : requestedMode;

  const banglaMeaning =
    primaryMeaning?.primaryBanglaMeaning?.trim() || word.primaryBanglaMeaning.trim();
  const englishDefinition =
    primaryMeaning?.simpleDefinition?.trim() || primaryMeaning?.definition?.trim();
  const partOfSpeech = primaryMeaning?.partOfSpeech ?? word.partsOfSpeech[0];

  const maskedPattern =
    resolvedMode === 'missing_letters'
      ? generateMissingLettersPattern(cleanHeadword)
      : undefined;

  const correctionInfo =
    resolvedMode === 'word_correction'
      ? generateRealisticMisspelling(cleanHeadword)
      : null;

  let explanationBangla = `শব্দটি "${cleanHeadword}"`;
  if (word.pronunciation?.trim()) {
    explanationBangla += ` (উচ্চারণ: ${word.pronunciation.trim()})`;
  }
  explanationBangla += ` — বাংলা অর্থ: ${banglaMeaning}।`;
  if (correctionInfo) {
    explanationBangla = correctionInfo.explanationBangla;
  }

  let explanationEnglish = `Correct spelling: "${cleanHeadword}"`;
  if (englishDefinition) {
    explanationEnglish += ` — ${englishDefinition}`;
  }
  if (correctionInfo) {
    explanationEnglish = `${correctionInfo.explanationEnglish} Correct spelling: "${cleanHeadword}".`;
  }

  return {
    id: `sq-${word.id}-${resolvedMode}-${index}`,
    wordId: word.id,
    headword: cleanHeadword,
    normalizedHeadword: word.normalizedHeadword,
    banglaMeaning,
    banglaPronunciation: word.pronunciation?.trim() || undefined,
    partOfSpeech,
    difficulty: word.difficulty,
    cefrLevel: word.cefrLevel,
    englishDefinition,
    cardMode: resolvedMode,
    maskedPattern,
    misspelledPrompt: correctionInfo?.misspelled,
    explanationBangla,
    explanationEnglish,
  };
}

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j]!, arr[i]!];
  }
  return arr;
}

function matchesWordFilters(word: Word, filters: SpellingFilterState): boolean {
  if (!word || !word.primaryBanglaMeaning || !word.primaryBanglaMeaning.trim()) {
    return false;
  }
  if (!isSpellableHeadword(word.headword)) {
    return false;
  }
  if (filters.categoryId !== 'all' && !word.categoryIds.includes(filters.categoryId)) {
    return false;
  }
  if (filters.oxfordOnly && !word.tags.includes('oxford-3000')) {
    return false;
  }
  if (filters.partOfSpeech !== 'all' && !word.partsOfSpeech.includes(filters.partOfSpeech)) {
    return false;
  }
  if (filters.difficulty !== 'all' && word.difficulty !== filters.difficulty) {
    return false;
  }
  return true;
}

function deduplicateWordsByNormalized(words: readonly Word[]): Word[] {
  const seen = new Set<string>();
  const result: Word[] = [];
  for (const word of words) {
    if (!word || !word.normalizedHeadword || seen.has(word.normalizedHeadword)) {
      continue;
    }
    seen.add(word.normalizedHeadword);
    result.push(word);
  }
  return result;
}

/**
 * Queries candidate words matching filters and scope cleanly via indexed Dexie lookups.
 * Avoids loading the entire database into React state.
 */
async function queryCandidateSpellingWords(
  filters: SpellingFilterState,
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<Word[]> {
  if (filters.practiceScope === 'wrong_only') {
    const unresolved = await getDeduplicatedSpellingMistakes(userId, false);
    const ids = Array.from(new Set(unresolved.map((m) => m.itemId)));
    if (ids.length === 0) {
      return [];
    }
    const words = (await db.words.bulkGet(ids)).filter((w): w is Word => Boolean(w));
    return deduplicateWordsByNormalized(words.filter((w) => matchesWordFilters(w, filters)));
  }

  if (filters.practiceScope === 'saved_only') {
    const savedProgress = await db.userProgress
      .where('userId')
      .equals(userId)
      .filter((p) => p.itemType === 'spelling' && Boolean(p.savedForSpelling))
      .toArray();
    const ids = Array.from(new Set(savedProgress.map((p) => p.itemId)));
    if (ids.length === 0) {
      return [];
    }
    const words = (await db.words.bulkGet(ids)).filter((w): w is Word => Boolean(w));
    return deduplicateWordsByNormalized(words.filter((w) => matchesWordFilters(w, filters)));
  }

  if (filters.practiceScope === 'difficult_only') {
    const [unresolved, difficultProg] = await Promise.all([
      getDeduplicatedSpellingMistakes(userId, false),
      db.userProgress
        .where('userId')
        .equals(userId)
        .filter(
          (p) =>
            p.itemType === 'spelling' &&
            (Boolean(p.isDifficult) ||
              Boolean(p.savedForSpelling) ||
              p.incorrectCount > p.correctCount)
        )
        .toArray(),
    ]);
    const ids = Array.from(
      new Set([
        ...unresolved.map((m) => m.itemId),
        ...difficultProg.map((p) => p.itemId),
      ])
    );
    if (ids.length === 0) {
      return [];
    }
    const words = (await db.words.bulkGet(ids)).filter((w): w is Word => Boolean(w));
    return deduplicateWordsByNormalized(words.filter((w) => matchesWordFilters(w, filters)));
  }

  // Standard scope ('all'): use best Dexie index or bounded slice window.
  let baseWords: Word[];
  if (filters.categoryId !== 'all') {
    baseWords = await db.words.where('categoryIds').equals(filters.categoryId).toArray();
  } else if (filters.oxfordOnly) {
    baseWords = await db.words.where('tags').equals('oxford-3000').toArray();
  } else if (filters.partOfSpeech !== 'all') {
    baseWords = await db.words.where('partsOfSpeech').equals(filters.partOfSpeech).toArray();
  } else if (filters.difficulty !== 'all') {
    baseWords = await db.words.where('difficulty').equals(filters.difficulty).toArray();
  } else {
    const total = await db.words.count();
    const windowSize = 450;
    if (total <= windowSize) {
      baseWords = await db.words.toArray();
    } else {
      const randomOffset = Math.max(
        0,
        Math.floor(Math.random() * Math.max(1, total - windowSize))
      );
      baseWords = await db.words
        .orderBy('normalizedHeadword')
        .offset(randomOffset)
        .limit(windowSize)
        .toArray();
    }
  }

  return deduplicateWordsByNormalized(baseWords.filter((w) => matchesWordFilters(w, filters)));
}

export async function getMatchingSpellingPoolCount(
  filters: SpellingFilterState,
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<number> {
  if (
    filters.practiceScope === 'all' &&
    filters.categoryId === 'all' &&
    !filters.oxfordOnly &&
    filters.partOfSpeech === 'all' &&
    filters.difficulty === 'all'
  ) {
    return db.words.count();
  }
  const matched = await queryCandidateSpellingWords(filters, userId);
  return matched.length;
}

/**
 * Smart Revision prioritization:
 * - Tier 1 (Highest): Due spaced-revision words, unresolved mistakes, repeated errors.
 * - Tier 2 (Medium): Saved/difficult or unmastered words (`new`, `learning`, `familiar`).
 * - Tier 3 (Lowest): Consistently mastered words not yet due for review (reduced repetition).
 */
export async function buildSpellingSessionQuestions(
  filters: SpellingFilterState,
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<SpellingQuestionItem[]> {
  const candidates = await queryCandidateSpellingWords(filters, userId);
  if (candidates.length === 0) {
    return [];
  }

  const now = Date.now();
  const [spellingProgress, spellingMistakes, spellingRevisions] = await Promise.all([
    db.userProgress
      .where('userId')
      .equals(userId)
      .filter((p) => p.itemType === 'spelling')
      .toArray(),
    getDeduplicatedSpellingMistakes(userId, false),
    db.revision
      .where('userId')
      .equals(userId)
      .filter((r) => r.itemType === 'spelling')
      .toArray(),
  ]);

  const progressMap = new Map(spellingProgress.map((p) => [p.itemId, p]));
  const mistakeMap = new Map(spellingMistakes.map((m) => [m.itemId, m]));
  const revisionMap = new Map(spellingRevisions.map((r) => [r.itemId, r]));

  const highPriority: Array<{ word: Word; weight: number }> = [];
  const mediumPriority: Word[] = [];
  const lowPriorityMastered: Word[] = [];

  for (const word of candidates) {
    const prog = progressMap.get(word.id);
    const mistake = mistakeMap.get(word.id);
    const rev = revisionMap.get(word.id);

    const isMistakeDue = Boolean(mistake && !mistake.resolved);
    const isRevisionDue = Boolean(rev && rev.status === 'due' && rev.dueAt <= now);
    const hasHighErrorRatio = Boolean(prog && prog.incorrectCount > prog.correctCount);
    const isConsistentlyMastered = Boolean(
      prog &&
        prog.masteryLevel === 'mastered' &&
        prog.streakCount >= 2 &&
        !isMistakeDue &&
        !isRevisionDue
    );

    if (isMistakeDue || isRevisionDue || hasHighErrorRatio) {
      const weight =
        (mistake?.errorCount ?? 0) * 10 +
        (rev?.lapses ?? 0) * 5 +
        (prog?.incorrectCount ?? 0) * 3 +
        (prog?.savedForSpelling ? 2 : 0);
      highPriority.push({ word, weight });
    } else if (isConsistentlyMastered) {
      lowPriorityMastered.push(word);
    } else {
      mediumPriority.push(word);
    }
  }

  // Sort high-priority due/misspelled words by mistake frequency descending with light jitter
  highPriority.sort((a, b) => {
    if (b.weight !== a.weight) {
      return b.weight - a.weight;
    }
    return Math.random() - 0.5;
  });

  // Ensure Smart Revision mixes high-priority review words with fresh words naturally
  const prioritizedPool = [
    ...highPriority.map((entry) => entry.word),
    ...shuffleArray(mediumPriority),
    ...shuffleArray(lowPriorityMastered),
  ];

  const selectedWords = prioritizedPool.slice(0, filters.sessionSize);
  const selectedIds = selectedWords.map((w) => w.id);
  const meanings = await db.meanings.where('wordId').anyOf(selectedIds).toArray();
  const primaryMeaningByWord = new Map<string, WordMeaning>();

  for (const meaning of meanings.sort((a, b) => a.order - b.order)) {
    if (!primaryMeaningByWord.has(meaning.wordId)) {
      primaryMeaningByWord.set(meaning.wordId, meaning);
    }
  }

  return selectedWords.map((word, index) =>
    buildQuestionFromWord(word, primaryMeaningByWord.get(word.id), filters.mode, index)
  );
}

export async function buildWrongWordsPracticeQuestions(
  mode: SpellingPracticeMode,
  limitCount: number = 20,
  specificWordIds?: readonly string[],
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<SpellingQuestionItem[]> {
  let targetWordIds: string[];

  if (specificWordIds && specificWordIds.length > 0) {
    targetWordIds = Array.from(new Set(specificWordIds)).slice(0, limitCount);
  } else {
    const unresolvedMistakes = await getDeduplicatedSpellingMistakes(userId, false);
    unresolvedMistakes.sort((a, b) => {
      if (b.errorCount !== a.errorCount) {
        return b.errorCount - a.errorCount;
      }
      return b.lastOccurredAt - a.lastOccurredAt;
    });

    targetWordIds = Array.from(new Set(unresolvedMistakes.map((m) => m.itemId))).slice(
      0,
      limitCount
    );
  }

  if (targetWordIds.length === 0) {
    return [];
  }

  const [words, meanings] = await Promise.all([
    db.words.bulkGet(targetWordIds),
    db.meanings.where('wordId').anyOf(targetWordIds).toArray(),
  ]);

  const primaryMeaningByWord = new Map<string, WordMeaning>();
  for (const meaning of meanings.sort((a, b) => a.order - b.order)) {
    if (!primaryMeaningByWord.has(meaning.wordId)) {
      primaryMeaningByWord.set(meaning.wordId, meaning);
    }
  }

  const validWords = words.filter(
    (w): w is Word =>
      Boolean(w && w.primaryBanglaMeaning?.trim() && isSpellableHeadword(w.headword))
  );

  return validWords.map((word, index) =>
    buildQuestionFromWord(word, primaryMeaningByWord.get(word.id), mode, index)
  );
}

export async function buildSavedWordsPracticeQuestions(
  mode: SpellingPracticeMode,
  limitCount: number = 20,
  specificWordIds?: readonly string[],
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<SpellingQuestionItem[]> {
  let targetWordIds: string[];

  if (specificWordIds && specificWordIds.length > 0) {
    targetWordIds = Array.from(new Set(specificWordIds)).slice(0, limitCount);
  } else {
    const savedRows = await db.userProgress
      .where('userId')
      .equals(userId)
      .filter((p) => p.itemType === 'spelling' && Boolean(p.savedForSpelling))
      .toArray();

    savedRows.sort((a, b) => a.masteryScore - b.masteryScore || b.updatedAt - a.updatedAt);
    targetWordIds = Array.from(new Set(savedRows.map((r) => r.itemId))).slice(0, limitCount);
  }

  if (targetWordIds.length === 0) {
    return [];
  }

  const [words, meanings] = await Promise.all([
    db.words.bulkGet(targetWordIds),
    db.meanings.where('wordId').anyOf(targetWordIds).toArray(),
  ]);

  const primaryMeaningByWord = new Map<string, WordMeaning>();
  for (const meaning of meanings.sort((a, b) => a.order - b.order)) {
    if (!primaryMeaningByWord.has(meaning.wordId)) {
      primaryMeaningByWord.set(meaning.wordId, meaning);
    }
  }

  const validWords = words.filter(
    (w): w is Word =>
      Boolean(w && w.primaryBanglaMeaning?.trim() && isSpellableHeadword(w.headword))
  );

  return validWords.map((word, index) =>
    buildQuestionFromWord(word, primaryMeaningByWord.get(word.id), mode, index)
  );
}

function calculateMasteryLevel(score: number, streak: number): MasteryLevel {
  if (score >= 85 && streak >= 2) {
    return 'mastered';
  }
  if (score >= 60) {
    return 'familiar';
  }
  if (score > 0) {
    return 'learning';
  }
  return 'new';
}

function mergeDuplicateMistakes(records: Mistake[]): {
  canonical: Mistake | null;
  duplicateIds: string[];
} {
  if (records.length === 0) {
    return { canonical: null, duplicateIds: [] };
  }
  if (records.length === 1) {
    return { canonical: records[0]!, duplicateIds: [] };
  }

  const sorted = [...records].sort((a, b) => b.lastOccurredAt - a.lastOccurredAt);
  const newest = sorted[0]!;
  const totalErrors = sorted.reduce((sum, item) => sum + Math.max(1, item.errorCount), 0);
  const earliestCreated = sorted.reduce(
    (min, item) => Math.min(min, item.createdAt || item.lastOccurredAt),
    newest.createdAt || newest.lastOccurredAt
  );

  return {
    canonical: {
      ...newest,
      errorCount: totalErrors,
      createdAt: earliestCreated,
    },
    duplicateIds: sorted.slice(1).map((item) => item.id),
  };
}

async function getDeduplicatedSpellingMistakes(
  userId: string,
  includeResolved: boolean
): Promise<Mistake[]> {
  const raw = await db.mistakes
    .where('userId')
    .equals(userId)
    .filter((m) => m.module === 'spelling' && m.itemType === 'spelling')
    .toArray();

  const grouped = new Map<string, Mistake[]>();
  for (const row of raw) {
    const list = grouped.get(row.itemId) ?? [];
    list.push(row);
    grouped.set(row.itemId, list);
  }

  const merged: Mistake[] = [];
  for (const group of grouped.values()) {
    const { canonical } = mergeDuplicateMistakes(group);
    if (!canonical) {
      continue;
    }
    if (!includeResolved && canonical.resolved) {
      continue;
    }
    merged.push(canonical);
  }

  return merged;
}

export async function recordSpellingAttempt(
  question: SpellingQuestionItem,
  userAnswer: string,
  isSkipped: boolean,
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<SpellingEvaluationResult> {
  const evaluation = evaluateSpellingAnswer(question.headword, userAnswer);
  if (isSkipped) {
    return evaluation;
  }

  const now = Date.now();
  const oneDayMs = 24 * 60 * 60 * 1000;
  const cleanUserAnswer = normalizeSpellingText(userAnswer);

  await db.transaction('rw', [db.userProgress, db.mistakes, db.revision], async () => {
    // 1. Update or insert unique spelling progress record [userId + 'spelling' + wordId]
    const existingProgress = await db.userProgress
      .where('[userId+itemType+itemId]')
      .equals([userId, 'spelling', question.wordId])
      .first();

    const prevAttempts = existingProgress?.attemptsCount ?? 0;
    const prevCorrect = existingProgress?.correctCount ?? 0;
    const prevIncorrect = existingProgress?.incorrectCount ?? 0;
    const prevStreak = existingProgress?.streakCount ?? 0;
    const prevScore = existingProgress?.masteryScore ?? 0;

    const nextAttempts = prevAttempts + 1;
    const nextCorrect = prevCorrect + (evaluation.isCorrect ? 1 : 0);
    const nextIncorrect = prevIncorrect + (evaluation.isCorrect ? 0 : 1);
    const nextStreak = evaluation.isCorrect ? prevStreak + 1 : 0;
    const nextScore = evaluation.isCorrect
      ? Math.min(100, prevScore === 0 ? 55 : prevScore + 25)
      : Math.max(10, prevScore - 20);
    const nextMastery = calculateMasteryLevel(nextScore, nextStreak);
    const preserveSaved = Boolean(existingProgress?.savedForSpelling);

    const progressPayload: UserProgress = {
      id: existingProgress?.id ?? generateId('sprog'),
      userId,
      itemType: 'spelling',
      itemId: question.wordId,
      masteryLevel: nextMastery,
      masteryScore: nextScore,
      attemptsCount: nextAttempts,
      correctCount: nextCorrect,
      incorrectCount: nextIncorrect,
      streakCount: nextStreak,
      isDifficult: evaluation.isCorrect
        ? preserveSaved || (nextMastery !== 'mastered' && Boolean(existingProgress?.isDifficult))
        : true,
      savedForSpelling: preserveSaved,
      lastPracticedAt: now,
      nextReviewAt: evaluation.isCorrect
        ? now + oneDayMs * Math.max(1, nextStreak)
        : now,
      updatedAt: now,
      syncStatus: 'local',
    };

    await db.userProgress.put(progressPayload);

    // 2. Maintain deduplicated mistake entry [userId + 'spelling' + wordId]
    const matchingMistakes = await db.mistakes
      .where('[userId+itemType+itemId]')
      .equals([userId, 'spelling', question.wordId])
      .toArray();
    const { canonical: existingMistake, duplicateIds } =
      mergeDuplicateMistakes(matchingMistakes);

    if (duplicateIds.length > 0) {
      await db.mistakes.bulkDelete(duplicateIds);
    }

    if (!evaluation.isCorrect) {
      const promptLabel = `${question.cardMode}: ${question.banglaMeaning}`;
      if (existingMistake) {
        await db.mistakes.put({
          ...existingMistake,
          module: 'spelling',
          itemType: 'spelling',
          questionId: question.id,
          prompt: promptLabel,
          userAnswer: cleanUserAnswer,
          expectedAnswer: question.headword,
          errorCount: existingMistake.errorCount + 1,
          resolved: false,
          lastOccurredAt: now,
          syncStatus: 'local',
        });
      } else {
        await db.mistakes.add({
          id: generateId('smist'),
          userId,
          module: 'spelling',
          itemType: 'spelling',
          itemId: question.wordId,
          questionId: question.id,
          prompt: promptLabel,
          userAnswer: cleanUserAnswer,
          expectedAnswer: question.headword,
          errorCount: 1,
          resolved: false,
          lastOccurredAt: now,
          createdAt: now,
          syncStatus: 'local',
        });
      }
    } else if (existingMistake && !existingMistake.resolved) {
      await db.mistakes.put({
        ...existingMistake,
        resolved: true,
        lastOccurredAt: now,
        syncStatus: 'local',
      });
    }

    // 3. Sync Smart Revision record [userId + 'spelling' + wordId]
    const existingRevision = await db.revision
      .where('[userId+itemType+itemId]')
      .equals([userId, 'spelling', question.wordId])
      .first();

    if (!evaluation.isCorrect) {
      await db.revision.put({
        id: existingRevision?.id ?? generateId('srev'),
        userId,
        itemType: 'spelling',
        itemId: question.wordId,
        intervalDays: 1,
        easeFactor: Math.max(1.3, (existingRevision?.easeFactor ?? 2.5) - 0.2),
        repetitions: 0,
        lapses: (existingRevision?.lapses ?? 0) + 1,
        status: 'due',
        dueAt: now,
        lastReviewedAt: now,
        updatedAt: now,
        syncStatus: 'local',
      });
    } else if (existingRevision) {
      const nextReps = existingRevision.repetitions + 1;
      const nextInterval = Math.min(30, Math.max(1, existingRevision.intervalDays * 2));
      await db.revision.put({
        ...existingRevision,
        intervalDays: nextInterval,
        repetitions: nextReps,
        status: nextReps >= 3 ? 'graduated' : 'scheduled',
        dueAt: now + nextInterval * oneDayMs,
        lastReviewedAt: now,
        updatedAt: now,
        syncStatus: 'local',
      });
    }
  });

  return evaluation;
}

export async function recordSpellingSessionCompleted(
  sessionStartedAt: number,
  attempts: readonly { wordId: string; isCorrect: boolean; isSkipped: boolean }[],
  options?: {
    userId?: string;
    challengeDurationMinutes?: SpellingChallengeMinutes;
    practiceScope?: string;
  }
): Promise<void> {
  const userId = options?.userId ?? DEFAULT_LOCAL_USER_ID;
  const answered = attempts.filter((item) => !item.isSkipped);
  if (answered.length === 0) {
    return;
  }

  const now = Date.now();
  const questionsAttempted = answered.length;
  const questionsCorrect = answered.filter((item) => item.isCorrect).length;
  const accuracyPercent = Math.round((questionsCorrect / questionsAttempted) * 100);
  const durationSeconds = Math.max(
    1,
    Math.round((now - sessionStartedAt) / 1000)
  );

  await db.practiceHistory.add({
    id: generateId('hist'),
    userId,
    module: 'spelling',
    sessionStartedAt,
    sessionEndedAt: now,
    durationSeconds,
    questionsAttempted,
    questionsCorrect,
    accuracyPercent,
    itemIds: Array.from(new Set(answered.map((item) => item.wordId))),
    ...(options?.challengeDurationMinutes && options.challengeDurationMinutes > 0
      ? { challengeDurationMinutes: options.challengeDurationMinutes }
      : {}),
    ...(options?.practiceScope ? { practiceScope: options.practiceScope } : {}),
    syncStatus: 'local',
  });
}

function getDateFilterCutoffMs(dateFilter: WrongAnswersFilterState['dateFilter']): number | null {
  if (dateFilter === 'all') {
    return null;
  }
  const now = new Date();
  if (dateFilter === 'today') {
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return startOfDay.getTime();
  }
  const days = dateFilter === '7d' ? 7 : 30;
  return Date.now() - days * 24 * 60 * 60 * 1000;
}

/**
 * Full Wrong Answers Manager query supporting search (EN/BN/typed wrong answer),
 * category filter, date filter, resolved toggle, and pagination.
 */
export async function queryWrongWordsManager(
  filters: WrongAnswersFilterState,
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<PaginatedResult<WrongWordListItem>> {
  const [dedupedMistakes, categories, spellingProgress] = await Promise.all([
    getDeduplicatedSpellingMistakes(userId, filters.includeResolved),
    db.categories.toArray(),
    db.userProgress
      .where('userId')
      .equals(userId)
      .filter((p) => p.itemType === 'spelling' && Boolean(p.savedForSpelling))
      .toArray(),
  ]);

  const savedWordIds = new Set(spellingProgress.map((p) => p.itemId));
  const categoryNameById = new Map(categories.map((c) => [c.id, c.name]));

  const cutoffMs = getDateFilterCutoffMs(filters.dateFilter);
  const dateFiltered = cutoffMs
    ? dedupedMistakes.filter((m) => m.lastOccurredAt >= cutoffMs)
    : dedupedMistakes;

  dateFiltered.sort((a: Mistake, b: Mistake) => {
    if (a.resolved !== b.resolved) {
      return a.resolved ? 1 : -1;
    }
    return b.lastOccurredAt - a.lastOccurredAt;
  });

  const allMistakeWordIds = dateFiltered.map((m) => m.itemId);
  const words = allMistakeWordIds.length > 0 ? await db.words.bulkGet(allMistakeWordIds) : [];
  const wordById = new Map(words.filter((w): w is Word => Boolean(w)).map((w) => [w.id, w]));

  const searchLower = filters.searchQuery.trim().toLowerCase();

  const enriched: WrongWordListItem[] = [];
  for (const m of dateFiltered) {
    const word = wordById.get(m.itemId);
    const headword = word?.headword ?? m.expectedAnswer;
    const banglaMeaning = word?.primaryBanglaMeaning ?? m.prompt;
    const categoryIds = word?.categoryIds ?? [];

    if (filters.categoryId !== 'all' && !categoryIds.includes(filters.categoryId)) {
      continue;
    }

    if (searchLower) {
      const matchesHeadword = headword.toLowerCase().includes(searchLower);
      const matchesBangla = banglaMeaning.toLowerCase().includes(searchLower);
      const matchesWrongTyped = m.userAnswer.toLowerCase().includes(searchLower);
      if (!matchesHeadword && !matchesBangla && !matchesWrongTyped) {
        continue;
      }
    }

    enriched.push({
      mistakeId: m.id,
      wordId: m.itemId,
      headword,
      primaryBanglaMeaning: banglaMeaning,
      banglaPronunciation: word?.pronunciation?.trim() || undefined,
      difficulty: word?.difficulty ?? 'beginner',
      partsOfSpeech: word?.partsOfSpeech ?? [],
      categoryIds,
      categoryNames: categoryIds
        .map((cid) => categoryNameById.get(cid))
        .filter((name): name is string => Boolean(name)),
      errorCount: m.errorCount,
      lastWrongAnswer: m.userAnswer,
      lastOccurredAt: m.lastOccurredAt,
      createdAt: m.createdAt || m.lastOccurredAt,
      resolved: m.resolved,
      isSaved: savedWordIds.has(m.itemId),
    });
  }

  const total = enriched.length;
  const pageSize = Math.max(1, filters.pageSize);
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.max(1, Math.min(filters.page, totalPages));
  const offset = (safePage - 1) * pageSize;
  const items = enriched.slice(offset, offset + pageSize);

  return {
    items,
    total,
    page: safePage,
    pageSize,
    totalPages,
    hasNextPage: safePage < totalPages,
    hasPreviousPage: safePage > 1,
  };
}

export async function resolveWrongWordManually(
  wordId: string,
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<void> {
  const now = Date.now();
  await db.transaction('rw', db.mistakes, async () => {
    const matches = await db.mistakes
      .where('[userId+itemType+itemId]')
      .equals([userId, 'spelling', wordId])
      .toArray();
    const { canonical, duplicateIds } = mergeDuplicateMistakes(matches);
    if (duplicateIds.length > 0) {
      await db.mistakes.bulkDelete(duplicateIds);
    }
    if (canonical && !canonical.resolved) {
      await db.mistakes.put({
        ...canonical,
        resolved: true,
        lastOccurredAt: now,
        syncStatus: 'local',
      });
    }
  });
}

/**
 * Safely deletes selected wrong-answer records ONLY (`db.mistakes` where
 * `module === 'spelling' && itemType === 'spelling'`). Never deletes words,
 * progress stats, history, or non-spelling mistakes.
 */
export async function deleteWrongWordRecords(
  wordIds: readonly string[],
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<SpellingDataOperationResult> {
  const uniqueWordIds = Array.from(new Set(wordIds.filter(Boolean)));
  if (uniqueWordIds.length === 0) {
    return {
      ok: false,
      action: 'delete_wrong_words',
      affectedCount: 0,
      messageEn: 'No wrong-answer records were selected for deletion.',
      messageBn: 'মুছে ফেলার জন্য কোনো ভুল শব্দ নির্বাচন করা হয়নি।',
    };
  }

  try {
    let deletedRows = 0;

    await db.transaction('rw', db.mistakes, async () => {
      const targetWordSet = new Set(uniqueWordIds);
      const userSpellingMistakes = await db.mistakes
        .where('userId')
        .equals(userId)
        .filter(
          (m) =>
            m.module === 'spelling' &&
            m.itemType === 'spelling' &&
            targetWordSet.has(m.itemId)
        )
        .toArray();

      const idsToDelete = userSpellingMistakes.map((m) => m.id);
      if (idsToDelete.length > 0) {
        await db.mistakes.bulkDelete(idsToDelete);
        deletedRows = idsToDelete.length;
      }
    });

    return {
      ok: true,
      action: 'delete_wrong_words',
      affectedCount: deletedRows,
      messageEn:
        deletedRows === 1
          ? 'Removed 1 wrong-answer record.'
          : `Removed ${deletedRows} wrong-answer records.`,
      messageBn: `${deletedRows}টি ভুল শব্দের রেকর্ড মুছে ফেলা হয়েছে।`,
    };
  } catch (err: unknown) {
    return {
      ok: false,
      action: 'delete_wrong_words',
      affectedCount: 0,
      messageEn: 'Failed to delete selected wrong-answer records. Your data was left unchanged.',
      messageBn: 'নির্বাচিত ভুল শব্দগুলো মুছে ফেলা যায়নি। কোনো ডেটা পরিবর্তিত হয়নি।',
      errorMessage: err instanceof Error ? err.message : 'Database transaction failed',
    };
  }
}

/**
 * Action A: Clear Wrong Answers
 * Deletes ONLY spelling wrong-answer records in `db.mistakes`.
 * Preserves all spelling progress, practice history, saved words, and vocabulary.
 */
export async function clearAllWrongAnswers(
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<SpellingDataOperationResult> {
  try {
    let deletedCount = 0;

    await db.transaction('rw', db.mistakes, async () => {
      const spellingMistakes = await db.mistakes
        .where('userId')
        .equals(userId)
        .filter((m) => m.module === 'spelling' || m.itemType === 'spelling')
        .toArray();

      const ids = spellingMistakes.map((m) => m.id);
      if (ids.length > 0) {
        await db.mistakes.bulkDelete(ids);
        deletedCount = ids.length;
      }
    });

    return {
      ok: true,
      action: 'clear_wrong_answers',
      affectedCount: deletedCount,
      messageEn:
        deletedCount > 0
          ? `Cleared ${deletedCount} wrong-answer ${deletedCount === 1 ? 'record' : 'records'}. Spelling progress and session history remain intact.`
          : 'No wrong-answer records needed clearing.',
      messageBn:
        deletedCount > 0
          ? `${deletedCount}টি ভুল উত্তরের রেকর্ড মুছে ফেলা হয়েছে। আপনার বানান অগ্রগতি ও সেশন ইতিহাস সুরক্ষিত আছে।`
          : 'মুছে ফেলার মতো কোনো ভুল উত্তরের রেকর্ড পাওয়া যায়নি।',
    };
  } catch (err: unknown) {
    return {
      ok: false,
      action: 'clear_wrong_answers',
      affectedCount: 0,
      messageEn: 'Could not clear wrong-answer history due to a database error.',
      messageBn: 'ডাটাবেস ত্রুটির কারণে ভুল উত্তরের ইতিহাস মুছে ফেলা যায়নি।',
      errorMessage: err instanceof Error ? err.message : 'Transaction failed',
    };
  }
}

/**
 * Action B: Reset Spelling Progress
 * Resets spelling accuracy, correct/incorrect counters, spaced-revision schedules,
 * and daily spelling checklist status. Preserves vocabulary, saved personal spelling words,
 * and unrelated modules.
 */
export async function resetSpellingProgress(
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<SpellingDataOperationResult> {
  try {
    let affectedCount = 0;
    const now = Date.now();

    await db.transaction(
      'rw',
      [db.userProgress, db.revision, db.dailyActivities],
      async () => {
        const spellingProgress = await db.userProgress
          .where('userId')
          .equals(userId)
          .filter((p) => p.itemType === 'spelling')
          .toArray();

        const toDeleteIds: string[] = [];
        const toResetSaved: UserProgress[] = [];

        for (const row of spellingProgress) {
          if (row.savedForSpelling) {
            toResetSaved.push({
              ...row,
              masteryLevel: 'new',
              masteryScore: 0,
              attemptsCount: 0,
              correctCount: 0,
              incorrectCount: 0,
              streakCount: 0,
              isDifficult: true,
              savedForSpelling: true,
              lastPracticedAt: undefined,
              nextReviewAt: undefined,
              updatedAt: now,
              syncStatus: 'local',
            });
          } else {
            toDeleteIds.push(row.id);
          }
        }

        if (toDeleteIds.length > 0) {
          await db.userProgress.bulkDelete(toDeleteIds);
        }
        if (toResetSaved.length > 0) {
          await db.userProgress.bulkPut(toResetSaved);
        }

        const spellingRevisions = await db.revision
          .where('userId')
          .equals(userId)
          .filter((r) => r.itemType === 'spelling')
          .toArray();
        if (spellingRevisions.length > 0) {
          await db.revision.bulkDelete(spellingRevisions.map((r) => r.id));
        }

        const dailySpellingRecords = await db.dailyActivities
          .where('userId')
          .equals(userId)
          .filter((d) => d.activityId === 'daily-spelling' && d.completed)
          .toArray();
        if (dailySpellingRecords.length > 0) {
          await db.dailyActivities.bulkPut(
            dailySpellingRecords.map((d) => ({
              ...d,
              completed: false,
              completedAt: undefined,
              updatedAt: now,
              syncStatus: 'local',
            }))
          );
        }

        affectedCount =
          toDeleteIds.length +
          toResetSaved.length +
          spellingRevisions.length +
          dailySpellingRecords.length;
      }
    );

    return {
      ok: true,
      action: 'reset_progress',
      affectedCount,
      messageEn:
        'Spelling accuracy, counters, and daily spelling progress have been reset. Your saved words and Oxford 3000 vocabulary remain untouched.',
      messageBn:
        'বানানের নির্ভুলতা, সঠিক/ভুল হিসাব এবং দৈনিক বানান অগ্রগতি রিসেট হয়েছে। আপনার সংরক্ষিত শব্দ ও শব্দভান্ডার সম্পূর্ণ সুরক্ষিত আছে।',
    };
  } catch (err: unknown) {
    return {
      ok: false,
      action: 'reset_progress',
      affectedCount: 0,
      messageEn: 'Failed to reset spelling progress. No records were modified.',
      messageBn: 'বানান অগ্রগতি রিসেট করা যায়নি। কোনো ডেটা পরিবর্তিত হয়নি।',
      errorMessage: err instanceof Error ? err.message : 'Transaction failed',
    };
  }
}

/**
 * Action C: Clear Spelling Practice History
 * Deletes ONLY `db.practiceHistory` rows where `module === 'spelling'`.
 */
export async function clearSpellingPracticeHistory(
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<SpellingDataOperationResult> {
  try {
    let deletedCount = 0;

    await db.transaction('rw', db.practiceHistory, async () => {
      const spellingSessions = await db.practiceHistory
        .where('userId')
        .equals(userId)
        .filter((h) => h.module === 'spelling')
        .toArray();

      const ids = spellingSessions.map((h) => h.id);
      if (ids.length > 0) {
        await db.practiceHistory.bulkDelete(ids);
        deletedCount = ids.length;
      }
    });

    return {
      ok: true,
      action: 'clear_history',
      affectedCount: deletedCount,
      messageEn:
        deletedCount > 0
          ? `Cleared ${deletedCount} spelling practice ${deletedCount === 1 ? 'session' : 'sessions'}. Vocabulary and other modules remain unchanged.`
          : 'No spelling session history records were present.',
      messageBn:
        deletedCount > 0
          ? `${deletedCount}টি বানান অনুশীলনের সেশন ইতিহাস মুছে ফেলা হয়েছে।`
          : 'মুছে ফেলার মতো কোনো বানান সেশন ইতিহাস পাওয়া যায়নি।',
    };
  } catch (err: unknown) {
    return {
      ok: false,
      action: 'clear_history',
      affectedCount: 0,
      messageEn: 'Failed to clear spelling session history. Your data was preserved.',
      messageBn: 'বানান অনুশীলনের ইতিহাস মুছে ফেলা যায়নি।',
      errorMessage: err instanceof Error ? err.message : 'Transaction failed',
    };
  }
}

/**
 * Action D: Complete Spelling Reset
 * Atomically deletes ALL Spelling Practice user records across shared tables
 * (`mistakes`, `userProgress`, `revision`, `practiceHistory`, `dailyActivities`, `moduleAccess`)
 * strictly filtered to spelling identifiers, then restores spelling preferences to defaults.
 * Never touches Oxford 3000 words, meanings, Voice Studio settings, Reading, Listening, or Vocabulary data.
 */
export async function performCompleteSpellingReset(
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<SpellingDataOperationResult> {
  try {
    let totalDeleted = 0;

    await db.transaction(
      'rw',
      [
        db.mistakes,
        db.userProgress,
        db.revision,
        db.practiceHistory,
        db.dailyActivities,
        db.moduleAccess,
      ],
      async () => {
        const [mistakes, progress, revisions, history, dailySpelling, spellingAccess] =
          await Promise.all([
            db.mistakes
              .where('userId')
              .equals(userId)
              .filter((m) => m.module === 'spelling' || m.itemType === 'spelling')
              .toArray(),
            db.userProgress
              .where('userId')
              .equals(userId)
              .filter((p) => p.itemType === 'spelling')
              .toArray(),
            db.revision
              .where('userId')
              .equals(userId)
              .filter((r) => r.itemType === 'spelling')
              .toArray(),
            db.practiceHistory
              .where('userId')
              .equals(userId)
              .filter((h) => h.module === 'spelling')
              .toArray(),
            db.dailyActivities
              .where('userId')
              .equals(userId)
              .filter((d) => d.activityId === 'daily-spelling')
              .toArray(),
            db.moduleAccess
              .where('[userId+moduleId]')
              .equals([userId, 'spelling'])
              .toArray(),
          ]);

        if (mistakes.length > 0) {
          await db.mistakes.bulkDelete(mistakes.map((m) => m.id));
        }
        if (progress.length > 0) {
          await db.userProgress.bulkDelete(progress.map((p) => p.id));
        }
        if (revisions.length > 0) {
          await db.revision.bulkDelete(revisions.map((r) => r.id));
        }
        if (history.length > 0) {
          await db.practiceHistory.bulkDelete(history.map((h) => h.id));
        }
        if (dailySpelling.length > 0) {
          await db.dailyActivities.bulkDelete(dailySpelling.map((d) => d.id));
        }
        if (spellingAccess.length > 0) {
          await db.moduleAccess.bulkDelete(spellingAccess.map((a) => a.id));
        }

        totalDeleted =
          mistakes.length +
          progress.length +
          revisions.length +
          history.length +
          dailySpelling.length +
          spellingAccess.length;
      }
    );

    if (typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem(SPELLING_UI_LANG_STORAGE_KEY);
        window.localStorage.removeItem(SPELLING_PREFS_STORAGE_KEY);
      } catch {
        // Ignore storage removal errors.
      }
    }

    return {
      ok: true,
      action: 'complete_reset',
      affectedCount: totalDeleted,
      messageEn:
        'Complete Spelling Reset finished. Spelling Practice is restored to a fresh state while Oxford 3000 vocabulary, Bangla meanings, and all other modules remain intact.',
      messageBn:
        'সম্পূর্ণ বানান রিসেট সম্পন্ন হয়েছে। Oxford 3000 শব্দভান্ডার, বাংলা অর্থ এবং অন্যান্য মডিউল সম্পূর্ণ অক্ষত রয়েছে।',
    };
  } catch (err: unknown) {
    return {
      ok: false,
      action: 'complete_reset',
      affectedCount: 0,
      messageEn: 'Complete reset failed and was rolled back cleanly. No records were lost.',
      messageBn: 'সম্পূর্ণ রিসেট ব্যর্থ হয়েছে এবং সব ডেটা নিরাপদে অপরিবর্তিত আছে।',
      errorMessage: err instanceof Error ? err.message : 'Transaction failed',
    };
  }
}

export async function getSpellingDataSummary(
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<SpellingDataSummary> {
  const [
    mistakes,
    progress,
    revisions,
    history,
    dailySpelling,
    moduleAccess,
    totalVocabularyCount,
  ] = await Promise.all([
    db.mistakes
      .where('userId')
      .equals(userId)
      .filter((m) => m.module === 'spelling' || m.itemType === 'spelling')
      .toArray(),
    db.userProgress
      .where('userId')
      .equals(userId)
      .filter((p) => p.itemType === 'spelling')
      .toArray(),
    db.revision
      .where('userId')
      .equals(userId)
      .filter((r) => r.itemType === 'spelling')
      .toArray(),
    db.practiceHistory
      .where('userId')
      .equals(userId)
      .filter((h) => h.module === 'spelling')
      .toArray(),
    db.dailyActivities
      .where('userId')
      .equals(userId)
      .filter((d) => d.activityId === 'daily-spelling' && d.completed)
      .toArray(),
    db.moduleAccess
      .where('[userId+moduleId]')
      .equals([userId, 'spelling'])
      .count(),
    db.words.count(),
  ]);

  const uniqueMistakeWords = new Set(mistakes.map((m) => m.itemId));
  const unresolvedCount = mistakes.filter((m) => !m.resolved).length;
  const savedWordsCount = progress.filter((p) => Boolean(p.savedForSpelling)).length;

  return {
    wrongAnswersCount: uniqueMistakeWords.size,
    unresolvedWrongAnswersCount: unresolvedCount,
    progressRecordsCount: progress.length,
    savedWordsCount,
    revisionRecordsCount: revisions.length,
    practiceHistoryCount: history.length,
    dailyChecklistCompletedCount: dailySpelling.length,
    moduleAccessCount: moduleAccess,
    totalVocabularyCount,
  };
}

export async function exportSpellingDataAsJson(
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<SpellingBackupExportPayload> {
  const [summary, progress, mistakes, revision, practiceHistory] = await Promise.all([
    getSpellingDataSummary(userId),
    db.userProgress
      .where('userId')
      .equals(userId)
      .filter((p) => p.itemType === 'spelling')
      .toArray(),
    db.mistakes
      .where('userId')
      .equals(userId)
      .filter((m) => m.module === 'spelling' || m.itemType === 'spelling')
      .toArray(),
    db.revision
      .where('userId')
      .equals(userId)
      .filter((r) => r.itemType === 'spelling')
      .toArray(),
    db.practiceHistory
      .where('userId')
      .equals(userId)
      .filter((h) => h.module === 'spelling')
      .toArray(),
  ]);

  let uiLanguage: SpellingUiLanguage = 'en';
  let filters: SpellingFilterState | null = null;
  if (typeof window !== 'undefined') {
    try {
      uiLanguage =
        window.localStorage.getItem(SPELLING_UI_LANG_STORAGE_KEY) === 'bn' ? 'bn' : 'en';
      const rawPrefs = window.localStorage.getItem(SPELLING_PREFS_STORAGE_KEY);
      if (rawPrefs) {
        filters = JSON.parse(rawPrefs) as SpellingFilterState;
      }
    } catch {
      // Ignore storage read errors.
    }
  }

  return {
    schemaVersion: 1,
    app: 'ORVY',
    module: 'spelling',
    exportedAt: new Date().toISOString(),
    summary,
    preferences: {
      uiLanguage,
      filters,
    },
    progress: progress as unknown as Array<Record<string, unknown>>,
    mistakes: mistakes as unknown as Array<Record<string, unknown>>,
    revision: revision as unknown as Array<Record<string, unknown>>,
    practiceHistory: practiceHistory as unknown as Array<Record<string, unknown>>,
  };
}

export async function toggleSavedSpellingWord(
  wordId: string,
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<boolean> {
  const now = Date.now();
  let nextSaved = true;

  await db.transaction('rw', db.userProgress, async () => {
    const existing = await db.userProgress
      .where('[userId+itemType+itemId]')
      .equals([userId, 'spelling', wordId])
      .first();

    if (existing) {
      nextSaved = !Boolean(existing.savedForSpelling);
      if (!nextSaved && existing.attemptsCount === 0) {
        await db.userProgress.delete(existing.id);
      } else {
        await db.userProgress.put({
          ...existing,
          savedForSpelling: nextSaved,
          isDifficult: nextSaved ? true : existing.incorrectCount > existing.correctCount,
          updatedAt: now,
          syncStatus: 'local',
        });
      }
    } else {
      nextSaved = true;
      await db.userProgress.add({
        id: generateId('sprog'),
        userId,
        itemType: 'spelling',
        itemId: wordId,
        masteryLevel: 'new',
        masteryScore: 0,
        attemptsCount: 0,
        correctCount: 0,
        incorrectCount: 0,
        streakCount: 0,
        isDifficult: true,
        savedForSpelling: true,
        updatedAt: now,
        syncStatus: 'local',
      });
    }
  });

  return nextSaved;
}

export async function getPersonalSavedWords(
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<SavedSpellingWordItem[]> {
  const savedRows = await db.userProgress
    .where('userId')
    .equals(userId)
    .filter((p) => p.itemType === 'spelling' && Boolean(p.savedForSpelling))
    .toArray();

  if (savedRows.length === 0) {
    return [];
  }

  savedRows.sort((a, b) => b.updatedAt - a.updatedAt);
  const wordIds = savedRows.map((r) => r.itemId);
  const words = await db.words.bulkGet(wordIds);
  const wordById = new Map(words.filter((w): w is Word => Boolean(w)).map((w) => [w.id, w]));

  const items: SavedSpellingWordItem[] = [];
  for (const row of savedRows) {
    const word = wordById.get(row.itemId);
    if (!word || !word.primaryBanglaMeaning?.trim()) {
      continue;
    }
    items.push({
      wordId: row.itemId,
      headword: word.headword,
      primaryBanglaMeaning: word.primaryBanglaMeaning,
      banglaPronunciation: word.pronunciation?.trim() || undefined,
      difficulty: word.difficulty,
      partsOfSpeech: word.partsOfSpeech,
      attemptsCount: row.attemptsCount,
      correctCount: row.correctCount,
      incorrectCount: row.incorrectCount,
      masteryLevel: row.masteryLevel,
      updatedAt: row.updatedAt,
    });
  }

  return items;
}

export async function searchVocabularyForPersonalList(
  query: string,
  limitCount: number = 8,
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<SpellingSearchWordSuggestion[]> {
  const trimmed = query.trim().toLowerCase();
  if (trimmed.length < 2) {
    return [];
  }

  const [prefixEnglish, banglaTokenMatches, savedRows] = await Promise.all([
    db.words
      .where('normalizedHeadword')
      .startsWith(trimmed)
      .limit(limitCount * 2)
      .toArray(),
    db.words
      .where('banglaTokens')
      .startsWith(trimmed)
      .limit(limitCount * 2)
      .toArray(),
    db.userProgress
      .where('userId')
      .equals(userId)
      .filter((p) => p.itemType === 'spelling' && Boolean(p.savedForSpelling))
      .toArray(),
  ]);

  const savedSet = new Set(savedRows.map((r) => r.itemId));
  const combined = deduplicateWordsByNormalized([...prefixEnglish, ...banglaTokenMatches])
    .filter((w) => Boolean(w.primaryBanglaMeaning?.trim()) && isSpellableHeadword(w.headword))
    .slice(0, limitCount);

  return combined.map((w) => ({
    wordId: w.id,
    headword: w.headword,
    primaryBanglaMeaning: w.primaryBanglaMeaning,
    banglaPronunciation: w.pronunciation?.trim() || undefined,
    difficulty: w.difficulty,
    isSaved: savedSet.has(w.id),
  }));
}

export async function getSpellingCategories(): Promise<Category[]> {
  return db.categories.orderBy('order').toArray();
}

export async function getSpellingOverviewMetrics(
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<SpellingOverviewMetrics> {
  const now = Date.now();
  const [
    totalVocabularyCount,
    spellingProgress,
    dedupedMistakes,
    spellingRevisions,
    spellingSessions,
  ] = await Promise.all([
    db.words.count(),
    db.userProgress
      .where('userId')
      .equals(userId)
      .filter((p) => p.itemType === 'spelling')
      .toArray(),
    getDeduplicatedSpellingMistakes(userId, true),
    db.revision
      .where('userId')
      .equals(userId)
      .filter((r) => r.itemType === 'spelling' && r.status === 'due' && r.dueAt <= now)
      .toArray(),
    db.practiceHistory
      .where('userId')
      .equals(userId)
      .filter((h) => h.module === 'spelling')
      .toArray(),
  ]);

  let totalAttempts = 0;
  let correctAnswers = 0;
  let incorrectAnswers = 0;
  let practicedWordsCount = 0;
  let savedWordsCount = 0;

  for (const record of spellingProgress) {
    totalAttempts += record.attemptsCount;
    correctAnswers += record.correctCount;
    incorrectAnswers += record.incorrectCount;
    if (record.attemptsCount > 0) {
      practicedWordsCount += 1;
    }
    if (record.savedForSpelling) {
      savedWordsCount += 1;
    }
  }

  const accuracyPercent =
    totalAttempts > 0 ? Math.round((correctAnswers / totalAttempts) * 100) : null;

  const wrongWordsToReviseCount = dedupedMistakes.filter((m) => !m.resolved).length;

  const dailyMap = new Map<
    string,
    { sessionsCount: number; attempts: number; correct: number }
  >();

  const sortedSessions = [...spellingSessions].sort(
    (a: PracticeHistoryRecord, b: PracticeHistoryRecord) =>
      (a.sessionEndedAt || a.sessionStartedAt) - (b.sessionEndedAt || b.sessionStartedAt)
  );

  for (const session of sortedSessions) {
    const dateKey = getLocalDateKey(
      new Date(session.sessionEndedAt || session.sessionStartedAt)
    );
    const curr = dailyMap.get(dateKey) ?? { sessionsCount: 0, attempts: 0, correct: 0 };
    curr.sessionsCount += 1;
    curr.attempts += session.questionsAttempted;
    curr.correct += session.questionsCorrect;
    dailyMap.set(dateKey, curr);
  }

  const dailyHistory: SpellingDailyHistoryPoint[] = Array.from(dailyMap.entries())
    .sort((a, b) => b[0].localeCompare(a[0]))
    .slice(0, 7)
    .map(([dateKey, agg]) => ({
      dateKey,
      sessionsCount: agg.sessionsCount,
      attempts: agg.attempts,
      correct: agg.correct,
      accuracyPercent:
        agg.attempts > 0 ? Math.round((agg.correct / agg.attempts) * 100) : 0,
    }));

  let recentAccuracyPercent: number | null = null;
  let previousAccuracyPercent: number | null = null;
  let improvementDeltaPercent: number | null = null;

  if (sortedSessions.length >= 2) {
    const midpoint = Math.floor(sortedSessions.length / 2);
    const earlier = sortedSessions.slice(0, midpoint);
    const recent = sortedSessions.slice(midpoint);

    const calcWeightedAccuracy = (list: PracticeHistoryRecord[]): number | null => {
      const attempted = list.reduce((sum, s) => sum + s.questionsAttempted, 0);
      const correct = list.reduce((sum, s) => sum + s.questionsCorrect, 0);
      return attempted > 0 ? Math.round((correct / attempted) * 100) : null;
    };

    previousAccuracyPercent = calcWeightedAccuracy(earlier);
    recentAccuracyPercent = calcWeightedAccuracy(recent);
    if (previousAccuracyPercent !== null && recentAccuracyPercent !== null) {
      improvementDeltaPercent = recentAccuracyPercent - previousAccuracyPercent;
    }
  } else if (sortedSessions.length === 1) {
    recentAccuracyPercent = sortedSessions[0]!.accuracyPercent;
  }

  const progressByWordId = new Map(spellingProgress.map((p) => [p.itemId, p]));
  const mistakeSorted = [...dedupedMistakes].sort((a, b) => {
    if (a.resolved !== b.resolved) {
      return a.resolved ? 1 : -1;
    }
    if (b.errorCount !== a.errorCount) {
      return b.errorCount - a.errorCount;
    }
    return b.lastOccurredAt - a.lastOccurredAt;
  });

  const topMistakes = mistakeSorted.slice(0, 6);
  const topWordIds = topMistakes.map((m) => m.itemId);
  const topWords = topWordIds.length > 0 ? await db.words.bulkGet(topWordIds) : [];
  const wordMap = new Map(topWords.filter((w): w is Word => Boolean(w)).map((w) => [w.id, w]));

  const difficultWords: SpellingDifficultWordItem[] = topMistakes.map((m) => {
    const word = wordMap.get(m.itemId);
    const prog = progressByWordId.get(m.itemId);
    const attempts = prog?.attemptsCount ?? 0;
    const correct = prog?.correctCount ?? 0;
    return {
      wordId: m.itemId,
      headword: word?.headword ?? m.expectedAnswer,
      primaryBanglaMeaning: word?.primaryBanglaMeaning ?? m.prompt,
      difficulty: word?.difficulty ?? 'beginner',
      errorCount: m.errorCount,
      attemptsCount: attempts,
      accuracyPercent: attempts > 0 ? Math.round((correct / attempts) * 100) : 0,
      resolved: m.resolved,
      lastOccurredAt: m.lastOccurredAt,
    };
  });

  const dueRevisionCount = new Set([
    ...dedupedMistakes.filter((m) => !m.resolved).map((m) => m.itemId),
    ...spellingRevisions.map((r: RevisionRecord) => r.itemId),
  ]).size;

  return {
    totalVocabularyCount,
    totalAttempts,
    correctAnswers,
    incorrectAnswers,
    accuracyPercent,
    practicedWordsCount,
    wrongWordsToReviseCount,
    savedWordsCount,
    dueRevisionCount,
    sessionsCompletedCount: spellingSessions.length,
    recentAccuracyPercent,
    previousAccuracyPercent,
    improvementDeltaPercent,
    dailyHistory,
    difficultWords,
  };
}
