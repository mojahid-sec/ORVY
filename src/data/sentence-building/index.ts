import type {
  CompactSentenceSeed,
  DifficultyLevel,
  SentenceCategoryId,
  SentenceExercise,
} from '@/src/types/index.ts';
import {
  hydrateSentenceSeed,
  SENTENCE_CATEGORIES,
  SENTENCE_CATEGORY_MAP,
  SENTENCE_DATASET_ID,
  SENTENCE_PRACTICE_MODES,
} from './categories.ts';
import { DAILY_LIFE_PART1_SEEDS } from './dailyLifePart1.ts';
import { DAILY_LIFE_PART2_SEEDS } from './dailyLifePart2.ts';
import { EDUCATION_STUDENT_PART1_SEEDS } from './educationStudentPart1.ts';
import { EDUCATION_STUDENT_PART2_SEEDS } from './educationStudentPart2.ts';
import { GRAMMAR_BASED_PART1_SEEDS } from './grammarBasedPart1.ts';
import { GRAMMAR_BASED_PART2_SEEDS } from './grammarBasedPart2.ts';
import {
  CONVERSATION_EXERCISES,
  PARAGRAPH_EXERCISES,
} from './paragraphsAndConversations.ts';
import { PERSONAL_CONVERSATION_PART1_SEEDS } from './personalConversationPart1.ts';
import { PERSONAL_CONVERSATION_PART2_SEEDS } from './personalConversationPart2.ts';
import { PRACTICAL_SITUATIONS_PART1_SEEDS } from './practicalSituationsPart1.ts';
import { PRACTICAL_SITUATIONS_PART2_SEEDS } from './practicalSituationsPart2.ts';
import { TECHNOLOGY_CS_PART1_SEEDS } from './technologyCsPart1.ts';
import { TECHNOLOGY_CS_PART2_SEEDS } from './technologyCsPart2.ts';

export {
  CONVERSATION_EXERCISES,
  hydrateSentenceSeed,
  PARAGRAPH_EXERCISES,
  SENTENCE_CATEGORIES,
  SENTENCE_CATEGORY_MAP,
  SENTENCE_DATASET_ID,
  SENTENCE_PRACTICE_MODES,
};

export const ALL_SENTENCE_SEEDS: readonly CompactSentenceSeed[] = [
  ...DAILY_LIFE_PART1_SEEDS,
  ...DAILY_LIFE_PART2_SEEDS,
  ...PERSONAL_CONVERSATION_PART1_SEEDS,
  ...PERSONAL_CONVERSATION_PART2_SEEDS,
  ...EDUCATION_STUDENT_PART1_SEEDS,
  ...EDUCATION_STUDENT_PART2_SEEDS,
  ...GRAMMAR_BASED_PART1_SEEDS,
  ...GRAMMAR_BASED_PART2_SEEDS,
  ...PRACTICAL_SITUATIONS_PART1_SEEDS,
  ...PRACTICAL_SITUATIONS_PART2_SEEDS,
  ...TECHNOLOGY_CS_PART1_SEEDS,
  ...TECHNOLOGY_CS_PART2_SEEDS,
];

export const SENTENCE_EXERCISES: readonly SentenceExercise[] =
  ALL_SENTENCE_SEEDS.map(hydrateSentenceSeed);

export const SENTENCE_EXERCISE_MAP: ReadonlyMap<string, SentenceExercise> = new Map(
  SENTENCE_EXERCISES.map((item) => [item.id, item])
);

export const SENTENCE_GRAMMAR_TOPICS: readonly string[] = Array.from(
  new Set(SENTENCE_EXERCISES.map((item) => item.grammarTopic))
).sort((a, b) => a.localeCompare(b));

export const SENTENCE_CATEGORY_COUNTS: Record<SentenceCategoryId, number> = {
  daily_life: 0,
  personal_conversation: 0,
  education_student: 0,
  grammar_based: 0,
  practical_situations: 0,
  technology_cs: 0,
};

export const SENTENCE_DIFFICULTY_COUNTS: Record<DifficultyLevel, number> = {
  beginner: 0,
  elementary: 0,
  intermediate: 0,
  upper_intermediate: 0,
  advanced: 0,
};

for (const exercise of SENTENCE_EXERCISES) {
  SENTENCE_CATEGORY_COUNTS[exercise.categoryId] += 1;
  SENTENCE_DIFFICULTY_COUNTS[exercise.difficulty] += 1;
}
