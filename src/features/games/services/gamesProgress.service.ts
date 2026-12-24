import { db, DEFAULT_LOCAL_USER_ID } from '@/src/database/index.ts';
import { getLocalDateKey } from '@/src/features/dashboard/services/dashboard.service.ts';
import type {
  DailyActivityRecord,
  GameDifficultyLevel,
  GameEvaluationResult,
  GameId,
  GameMistakeSummary,
  GameProgressSummary,
  GameRoundPrompt,
  GamesOverviewMetrics,
  MasteryLevel,
  Mistake,
  PracticeHistoryRecord,
  UserProgress,
} from '@/src/types/index.ts';
import { generateId } from '@/src/utils/index.ts';
import { GAME_DEFINITIONS } from '../data/gameCatalog.ts';

interface ParsedGamePracticeScope {
  gameId?: GameId;
  difficulty?: GameDifficultyLevel;
  speakingAttempts: number;
  recognizedResponses: number;
  wordsUsedCount: number;
}

export function encodeGamesPracticeScope(meta: {
  gameId: GameId;
  difficulty: GameDifficultyLevel;
  speakingAttempts: number;
  recognizedResponses: number;
  wordsUsedCount: number;
}): string {
  return `games_v1|game:${meta.gameId}|diff:${meta.difficulty}|mic:${meta.speakingAttempts}|rec:${meta.recognizedResponses}|words:${meta.wordsUsedCount}`;
}

export function decodeGamesPracticeScope(raw?: string): ParsedGamePracticeScope | null {
  if (!raw || !raw.startsWith('games_v1|')) return null;
  const parts = raw.split('|');
  const out: ParsedGamePracticeScope = {
    speakingAttempts: 0,
    recognizedResponses: 0,
    wordsUsedCount: 0,
  };
  for (const part of parts) {
    const [key, value] = part.split(':');
    if (!key || value === undefined) continue;
    if (key === 'game') out.gameId = value as GameId;
    if (key === 'diff') out.difficulty = value as GameDifficultyLevel;
    if (key === 'mic') out.speakingAttempts = Number(value) || 0;
    if (key === 'rec') out.recognizedResponses = Number(value) || 0;
    if (key === 'words') out.wordsUsedCount = Number(value) || 0;
  }
  return out;
}

function computeMasteryLevel(accuracy: number, attempts: number): MasteryLevel {
  if (attempts >= 6 && accuracy >= 85) return 'mastered';
  if (attempts >= 3 && accuracy >= 70) return 'familiar';
  if (attempts >= 1) return 'learning';
  return 'new';
}

function computeRecommendedDifficulty(
  accuracyPercent: number | null,
  attemptsCount: number,
  streakCount: number
): GameDifficultyLevel {
  if (accuracyPercent === null || attemptsCount < 2) return 'beginner';
  if (accuracyPercent >= 85 && streakCount >= 4) return 'advanced';
  if (accuracyPercent >= 75 && attemptsCount >= 4) return 'intermediate';
  if (accuracyPercent >= 60) return 'elementary';
  return 'beginner';
}

export async function recordGameRoundAttempt(params: {
  userId?: string;
  gameId: GameId;
  prompt: GameRoundPrompt;
  evaluation: GameEvaluationResult;
}): Promise<void> {
  const userId = params.userId ?? DEFAULT_LOCAL_USER_ID;
  const now = Date.now();
  const isSuccess =
    params.evaluation.isPassed || params.evaluation.status === 'good_with_tips';

  const itemId = `game_progress::${params.gameId}`;
  const existing = await db.userProgress
    .where('[userId+itemType+itemId]')
    .equals([userId, 'speaking', itemId])
    .first();

  const attemptsCount = (existing?.attemptsCount ?? 0) + 1;
  const correctCount = (existing?.correctCount ?? 0) + (isSuccess ? 1 : 0);
  const incorrectCount = (existing?.incorrectCount ?? 0) + (isSuccess ? 0 : 1);
  const streakCount = isSuccess ? (existing?.streakCount ?? 0) + 1 : 0;
  const masteryScore = Math.round((correctCount / Math.max(1, attemptsCount)) * 100);
  const masteryLevel = computeMasteryLevel(masteryScore, attemptsCount);

  const nextRow: UserProgress = {
    id: existing?.id ?? `up_speaking_${params.gameId}_${userId}`,
    userId,
    itemType: 'speaking',
    itemId,
    masteryLevel,
    masteryScore,
    attemptsCount,
    correctCount,
    incorrectCount,
    streakCount,
    lastPracticedAt: now,
    updatedAt: now,
    syncStatus: 'local',
  };

  await db.userProgress.put(nextRow);

  // Track mistake logging / resolution in db.mistakes with module: 'games'
  const mistakeItemId = `game::${params.gameId}::${params.prompt.id}`;
  const existingMistake = await db.mistakes
    .where('userId')
    .equals(userId)
    .filter((m) => m.module === 'games' && m.itemId === mistakeItemId)
    .first();

  if (!isSuccess && params.evaluation.status === 'try_again') {
    const promptPreview =
      params.prompt.promptEn ?? params.prompt.promptBn ?? params.prompt.instructionEn;
    if (existingMistake) {
      await db.mistakes.put({
        ...existingMistake,
        userAnswer: params.evaluation.transcriptText,
        expectedAnswer: params.prompt.sampleAnswerEn,
        explanationEn: params.evaluation.guidanceEn,
        explanationBn: params.evaluation.guidanceBn,
        errorCount: existingMistake.errorCount + 1,
        resolved: false,
        lastOccurredAt: now,
        syncStatus: 'local',
      });
    } else {
      const mistakeRecord: Mistake = {
        id: generateId('mistake'),
        userId,
        module: 'games',
        itemType: 'speaking',
        itemId: mistakeItemId,
        topicId: params.gameId,
        prompt: promptPreview,
        userAnswer: params.evaluation.transcriptText,
        expectedAnswer: params.prompt.sampleAnswerEn,
        explanationEn: params.evaluation.guidanceEn,
        explanationBn: params.evaluation.guidanceBn,
        errorCount: 1,
        resolved: false,
        lastOccurredAt: now,
        createdAt: now,
        syncStatus: 'local',
      };
      await db.mistakes.put(mistakeRecord);
    }
  } else if (isSuccess && existingMistake && !existingMistake.resolved) {
    await db.mistakes.put({
      ...existingMistake,
      resolved: true,
      lastOccurredAt: now,
      syncStatus: 'local',
    });
  }
}

export async function recordGameSessionCompleted(params: {
  userId?: string;
  sessionKey: string;
  gameId: GameId;
  difficulty: GameDifficultyLevel;
  startedAt: number;
  endedAt?: number;
  questionsAttempted: number;
  questionsCorrect: number;
  speakingAttempts: number;
  recognizedResponses: number;
  wordsUsedCount: number;
  timedMinutes: number;
  promptIds: string[];
}): Promise<void> {
  const userId = params.userId ?? DEFAULT_LOCAL_USER_ID;
  const endedAt = params.endedAt ?? Date.now();
  const durationSeconds = Math.max(1, Math.round((endedAt - params.startedAt) / 1000));
  const accuracyPercent =
    params.questionsAttempted > 0
      ? Math.round((params.questionsCorrect / params.questionsAttempted) * 100)
      : 0;

  const historyId = `games_session_${params.sessionKey}`;
  const existingHistory = await db.practiceHistory.get(historyId);
  if (existingHistory) {
    return;
  }

  const historyRecord: PracticeHistoryRecord = {
    id: historyId,
    userId,
    module: 'games',
    sessionStartedAt: params.startedAt,
    sessionEndedAt: endedAt,
    durationSeconds,
    questionsAttempted: params.questionsAttempted,
    questionsCorrect: params.questionsCorrect,
    accuracyPercent,
    itemIds: params.promptIds,
    challengeDurationMinutes: params.timedMinutes > 0 ? params.timedMinutes : undefined,
    practiceScope: encodeGamesPracticeScope({
      gameId: params.gameId,
      difficulty: params.difficulty,
      speakingAttempts: params.speakingAttempts,
      recognizedResponses: params.recognizedResponses,
      wordsUsedCount: params.wordsUsedCount,
    }),
    syncStatus: 'local',
  };

  await db.practiceHistory.put(historyRecord);

  const dateKey = getLocalDateKey(new Date(endedAt));
  const existingActivity = await db.dailyActivities
    .where('[userId+dateKey]')
    .equals([userId, dateKey])
    .filter((a) => a.activityId === 'daily-games')
    .first();

  const activityRecord: DailyActivityRecord = {
    id: existingActivity?.id ?? `activity_${userId}_${dateKey}_daily-games`,
    userId,
    dateKey,
    activityId: 'daily-games',
    title: 'Game Center',
    estimatedMinutes: Math.max(
      existingActivity?.estimatedMinutes ?? 5,
      Math.round(durationSeconds / 60)
    ),
    completed: true,
    completedAt: existingActivity?.completedAt ?? endedAt,
    updatedAt: endedAt,
    syncStatus: 'local',
  };

  await db.dailyActivities.put(activityRecord);
}

export async function getGamesDashboardSnapshot(
  userId: string = DEFAULT_LOCAL_USER_ID
): Promise<{
  metrics: GamesOverviewMetrics;
  perGame: Record<GameId, GameProgressSummary>;
  mistakes: GameMistakeSummary[];
}> {
  const [progressRows, historyRows, mistakeRows] = await Promise.all([
    db.userProgress
      .where('[userId+itemType]')
      .equals([userId, 'speaking'])
      .toArray(),
    db.practiceHistory
      .where('userId')
      .equals(userId)
      .filter((r) => r.module === 'games')
      .toArray(),
    db.mistakes
      .where('userId')
      .equals(userId)
      .filter((m) => m.module === 'games' && !m.resolved)
      .toArray(),
  ]);

  const progressByGame = new Map<GameId, UserProgress>();
  for (const row of progressRows) {
    if (row.itemId.startsWith('game_progress::')) {
      const gameId = row.itemId.replace('game_progress::', '') as GameId;
      progressByGame.set(gameId, row);
    }
  }

  const historyByGame = new Map<
    GameId,
    {
      sessions: number;
      micAttempts: number;
      recognized: number;
      wordsUsed: number;
      bestAcc: number | null;
      lastPlayedAt?: number;
    }
  >();

  let totalSpeakingAttempts = 0;
  let totalRecognizedResponses = 0;
  let totalVocabularyUsedCount = 0;

  for (const h of historyRows) {
    const parsed = decodeGamesPracticeScope(h.practiceScope);
    if (!parsed?.gameId) continue;
    const prev = historyByGame.get(parsed.gameId) ?? {
      sessions: 0,
      micAttempts: 0,
      recognized: 0,
      wordsUsed: 0,
      bestAcc: null,
    };
    prev.sessions += 1;
    prev.micAttempts += parsed.speakingAttempts;
    prev.recognized += parsed.recognizedResponses;
    prev.wordsUsed += parsed.wordsUsedCount;
    prev.bestAcc =
      prev.bestAcc === null
        ? h.accuracyPercent
        : Math.max(prev.bestAcc, h.accuracyPercent);
    prev.lastPlayedAt = Math.max(prev.lastPlayedAt ?? 0, h.sessionEndedAt);
    historyByGame.set(parsed.gameId, prev);

    totalSpeakingAttempts += parsed.speakingAttempts;
    totalRecognizedResponses += parsed.recognizedResponses;
    totalVocabularyUsedCount += parsed.wordsUsedCount;
  }

  const perGame = {} as Record<GameId, GameProgressSummary>;
  let sumAttempts = 0;
  let sumCorrect = 0;
  let gamesPlayedCount = 0;

  for (const def of GAME_DEFINITIONS) {
    const prog = progressByGame.get(def.id);
    const hist = historyByGame.get(def.id);
    const attemptsCount = prog?.attemptsCount ?? 0;
    const correctCount = prog?.correctCount ?? 0;
    const accuracyPercent =
      attemptsCount > 0 ? Math.round((correctCount / attemptsCount) * 100) : null;

    if (attemptsCount > 0 || (hist?.sessions ?? 0) > 0) {
      gamesPlayedCount += 1;
    }
    sumAttempts += attemptsCount;
    sumCorrect += correctCount;

    perGame[def.id] = {
      gameId: def.id,
      attemptsCount,
      completedSessionsCount: hist?.sessions ?? 0,
      speakingAttemptsCount: hist?.micAttempts ?? 0,
      recognizedResponsesCount: hist?.recognized ?? 0,
      accuracyPercent,
      bestAccuracyPercent: hist?.bestAcc ?? accuracyPercent,
      recommendedDifficulty: computeRecommendedDifficulty(
        accuracyPercent,
        attemptsCount,
        prog?.streakCount ?? 0
      ),
      lastPlayedAt: hist?.lastPlayedAt ?? prog?.lastPracticedAt,
    };
  }

  const overallAccuracyPercent =
    sumAttempts > 0 ? Math.round((sumCorrect / sumAttempts) * 100) : null;

  const metrics: GamesOverviewMetrics = {
    totalSpeakingAttempts: Math.max(totalSpeakingAttempts, sumAttempts),
    totalRecognizedResponses,
    totalSessionsCompleted: historyRows.length,
    overallAccuracyPercent,
    gamesPlayedCount,
    totalVocabularyUsedCount,
    repeatedMistakesCount: mistakeRows.length,
    recommendedDifficulty: computeRecommendedDifficulty(
      overallAccuracyPercent,
      sumAttempts,
      sumCorrect >= 5 ? 4 : 1
    ),
  };

  const mistakes: GameMistakeSummary[] = [...mistakeRows]
    .sort((a, b) => b.lastOccurredAt - a.lastOccurredAt)
    .slice(0, 12)
    .map((m) => ({
      id: m.id,
      gameId: m.topicId,
      prompt: m.prompt,
      userAnswer: m.userAnswer,
      expectedAnswer: m.expectedAnswer,
      explanationBn: m.explanationBn,
      errorCount: m.errorCount,
      lastOccurredAt: m.lastOccurredAt,
    }));

  return { metrics, perGame, mistakes };
}
