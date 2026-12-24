import { loadDailyLessonByNumber } from '@/src/data/daily-course/index.ts';
import { ALL_GRAMMAR_LESSONS } from '@/src/data/grammar/index.ts';
import {
  CONVERSATION_EXERCISES,
  SENTENCE_EXERCISES,
} from '@/src/data/sentence-building/index.ts';
import {
  TECHNICAL_BATCH_CHUNKS,
  TECHNICAL_CATEGORIES,
} from '@/src/data/technical-english/index.ts';
import { db, DEFAULT_LOCAL_USER_ID } from '@/src/database/index.ts';
import type {
  ConversationBuildingExercise,
  DailyCourseLesson,
  DifficultyLevel,
  GameDialogueTurnPrompt,
  GameDifficultyFilter,
  GameDifficultyLevel,
  GameId,
  GameMatchPair,
  GameRoundPrompt,
  Mistake,
  SentenceExercise,
  UserProgress,
  Word,
  WordExample,
  WordMeaning,
} from '@/src/types/index.ts';
import { GAME_DEFINITION_MAP } from '../data/gameCatalog.ts';
import { STARTER_GAME_PROMPTS } from '../data/speakingPrompts.ts';
import { normalizeSpokenText } from './speakingEvaluator.ts';

export interface BuildGameSessionOptions {
  gameId: GameId;
  difficultyFilter: GameDifficultyFilter;
  roundCount?: number;
}

interface WordBundle {
  word: Word;
  meanings: WordMeaning[];
  examples: WordExample[];
  isLearned: boolean;
  isFavorite: boolean;
  isTechnical: boolean;
}

const STARTER_CLASSIC_WORDS: ReadonlyArray<{
  id: string;
  english: string;
  bangla: string;
  partOfSpeech: string;
  exampleEn: string;
  exampleBn: string;
  difficulty: GameDifficultyLevel;
}> = [
  {
    id: 'cw_1',
    english: 'confident',
    bangla: 'আত্মবিশ্বাসী',
    partOfSpeech: 'adjective',
    exampleEn: 'She feels confident when speaking in front of the class.',
    exampleBn: 'ক্লাসের সামনে কথা বলার সময় সে আত্মবিশ্বাসী বোধ করে।',
    difficulty: 'beginner',
  },
  {
    id: 'cw_2',
    english: 'borrow',
    bangla: 'ধার নেওয়া',
    partOfSpeech: 'verb',
    exampleEn: 'May I borrow your pen for a minute?',
    exampleBn: 'আমি কি এক মিনিটের জন্য আপনার কলমটি ধার নিতে পারি?',
    difficulty: 'beginner',
  },
  {
    id: 'cw_3',
    english: 'schedule',
    bangla: 'সময়সূচি',
    partOfSpeech: 'noun',
    exampleEn: 'Please check your schedule before booking the meeting.',
    exampleBn: 'মিটিং বুক করার আগে অনুগ্রহ করে আপনার সময়সূচি দেখে নিন।',
    difficulty: 'elementary',
  },
  {
    id: 'cw_4',
    english: 'improve',
    bangla: 'উন্নতি করা',
    partOfSpeech: 'verb',
    exampleEn: 'Daily speaking practice will improve your fluency.',
    exampleBn: 'প্রতিদিনের কথা বলার অনুশীলন আপনার সাবলীলতা বাড়াবে।',
    difficulty: 'beginner',
  },
  {
    id: 'cw_5',
    english: 'patient',
    bangla: 'ধৈর্যশীল',
    partOfSpeech: 'adjective',
    exampleEn: 'Good teachers stay patient when students ask questions.',
    exampleBn: 'শিক্ষার্থীরা প্রশ্ন করলে ভালো শিক্ষকেরা ধৈর্যশীল থাকেন।',
    difficulty: 'elementary',
  },
  {
    id: 'cw_6',
    english: 'reliable',
    bangla: 'নির্ভরযোগ্য',
    partOfSpeech: 'adjective',
    exampleEn: 'He is a reliable teammate who always finishes work on time.',
    exampleBn: 'সে একজন নির্ভরযোগ্য সহকর্মী যে সবসময় সময়মতো কাজ শেষ করে।',
    difficulty: 'intermediate',
  },
  {
    id: 'cw_7',
    english: 'clarify',
    bangla: 'স্পষ্ট করা',
    partOfSpeech: 'verb',
    exampleEn: 'Could you clarify what you meant in your last email?',
    exampleBn: 'আপনার শেষ ইমেইলে কী বোঝাতে চেয়েছিলেন তা কি একটু স্পষ্ট করবেন?',
    difficulty: 'intermediate',
  },
  {
    id: 'cw_8',
    english: 'efficient',
    bangla: 'দক্ষ / কার্যকর',
    partOfSpeech: 'adjective',
    exampleEn: 'Writing short notes is an efficient way to revise.',
    exampleBn: 'ছোট নোট লিখে রাখা রিভিশনের একটি কার্যকর উপায়।',
    difficulty: 'intermediate',
  },
  {
    id: 'cw_9',
    english: 'resilient',
    bangla: 'সহনশীল ও দৃঢ়চেতা',
    partOfSpeech: 'adjective',
    exampleEn: 'Resilient learners keep trying even after making mistakes.',
    exampleBn: 'দৃঢ়চেতা শিক্ষার্থীরা ভুল করার পরও চেষ্টা চালিয়ে যায়।',
    difficulty: 'advanced',
  },
  {
    id: 'cw_10',
    english: 'collaborate',
    bangla: 'যৌথভাবে কাজ করা',
    partOfSpeech: 'verb',
    exampleEn: 'Our engineering and design teams collaborate every week.',
    exampleBn: 'আমাদের ইঞ্জিনিয়ারিং ও ডিজাইন দল প্রতি সপ্তাহে একসাথে কাজ করে।',
    difficulty: 'advanced',
  },
  {
    id: 'cw_11',
    english: 'prepare',
    bangla: 'প্রস্তুত হওয়া',
    partOfSpeech: 'verb',
    exampleEn: 'We need to prepare well before the presentation.',
    exampleBn: 'প্রেজেন্টেশনের আগে আমাদের ভালোভাবে প্রস্তুতি নিতে হবে।',
    difficulty: 'beginner',
  },
  {
    id: 'cw_12',
    english: 'explain',
    bangla: 'ব্যাখ্যা করা',
    partOfSpeech: 'verb',
    exampleEn: 'Let me explain this idea with a simple example.',
    exampleBn: 'একটি সহজ উদাহরণ দিয়ে আমাকে ধারণাটি ব্যাখ্যা করতে দিন।',
    difficulty: 'elementary',
  },
];

function mapDifficulty(diff?: DifficultyLevel): GameDifficultyLevel {
  if (!diff || diff === 'beginner') return 'beginner';
  if (diff === 'elementary') return 'elementary';
  if (diff === 'intermediate' || diff === 'upper_intermediate') return 'intermediate';
  return 'advanced';
}

function difficultyDistance(a: GameDifficultyLevel, b: GameDifficultyLevel): number {
  const order: Record<GameDifficultyLevel, number> = {
    beginner: 0,
    elementary: 1,
    intermediate: 2,
    advanced: 3,
  };
  return Math.abs(order[a] - order[b]);
}

function shuffleDeterministic<T>(items: readonly T[], seedNum: number): T[] {
  const arr = [...items];
  let seed = Math.abs(seedNum) + 17;
  for (let i = arr.length - 1; i > 0; i -= 1) {
    seed = (seed * 9301 + 49297) % 233280;
    const j = seed % (i + 1);
    const tmp = arr[i];
    arr[i] = arr[j]!;
    arr[j] = tmp!;
  }
  return arr;
}

function tokenizeSentenceForPuzzle(sentence: string): string[] {
  return sentence
    .trim()
    .replace(/[.!?]+$/, '')
    .split(/\s+/)
    .filter(Boolean);
}

function shufflePuzzleTokens(sentence: string, seedNum: number): string[] {
  const tokens = tokenizeSentenceForPuzzle(sentence);
  if (tokens.length <= 1) return tokens;
  let shuffled = shuffleDeterministic(tokens, seedNum);
  if (shuffled.join(' ') === tokens.join(' ') && tokens.length >= 2) {
    shuffled = [...tokens.slice(1), tokens[0]!];
  }
  return shuffled;
}

function buildMissingWordMask(
  sentence: string,
  targetWord: string
): { template: string; answer: string } | null {
  const escaped = targetWord.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  if (!escaped) return null;
  const regex = new RegExp(`\\b(${escaped}(?:s|es|ed|ing|d)?)\\b`, 'i');
  const match = sentence.match(regex);
  if (!match?.[1]) return null;
  return {
    template: sentence.replace(regex, '_____'),
    answer: match[1],
  };
}

function deriveDayDifficulty(dayNumber: number): GameDifficultyLevel {
  if (dayNumber <= 20) return 'beginner';
  if (dayNumber <= 45) return 'elementary';
  if (dayNumber <= 70) return 'intermediate';
  return 'advanced';
}

function extractKeyWordsFromSentence(sentence: string): string[] {
  const stopWords = new Set([
    'i',
    'you',
    'he',
    'she',
    'it',
    'we',
    'they',
    'a',
    'an',
    'the',
    'is',
    'am',
    'are',
    'was',
    'were',
    'to',
    'of',
    'in',
    'on',
    'at',
    'for',
    'with',
    'and',
    'or',
    'but',
    'this',
    'that',
    'my',
    'your',
    'his',
    'her',
    'please',
    'very',
  ]);
  const words = normalizeSpokenText(sentence)
    .split(' ')
    .filter((w) => w.length >= 3 && !stopWords.has(w));
  return Array.from(new Set(words)).slice(0, 6);
}

function convertConversationToRoleplayPrompt(
  conv: ConversationBuildingExercise,
  gameId: 'real_life_roleplay' | 'continue_conversation',
  isLearnedTopic: boolean
): GameRoundPrompt {
  const diff = mapDifficulty(conv.difficulty);
  const turns: GameDialogueTurnPrompt[] = [];

  for (let i = 0; i < conv.turns.length; i += 1) {
    const turn = conv.turns[i]!;
    if (turn.speaker === 'A') {
      const nextTurn = conv.turns[i + 1];
      if (nextTurn && nextTurn.speaker === 'B') {
        turns.push({
          speakerRoleEn: turn.speakerLabelEn,
          speakerRoleBn: turn.speakerLabelBn,
          partnerLineEn: turn.english,
          partnerLineBn: turn.bangla,
          expectedUserCueBn: nextTurn.bangla,
          sampleResponseEn: nextTurn.english,
          acceptedResponses: nextTurn.acceptedEnglish ?? [],
          keyWords: extractKeyWordsFromSentence(nextTurn.english),
          grammarTipBn: nextTurn.noteBn,
          grammarTipEn: `Pattern: ${nextTurn.structure}`,
        });
        i += 1;
      }
    } else if (i === 0) {
      turns.push({
        speakerRoleEn: 'Conversation Partner',
        speakerRoleBn: 'সঙ্গী',
        partnerLineEn: conv.situationEn,
        partnerLineBn: conv.situationBn,
        expectedUserCueBn: turn.bangla,
        sampleResponseEn: turn.english,
        acceptedResponses: turn.acceptedEnglish ?? [],
        keyWords: extractKeyWordsFromSentence(turn.english),
        grammarTipBn: turn.noteBn,
        grammarTipEn: `Pattern: ${turn.structure}`,
      });
    }
  }

  const firstTurn = turns[0];
  return {
    id: `${gameId}_conv_${conv.id}`,
    gameId,
    difficulty: diff,
    sourceKind: isLearnedTopic ? 'learned_sentence' : 'starter',
    sourceLabelEn: isLearnedTopic ? 'From Your Sentence Practice' : 'Starter Guided Dialogue',
    sourceLabelBn: isLearnedTopic ? 'আপনার শেখা কথোপকথন থেকে' : 'নির্দেশিত বাস্তব কথোপকথন',
    instructionEn:
      gameId === 'real_life_roleplay'
        ? 'Listen to your conversation partner and speak your reply naturally.'
        : 'Hear the line and continue the conversation with a natural response.',
    instructionBn: 'সঙ্গীর কথা শুনে স্বাভাবিক ইংরেজিতে আপনার উত্তর বলুন।',
    situationEn: conv.situationEn,
    situationBn: conv.situationBn,
    promptEn: firstTurn?.partnerLineEn ?? conv.titleEn,
    promptBn: firstTurn?.partnerLineBn ?? conv.titleBn,
    listenExampleEn: firstTurn?.partnerLineEn ?? conv.titleEn,
    sampleAnswerEn: firstTurn?.sampleResponseEn ?? 'Hello! How can I help you today?',
    acceptedAnswers: firstTurn?.acceptedResponses ?? [],
    keyConcepts: firstTurn?.keyWords ?? [],
    usefulPhrases: conv.vocabulary.slice(0, 3).map((v) => v.word),
    hintEn: firstTurn?.grammarTipEn,
    hintBn: firstTurn?.grammarTipBn,
    grammarRuleEn: firstTurn?.grammarTipEn ?? 'Keep your tone polite and natural.',
    grammarRuleBn: firstTurn?.grammarTipBn ?? 'স্বাভাবিক ও ভদ্র ভঙ্গিতে উত্তর দিন।',
    sampleBangla: firstTurn?.expectedUserCueBn,
    dialogueTurns: turns,
    linkedSourceId: conv.id,
  };
}

export async function getAdaptiveRecommendedDifficulty(
  gameId: GameId,
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<GameDifficultyLevel> {
  const row = await db.userProgress
    .where('[userId+itemType+itemId]')
    .equals([userId, 'speaking', `game_progress::${gameId}`])
    .first();

  if (row && row.attemptsCount >= 2) {
    const accuracy = Math.round((row.correctCount / Math.max(1, row.attemptsCount)) * 100);
    if (accuracy >= 85 && row.streakCount >= 4) return 'advanced';
    if (accuracy >= 75 && row.attemptsCount >= 4) return 'intermediate';
    if (accuracy >= 60) return 'elementary';
    return 'beginner';
  }

  // Also check overall Daily Course stage progress cleanly (only completed days count)
  const completedDays = await db.dailyCourseProgress
    .where('userId')
    .equals(userId)
    .filter((d) => d.status === 'completed')
    .count();

  if (completedDays >= 55) return 'advanced';
  if (completedDays >= 30) return 'intermediate';
  if (completedDays >= 10) return 'elementary';
  return 'beginner';
}

export async function buildGameSessionPrompts(
  options: BuildGameSessionOptions,
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<{
  prompts: GameRoundPrompt[];
  effectiveDifficulty: GameDifficultyLevel;
}> {
  const roundCount = Math.max(1, options.roundCount ?? 5);
  const effectiveDifficulty: GameDifficultyLevel =
    options.difficultyFilter === 'auto'
      ? await getAdaptiveRecommendedDifficulty(options.gameId, userId)
      : options.difficultyFilter;

  const gameDef = GAME_DEFINITION_MAP.get(options.gameId);
  if (!gameDef) {
    return { prompts: [], effectiveDifficulty };
  }

  // Read learner's actual ORVY progress safely (never writing or inflating anything)
  const [
    completedCourseRows,
    progressRows,
    favoriteRows,
    unresolvedMistakes,
    categories,
    allWords,
    allMeanings,
    allExamples,
    sentenceRows,
  ] = await Promise.all([
    db.dailyCourseProgress
      .where('userId')
      .equals(userId)
      .filter((row) => row.status === 'completed')
      .toArray(),
    db.userProgress.where('userId').equals(userId).toArray(),
    db.favorites.where('userId').equals(userId).toArray(),
    db.mistakes
      .where('userId')
      .equals(userId)
      .filter((m) => !m.resolved)
      .toArray(),
    db.categories.toArray(),
    db.words.limit(350).toArray(),
    db.meanings.limit(600).toArray(),
    db.examples.limit(600).toArray(),
    db.sentenceExercises.limit(300).toArray(),
  ]);

  // Load up to the 6 most recently completed Daily Course lessons
  const recentCompletedDays = [...completedCourseRows]
    .sort((a, b) => (b.completedAt ?? b.dayNumber) - (a.completedAt ?? a.dayNumber))
    .slice(0, 6);
  const completedLessons = (
    await Promise.all(recentCompletedDays.map((row) => loadDailyLessonByNumber(row.dayNumber)))
  ).filter((lesson): lesson is DailyCourseLesson => Boolean(lesson));

  const learnedWordIds = new Set<string>();
  const learnedSentenceIds = new Set<string>();
  const learnedGrammarIds = new Set<string>();
  const learnedTechnicalIds = new Set<string>();

  for (const row of progressRows as UserProgress[]) {
    const practicedOrCompleted = row.attemptsCount > 0 || Boolean(row.lessonCompleted);
    if (!practicedOrCompleted) continue;
    if (row.itemType === 'word') learnedWordIds.add(row.itemId);
    if (row.itemType === 'technical') learnedTechnicalIds.add(row.itemId);
    if (row.itemType === 'sentence') learnedSentenceIds.add(row.itemId);
    if (row.itemType === 'grammar') learnedGrammarIds.add(row.itemId);
  }

  const favoriteWordIds = new Set(
    favoriteRows
      .filter((f) => f.itemType === 'word' || f.itemType === 'technical')
      .map((f) => f.itemId)
  );

  const mistakeItemIds = new Set<string>(
    (unresolvedMistakes as Mistake[]).map((m) => m.itemId)
  );

  const technicalSlugs = new Set(TECHNICAL_CATEGORIES.map((c) => c.slug));
  const technicalCatIds = new Set(
    categories
      .filter((c) => c.groupName === 'Technical English' || technicalSlugs.has(c.slug))
      .map((c) => c.id)
  );

  const meaningsByWord = new Map<string, WordMeaning[]>();
  for (const m of allMeanings) {
    const arr = meaningsByWord.get(m.wordId) ?? [];
    arr.push(m);
    meaningsByWord.set(m.wordId, arr);
  }

  const examplesByWord = new Map<string, WordExample[]>();
  for (const ex of allExamples) {
    const arr = examplesByWord.get(ex.wordId) ?? [];
    arr.push(ex);
    examplesByWord.set(ex.wordId, arr);
  }

  const wordBundles: WordBundle[] = allWords.map((word) => {
    const isTechnical =
      word.categoryIds.some((cid) => technicalCatIds.has(cid)) ||
      word.tags.some((t) => t.includes('technical') || t.includes('tech'));
    return {
      word,
      meanings: meaningsByWord.get(word.id) ?? [],
      examples: examplesByWord.get(word.id) ?? [],
      isLearned: learnedWordIds.has(word.id) || learnedTechnicalIds.has(word.id),
      isFavorite: favoriteWordIds.has(word.id),
      isTechnical,
    };
  });

  // Prioritize learned / favorite / mistake items first
  wordBundles.sort((a, b) => {
    const aPriority =
      (mistakeItemIds.has(a.word.id) ? 4 : 0) +
      (a.isLearned ? 2 : 0) +
      (a.isFavorite ? 1 : 0);
    const bPriority =
      (mistakeItemIds.has(b.word.id) ? 4 : 0) +
      (b.isLearned ? 2 : 0) +
      (b.isFavorite ? 1 : 0);
    return bPriority - aPriority;
  });

  const sentencesPool: SentenceExercise[] =
    sentenceRows.length > 0 ? sentenceRows : [...SENTENCE_EXERCISES];
  const prioritizedSentences = [...sentencesPool].sort((a, b) => {
    const aScore =
      (mistakeItemIds.has(a.id) ? 4 : 0) + (learnedSentenceIds.has(a.id) ? 2 : 0);
    const bScore =
      (mistakeItemIds.has(b.id) ? 4 : 0) + (learnedSentenceIds.has(b.id) ? 2 : 0);
    return bScore - aScore;
  });

  const candidates: GameRoundPrompt[] = [];

  // 1. Add curated starter prompts for this game
  const curatedForGame = STARTER_GAME_PROMPTS.filter((p) => p.gameId === options.gameId);
  candidates.push(...curatedForGame);

  // 2. Game-specific personalized & dataset builders
  if (
    options.gameId === 'speak_and_repeat' ||
    options.gameId === 'bn_to_en_speaking' ||
    options.gameId === 'quick_talk' ||
    options.gameId === 'fast_answer' ||
    options.gameId === 'daily_life_challenge' ||
    options.gameId === 'sentence_expansion' ||
    options.gameId === 'question_maker'
  ) {
    // Pull from completed Daily Course lessons first!
    for (const lesson of completedLessons) {
      const diff = deriveDayDifficulty(lesson.dayNumber);
      for (const ex of lesson.examples.slice(0, 3)) {
        if (options.gameId === 'speak_and_repeat') {
          candidates.push({
            id: `sr_dc_${lesson.dayNumber}_${ex.id}`,
            gameId: 'speak_and_repeat',
            difficulty: diff,
            sourceKind: 'learned_course',
            sourceLabelEn: `Completed Day ${lesson.dayNumber}: ${lesson.titleEn}`,
            sourceLabelBn: `সম্পন্ন দিন ${lesson.dayNumber}: ${lesson.titleBn}`,
            instructionEn: 'Listen to this sentence from your completed lesson and repeat it aloud.',
            instructionBn: 'আপনার সম্পন্ন করা পাঠের এই বাক্যটি শুনে স্পষ্টভাবে বলুন।',
            promptEn: ex.english,
            promptBn: ex.bangla,
            listenExampleEn: ex.english,
            sampleAnswerEn: ex.english,
            acceptedAnswers: [],
            keyConcepts: extractKeyWordsFromSentence(ex.english),
            grammarRuleEn: `From Day ${lesson.dayNumber}: ${lesson.objectiveEn}`,
            grammarRuleBn: ex.noteBn ?? lesson.objectiveBn,
            sampleBangla: ex.bangla,
            linkedSourceId: `day_${lesson.dayNumber}_${ex.id}`,
          });
        } else if (options.gameId === 'bn_to_en_speaking') {
          candidates.push({
            id: `bn2en_dc_${lesson.dayNumber}_${ex.id}`,
            gameId: 'bn_to_en_speaking',
            difficulty: diff,
            sourceKind: 'learned_course',
            sourceLabelEn: `Completed Day ${lesson.dayNumber}: ${lesson.titleEn}`,
            sourceLabelBn: `সম্পন্ন দিন ${lesson.dayNumber}: ${lesson.titleBn}`,
            instructionEn: 'Recall and speak this sentence in natural English from the Bangla meaning.',
            instructionBn: 'বাংলা অর্থ দেখে ইংরেজি বাক্যটি মনে করে মুখে বলুন।',
            promptBn: ex.bangla,
            sampleAnswerEn: ex.english,
            acceptedAnswers: [],
            keyConcepts: extractKeyWordsFromSentence(ex.english),
            hintBn: lesson.formulas[0]?.formula
              ? `গঠন সূত্র: ${lesson.formulas[0].formula}`
              : undefined,
            grammarRuleEn: `Practiced in Day ${lesson.dayNumber}: ${lesson.titleEn}`,
            grammarRuleBn: ex.noteBn ?? lesson.quickSummaryBn,
            sampleBangla: ex.bangla,
            linkedSourceId: `day_${lesson.dayNumber}_${ex.id}`,
          });
        }
      }
    }

    // Pull from Sentence Building exercises (prioritizing studied ones & grammar lessons)
    if (options.gameId === 'speak_and_repeat' || options.gameId === 'bn_to_en_speaking') {
      for (const s of prioritizedSentences.slice(0, 14)) {
        const isLearned = learnedSentenceIds.has(s.id);
        candidates.push({
          id: `${options.gameId}_sb_${s.id}`,
          gameId: options.gameId,
          difficulty: mapDifficulty(s.difficulty),
          sourceKind: isLearned ? 'learned_sentence' : 'starter',
          sourceLabelEn: isLearned ? 'From Your Sentence Practice' : 'Daily Sentence Pattern',
          sourceLabelBn: isLearned ? 'আপনার বাক্য গঠন অনুশীলন থেকে' : 'দৈনন্দিন বাক্য অনুশীলন',
          instructionEn:
            options.gameId === 'speak_and_repeat'
              ? 'Listen clearly and speak the full English sentence smoothly.'
              : 'Read the Bangla idea and speak it naturally in English.',
          instructionBn:
            options.gameId === 'speak_and_repeat'
              ? 'ইংরেজি বাক্যটি শুনে স্পষ্টভাবে পুনরায় বলুন।'
              : 'বাংলা অর্থ দেখে ইংরেজি বাক্যটি মুখে বলুন।',
          promptEn: options.gameId === 'speak_and_repeat' ? s.english : undefined,
          promptBn: s.bangla,
          listenExampleEn: options.gameId === 'speak_and_repeat' ? s.english : undefined,
          sampleAnswerEn: s.english,
          acceptedAnswers: s.acceptedEnglish,
          keyConcepts: extractKeyWordsFromSentence(s.english),
          hintBn: s.hintBn,
          grammarRuleEn: `Structure: ${s.structure}`,
          grammarRuleBn: s.explanationBn,
          sampleBangla: s.bangla,
          linkedSourceId: s.id,
        });
      }
    }

    // Also integrate studied Grammar lesson examples for Speak & Repeat
    if (options.gameId === 'speak_and_repeat') {
      for (const gl of ALL_GRAMMAR_LESSONS) {
        if (learnedGrammarIds.has(gl.id) && gl.examples[0]) {
          const ex = gl.examples[0];
          candidates.push({
            id: `sr_gram_${gl.id}`,
            gameId: 'speak_and_repeat',
            difficulty: mapDifficulty(gl.difficulty),
            sourceKind: 'learned_grammar',
            sourceLabelEn: `Grammar: ${gl.titleEn}`,
            sourceLabelBn: `ব্যাকরণ: ${gl.titleBn}`,
            instructionEn: 'Repeat this grammar example aloud cleanly.',
            instructionBn: 'ব্যাকরণের এই উদাহরণটি শুনে মুখে বলুন।',
            promptEn: ex.en,
            promptBn: ex.bn,
            listenExampleEn: ex.en,
            sampleAnswerEn: ex.en,
            acceptedAnswers: [],
            keyConcepts: extractKeyWordsFromSentence(ex.en),
            grammarRuleEn: gl.summaryEn,
            grammarRuleBn: ex.noteBn ?? gl.summaryBn,
            sampleBangla: ex.bn,
            linkedSourceId: gl.id,
          });
        }
      }
    }
  }

  if (options.gameId === 'real_life_roleplay' || options.gameId === 'continue_conversation') {
    for (const conv of CONVERSATION_EXERCISES) {
      const isLearnedTopic = learnedSentenceIds.size > 0;
      candidates.push(
        convertConversationToRoleplayPrompt(conv, options.gameId, isLearnedTopic)
      );
    }
  }

  if (options.gameId === 'technical_speaking') {
    const techBundles = wordBundles.filter((b) => b.isTechnical);
    for (const b of techBundles.slice(0, 12)) {
      const meaning =
        b.meanings[0]?.primaryBanglaMeaning || b.word.primaryBanglaMeaning;
      const def =
        b.meanings[0]?.simpleDefinition ||
        b.meanings[0]?.definition ||
        `A key concept related to ${b.word.headword}.`;
      const ex = b.examples[0]?.sentence ?? def;
      candidates.push({
        id: `ts_db_${b.word.id}`,
        gameId: 'technical_speaking',
        difficulty: mapDifficulty(b.word.difficulty),
        sourceKind: b.isLearned ? 'learned_technical' : 'starter',
        sourceLabelEn: b.isLearned ? 'Your Technical Vocabulary' : 'Technical English Library',
        sourceLabelBn: b.isLearned ? 'আপনার শেখা টেকনিক্যাল শব্দ' : 'টেকনিক্যাল ইংরেজি শব্দভাণ্ডার',
        instructionEn: `Explain what "${b.word.headword}" means in simple technical English and give one practical example.`,
        instructionBn: `"${b.word.headword}" (${meaning}) কী এবং কোথায় ব্যবহার হয় তা সহজ ইংরেজিতে বলুন।`,
        promptEn: `Explain "${b.word.headword}" in simple English as if speaking in a tech team or interview.`,
        promptBn: `ইন্টারভিউ বা টিমে "${b.word.headword}" (${meaning}) সহজ ইংরেজিতে ব্যাখ্যা করুন।`,
        targetWords: [b.word.headword],
        listenExampleEn: def,
        sampleAnswerEn: `${def} For example, ${ex}`,
        acceptedAnswers: [def, ex],
        keyConcepts: Array.from(
          new Set([
            b.word.headword.toLowerCase(),
            ...extractKeyWordsFromSentence(def),
          ])
        ),
        usefulPhrases: [
          `${b.word.headword} is used to...`,
          `In software/systems, ${b.word.headword} helps...`,
        ],
        hintEn: `Define "${b.word.headword}" clearly first, then say why engineers use it.`,
        hintBn: `প্রথমে "${b.word.headword}" কী তা বলুন, তারপর একটি বাস্তব ব্যবহার উদাহরণ দিন।`,
        grammarRuleEn: 'Speak cleanly using simple present tense for technical definitions ("It stores...", "It connects...").',
        grammarRuleBn: 'টেকনিক্যাল সংজ্ঞা বা নিয়ম বলতে সাধারণত Present Simple ("It stores...", "It runs...") ব্যবহৃত হয়।',
        sampleBangla: meaning,
        linkedSourceId: b.word.id,
      });
    }

    // If technical DB batches aren't seeded yet, load a real technical JSON chunk cleanly as starter practice
    if (techBundles.length === 0) {
      const chunkIdx =
        effectiveDifficulty === 'beginner' || effectiveDifficulty === 'elementary'
          ? 0
          : effectiveDifficulty === 'intermediate'
            ? 5
            : 8;
      const descriptor = TECHNICAL_BATCH_CHUNKS[chunkIdx] ?? TECHNICAL_BATCH_CHUNKS[0];
      if (descriptor) {
        const items = await descriptor.loader();
        for (const item of items.slice(0, 8)) {
          const meaning = item.meanings[0]?.banglaMeanings[0] ?? 'প্রযুক্তিগত শব্দ';
          const def =
            item.meanings[0]?.simpleDefinition ??
            item.meanings[0]?.definition ??
            `${item.headword} is a key computing concept.`;
          const ex =
            item.examples?.[0]?.sentence ??
            item.meanings[0]?.examples?.[0]?.sentence ??
            def;
          candidates.push({
            id: `ts_chunk_${descriptor.batchId}_${item.headword.toLowerCase().replace(/\W+/g, '_')}`,
            gameId: 'technical_speaking',
            difficulty: mapDifficulty(item.difficulty ?? effectiveDifficulty),
            sourceKind: 'starter',
            sourceLabelEn: `Technical English: ${descriptor.label}`,
            sourceLabelBn: 'টেকনিক্যাল ইংরেজি অনুশীলন',
            instructionEn: `Explain "${item.headword}" aloud in simple, clear English.`,
            instructionBn: `"${item.headword}" (${meaning}) সহজ ইংরেজিতে মুখে বুঝিয়ে বলুন।`,
            promptEn: `How would you explain "${item.headword}" to a junior teammate?`,
            promptBn: `একজন জুনিয়র সহকর্মীকে "${item.headword}" (${meaning}) কীভাবে সহজ ইংরেজিতে বোঝাবেন?`,
            targetWords: [item.headword],
            listenExampleEn: def,
            sampleAnswerEn: `${def} For example, ${ex}`,
            acceptedAnswers: [def, ex],
            keyConcepts: Array.from(
              new Set([item.headword.toLowerCase(), ...extractKeyWordsFromSentence(def)])
            ),
            usefulPhrases: [`${item.headword} is...`, `We use it when...`],
            hintEn: `Meaning: ${meaning}. Explain its purpose in 1–2 sentences.`,
            hintBn: `অর্থ: ${meaning}। এটি কী কাজ করে তা ১–২টি সহজ বাক্যে বলুন।`,
            grammarRuleEn: 'Use clear Present Simple statements when explaining technical concepts.',
            grammarRuleBn: 'প্রযুক্তিগত ধারণা বোঝাতে সহজ Present Simple বাক্য সবচেয়ে স্পষ্ট।',
            sampleBangla: meaning,
          });
        }
      }
    }
  }

  // 3. Preserved 5 Classic Recall Games (enriched with real DB + course data + speaking tie-in)
  if (
    options.gameId === 'word_match' ||
    options.gameId === 'missing_word' ||
    options.gameId === 'sentence_puzzle' ||
    options.gameId === 'word_challenge' ||
    options.gameId === 'guess_the_meaning'
  ) {
    // Construct normalized word entry pool (learned -> DB -> completed Daily Course -> starter classic fallback)
    const recallPool: Array<{
      id: string;
      english: string;
      bangla: string;
      partOfSpeech: string;
      exampleEn: string;
      exampleBn: string;
      difficulty: GameDifficultyLevel;
      sourceKind: GameRoundPrompt['sourceKind'];
      sourceLabelEn: string;
      sourceLabelBn: string;
    }> = [];

    const seenWords = new Set<string>();
    for (const lesson of completedLessons) {
      const diff = deriveDayDifficulty(lesson.dayNumber);
      for (const w of lesson.words) {
        const norm = w.word.toLowerCase();
        if (seenWords.has(norm) || !w.examples[0]) continue;
        seenWords.add(norm);
        recallPool.push({
          id: `dc_w_${lesson.dayNumber}_${norm}`,
          english: w.word,
          bangla: w.banglaMeaning,
          partOfSpeech: w.partOfSpeech,
          exampleEn: w.examples[0].en,
          exampleBn: w.examples[0].bn,
          difficulty: diff,
          sourceKind: 'learned_course',
          sourceLabelEn: `Completed Day ${lesson.dayNumber}`,
          sourceLabelBn: `সম্পন্ন দিন ${lesson.dayNumber}`,
        });
      }
    }

    for (const b of wordBundles) {
      const norm = b.word.normalizedHeadword;
      if (seenWords.has(norm) || !b.word.primaryBanglaMeaning) continue;
      const ex = b.examples[0];
      if (!ex?.sentence) continue;
      seenWords.add(norm);
      recallPool.push({
        id: b.word.id,
        english: b.word.headword,
        bangla: b.word.primaryBanglaMeaning,
        partOfSpeech: b.word.partsOfSpeech[0] ?? 'word',
        exampleEn: ex.sentence,
        exampleBn: ex.banglaTranslation ?? b.word.primaryBanglaMeaning,
        difficulty: mapDifficulty(b.word.difficulty),
        sourceKind: b.isLearned ? 'learned_vocab' : 'starter',
        sourceLabelEn: b.isLearned ? 'Learned Vocabulary' : 'ORVY Vocabulary Bank',
        sourceLabelBn: b.isLearned ? 'আপনার শেখা শব্দ' : 'শব্দভাণ্ডার অনুশীলন',
      });
      if (recallPool.length >= 60) break;
    }

    for (const cw of STARTER_CLASSIC_WORDS) {
      if (seenWords.has(cw.english.toLowerCase())) continue;
      seenWords.add(cw.english.toLowerCase());
      recallPool.push({
        ...cw,
        sourceKind: 'starter',
        sourceLabelEn: 'Starter Recall Practice',
        sourceLabelBn: 'নির্দেশিত শব্দ অনুশীলন',
      });
    }

    if (options.gameId === 'word_match') {
      const pairsPerRound = effectiveDifficulty === 'beginner' ? 4 : 5;
      const poolByDiff = [...recallPool].sort(
        (a, b) =>
          difficultyDistance(a.difficulty, effectiveDifficulty) -
          difficultyDistance(b.difficulty, effectiveDifficulty)
      );
      const totalRoundsWanted = Math.max(roundCount, 3);
      for (let r = 0; r < totalRoundsWanted; r += 1) {
        const start = (r * pairsPerRound) % Math.max(1, poolByDiff.length);
        const slice: GameMatchPair[] = [];
        for (let k = 0; k < pairsPerRound && k < poolByDiff.length; k += 1) {
          const item = poolByDiff[(start + k) % poolByDiff.length]!;
          slice.push({
            id: item.id,
            english: item.english,
            bangla: item.bangla,
            partOfSpeech: item.partOfSpeech,
            exampleEn: item.exampleEn,
          });
        }
        const firstSource = poolByDiff[start % poolByDiff.length];
        candidates.push({
          id: `wm_${effectiveDifficulty}_${r + 1}`,
          gameId: 'word_match',
          difficulty: effectiveDifficulty,
          sourceKind: firstSource?.sourceKind ?? 'starter',
          sourceLabelEn: firstSource?.sourceLabelEn ?? 'Vocabulary Matching',
          sourceLabelBn: firstSource?.sourceLabelBn ?? 'শব্দ মেলানো',
          instructionEn: 'Tap an English word and match it with its accurate Bangla meaning, then practice speaking one word aloud.',
          instructionBn: 'ইংরেজি শব্দের সাথে সঠিক বাংলা অর্থ মিলান এবং উচ্চারণ শুনে মুখে বলুন।',
          sampleAnswerEn: slice[0]?.exampleEn ?? slice[0]?.english ?? 'Practice',
          acceptedAnswers: slice.map((p) => p.english),
          grammarRuleEn: 'Matching sound + Bangla meaning + spoken example locks words into active speaking memory.',
          grammarRuleBn: 'শব্দ, বাংলা অর্থ ও উচ্চারণ একসাথে অনুশীলন করলে কথা বলার সময় দ্রুত মনে আসে।',
          matchPairs: slice,
        });
      }
    }

    if (options.gameId === 'missing_word') {
      // Use SentenceExercise missing-words items first + word recall examples
      for (const s of prioritizedSentences) {
        if (s.missingWordsTemplate && s.missingWordsAnswer) {
          const wrongChoices = recallPool
            .filter((w) => normalizeSpokenText(w.english) !== normalizeSpokenText(s.missingWordsAnswer!))
            .slice(0, 3)
            .map((w) => w.english);
          const choices = shuffleDeterministic(
            [s.missingWordsAnswer, ...wrongChoices],
            s.id.length * 13
          );
          candidates.push({
            id: `mw_sb_${s.id}`,
            gameId: 'missing_word',
            difficulty: mapDifficulty(s.difficulty),
            sourceKind: learnedSentenceIds.has(s.id) ? 'learned_sentence' : 'starter',
            sourceLabelEn: learnedSentenceIds.has(s.id) ? 'From Sentence Practice' : 'Context Fill Practice',
            sourceLabelBn: learnedSentenceIds.has(s.id) ? 'আপনার শেখা বাক্য থেকে' : 'প্রাসঙ্গিক শূন্যস্থান অনুশীলন',
            instructionEn: 'Speak or choose the natural missing word that completes the sentence.',
            instructionBn: 'শূন্যস্থানে উপযুক্ত ইংরেজি শব্দটি মুখে বলুন বা বেছে নিন।',
            promptEn: s.missingWordsTemplate,
            promptBn: s.bangla,
            missingTemplateEn: s.missingWordsTemplate,
            choices,
            sampleAnswerEn: s.missingWordsAnswer,
            acceptedAnswers: [s.english],
            hintBn: s.hintBn,
            grammarRuleEn: `Full sentence: "${s.english}"`,
            grammarRuleBn: s.explanationBn,
            sampleBangla: s.bangla,
            linkedSourceId: s.id,
          });
        }
        if (candidates.length >= 10) break;
      }

      for (const item of recallPool) {
        const masked = buildMissingWordMask(item.exampleEn, item.english);
        if (!masked) continue;
        const distractors = recallPool
          .filter((other) => other.english.toLowerCase() !== item.english.toLowerCase())
          .slice(0, 3)
          .map((d) => d.english);
        candidates.push({
          id: `mw_w_${item.id}`,
          gameId: 'missing_word',
          difficulty: item.difficulty,
          sourceKind: item.sourceKind,
          sourceLabelEn: item.sourceLabelEn,
          sourceLabelBn: item.sourceLabelBn,
          instructionEn: 'Speak the missing word aloud (or select the right option), then read the full sentence.',
          instructionBn: 'শূন্যস্থানের শব্দটি মুখে বলুন অথবা সঠিক বিকল্প বেছে নিন।',
          promptEn: masked.template,
          promptBn: item.exampleBn,
          missingTemplateEn: masked.template,
          choices: shuffleDeterministic([masked.answer, ...distractors], item.english.length * 7),
          sampleAnswerEn: masked.answer,
          acceptedAnswers: [item.exampleEn, item.english],
          hintBn: `অর্থ ইঙ্গিত: "${item.bangla}"`,
          grammarRuleEn: `Complete sentence: "${item.exampleEn}"`,
          grammarRuleBn: `"${masked.answer}" অর্থ: ${item.bangla}। সম্পূর্ণ বাক্য: "${item.exampleEn}"`,
          sampleBangla: item.exampleBn,
          linkedSourceId: item.id,
        });
        if (candidates.length >= 22) break;
      }
    }

    if (options.gameId === 'sentence_puzzle') {
      for (const lesson of completedLessons) {
        const diff = deriveDayDifficulty(lesson.dayNumber);
        for (const ex of lesson.examples.slice(0, 2)) {
          const tokens = shufflePuzzleTokens(ex.english, lesson.dayNumber * 11 + ex.english.length);
          if (tokens.length < 3 || tokens.length > 12) continue;
          candidates.push({
            id: `sp_dc_${lesson.dayNumber}_${ex.id}`,
            gameId: 'sentence_puzzle',
            difficulty: diff,
            sourceKind: 'learned_course',
            sourceLabelEn: `Completed Day ${lesson.dayNumber}`,
            sourceLabelBn: `সম্পন্ন দিন ${lesson.dayNumber}`,
            instructionEn: 'Arrange the word tiles into a natural sentence, then speak it aloud.',
            instructionBn: 'শব্দগুলো সঠিক ক্রমে সাজিয়ে বাক্য তৈরি করুন এবং মুখে বলুন।',
            promptBn: ex.bangla,
            puzzleTokens: tokens,
            sampleAnswerEn: ex.english,
            acceptedAnswers: [],
            hintBn: lesson.formulas[0]?.formula,
            grammarRuleEn: `From Day ${lesson.dayNumber}: ${lesson.titleEn}`,
            grammarRuleBn: ex.noteBn ?? lesson.objectiveBn,
            sampleBangla: ex.bangla,
            linkedSourceId: `day_${lesson.dayNumber}_${ex.id}`,
          });
        }
      }

      for (const s of prioritizedSentences.slice(0, 18)) {
        const tokens = shufflePuzzleTokens(s.english, s.id.length * 19 + s.english.length);
        if (tokens.length < 3 || tokens.length > 12) continue;
        candidates.push({
          id: `sp_sb_${s.id}`,
          gameId: 'sentence_puzzle',
          difficulty: mapDifficulty(s.difficulty),
          sourceKind: learnedSentenceIds.has(s.id) ? 'learned_sentence' : 'starter',
          sourceLabelEn: learnedSentenceIds.has(s.id) ? 'From Sentence Building' : 'Sentence Order Practice',
          sourceLabelBn: learnedSentenceIds.has(s.id) ? 'আপনার শেখা বাক্য' : 'বাক্য সাজানো অনুশীলন',
          instructionEn: 'Tap the word tiles in the right order, verify the sentence, and read it aloud.',
          instructionBn: 'শব্দ টাইলস সাজিয়ে সঠিক ইংরেজি বাক্য তৈরি করুন এবং উচ্চারণ করে বলুন।',
          promptBn: s.bangla,
          puzzleTokens: tokens,
          sampleAnswerEn: s.english,
          acceptedAnswers: s.acceptedEnglish,
          hintBn: s.hintBn,
          grammarRuleEn: `Structure: ${s.structure}`,
          grammarRuleBn: s.explanationBn,
          sampleBangla: s.bangla,
          linkedSourceId: s.id,
        });
      }
    }

    if (options.gameId === 'word_challenge') {
      for (const item of recallPool.slice(0, 20)) {
        candidates.push({
          id: `wc_${item.id}`,
          gameId: 'word_challenge',
          difficulty: item.difficulty,
          sourceKind: item.sourceKind,
          sourceLabelEn: item.sourceLabelEn,
          sourceLabelBn: item.sourceLabelBn,
          instructionEn: `Make and speak a natural English sentence using the word "${item.english}".`,
          instructionBn: `"${item.english}" (${item.bangla}) শব্দটি ব্যবহার করে নিজে একটি ইংরেজি বাক্য বলুন।`,
          promptEn: `Word: "${item.english}" (${item.partOfSpeech})`,
          promptBn: `শব্দ: "${item.english}" — অর্থ: ${item.bangla}`,
          targetWords: [item.english],
          listenExampleEn: item.exampleEn,
          sampleAnswerEn: item.exampleEn,
          acceptedAnswers: [],
          keyConcepts: [item.english.toLowerCase()],
          usefulPhrases: [`I usually ${item.english}...`, `This is very ${item.english}...`],
          hintEn: `Meaning: ${item.bangla}. Keep your sentence clear and realistic.`,
          hintBn: `অর্থ: ${item.bangla}। দৈনন্দিন জীবনের একটি বাস্তব বাক্যে শব্দটি ব্যবহার করুন।`,
          grammarRuleEn: `Model usage: "${item.exampleEn}"`,
          grammarRuleBn: `নমুনা ব্যবহার: "${item.exampleEn}" (${item.exampleBn})`,
          sampleBangla: item.exampleBn,
          linkedSourceId: item.id,
        });
      }
    }

    if (options.gameId === 'guess_the_meaning') {
      for (let idx = 0; idx < recallPool.length && idx < 20; idx += 1) {
        const item = recallPool[idx]!;
        const wrongBangla = recallPool
          .filter((other) => other.bangla !== item.bangla && other.english !== item.english)
          .slice(0, 10);
        const pickedWrong = shuffleDeterministic(wrongBangla, idx * 29 + 3)
          .slice(0, 3)
          .map((w) => w.bangla);
        if (pickedWrong.length < 3) continue;
        const choices = shuffleDeterministic([item.bangla, ...pickedWrong], idx * 17 + 5);
        candidates.push({
          id: `gtm_${item.id}`,
          gameId: 'guess_the_meaning',
          difficulty: item.difficulty,
          sourceKind: item.sourceKind,
          sourceLabelEn: item.sourceLabelEn,
          sourceLabelBn: item.sourceLabelBn,
          instructionEn: `Listen to or read the sentence and identify the meaning of "${item.english}".`,
          instructionBn: `বাক্যটি শুনে বা পড়ে "${item.english}" শব্দের সঠিক বাংলা অর্থ বেছে নিন।`,
          promptEn: `In context: "${item.exampleEn}"`,
          promptBn: `প্রশ্নের শব্দ: "${item.english}" (${item.partOfSpeech})`,
          targetWords: [item.english],
          listenExampleEn: item.exampleEn,
          choices,
          sampleAnswerEn: item.bangla,
          acceptedAnswers: [item.bangla, item.english],
          hintBn: `বাক্যের পুরো ভাব: "${item.exampleBn}"`,
          grammarRuleEn: `"${item.english}" means "${item.bangla}" in this sentence.`,
          grammarRuleBn: `এই বাক্যে "${item.english}" অর্থ "${item.bangla}"।`,
          sampleBangla: item.exampleBn,
          linkedSourceId: item.id,
        });
      }
    }
  }

  // Deduplicate by ID and rank by:
  // 1) exact difficulty match first, then closest distance
  // 2) learned/personalized items ahead of starter items when same difficulty
  const uniqueMap = new Map<string, GameRoundPrompt>();
  for (const p of candidates) {
    if (!uniqueMap.has(p.id)) {
      uniqueMap.set(p.id, p);
    }
  }

  const ranked = Array.from(uniqueMap.values()).sort((a, b) => {
    const distDiff =
      difficultyDistance(a.difficulty, effectiveDifficulty) -
      difficultyDistance(b.difficulty, effectiveDifficulty);
    if (distDiff !== 0) return distDiff;

    const aLearned = a.sourceKind !== 'starter' ? 0 : 1;
    const bLearned = b.sourceKind !== 'starter' ? 0 : 1;
    return aLearned - bLearned;
  });

  // Lightly rotate exact-difficulty candidates so repeated runs feel fresh without breaking determinism
  const selected = ranked.slice(0, roundCount);

  return {
    prompts: selected,
    effectiveDifficulty,
  };
}
