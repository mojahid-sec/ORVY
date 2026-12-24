import type {
  GrammarCategoryId,
  GrammarLesson,
  GrammarQuestion,
} from '@/src/types/index.ts';
import { ADVANCED_GRAMMAR_LESSONS } from './advancedGrammarLessons.ts';
import { BASIC_GRAMMAR_LESSONS } from './basicGrammarLessons.ts';
import {
  GRAMMAR_CATEGORIES,
  GRAMMAR_CATEGORY_MAP,
  GRAMMAR_PRACTICE_MODES,
  type GrammarModeDescriptor,
} from './categories.ts';
import { PRACTICAL_ENGLISH_LESSONS } from './practicalEnglishLessons.ts';
import { SENTENCE_STRUCTURE_LESSONS } from './sentenceStructureLessons.ts';
import { TENSES_LESSONS } from './tensesLessons.ts';

export {
  ADVANCED_GRAMMAR_LESSONS,
  BASIC_GRAMMAR_LESSONS,
  GRAMMAR_CATEGORIES,
  GRAMMAR_CATEGORY_MAP,
  GRAMMAR_PRACTICE_MODES,
  PRACTICAL_ENGLISH_LESSONS,
  SENTENCE_STRUCTURE_LESSONS,
  TENSES_LESSONS,
};
export type { GrammarModeDescriptor };

export const ALL_GRAMMAR_LESSONS: readonly GrammarLesson[] = [
  ...BASIC_GRAMMAR_LESSONS,
  ...TENSES_LESSONS,
  ...SENTENCE_STRUCTURE_LESSONS,
  ...ADVANCED_GRAMMAR_LESSONS,
  ...PRACTICAL_ENGLISH_LESSONS,
];

export const GRAMMAR_LESSONS_BY_CATEGORY: Record<GrammarCategoryId, readonly GrammarLesson[]> = {
  basic_grammar: BASIC_GRAMMAR_LESSONS,
  tenses: TENSES_LESSONS,
  sentence_structure: SENTENCE_STRUCTURE_LESSONS,
  advanced_grammar: ADVANCED_GRAMMAR_LESSONS,
  practical_english: PRACTICAL_ENGLISH_LESSONS,
};

export const GRAMMAR_LESSON_MAP: ReadonlyMap<string, GrammarLesson> = new Map(
  ALL_GRAMMAR_LESSONS.map((lesson) => [lesson.id, lesson])
);

export const GRAMMAR_ALL_QUESTIONS: readonly GrammarQuestion[] = ALL_GRAMMAR_LESSONS.flatMap(
  (lesson) => lesson.questions
);

export const GRAMMAR_QUESTION_MAP: ReadonlyMap<string, GrammarQuestion> = new Map(
  GRAMMAR_ALL_QUESTIONS.map((question) => [question.id, question])
);
