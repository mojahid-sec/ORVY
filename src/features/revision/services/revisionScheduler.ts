import type { RevisionRecord, RevisionStatus } from '@/src/types/index.ts';
import type {
  RevisionEvaluationResult,
  RevisionPromptCard,
  RevisionRating,
} from '@/src/types/revision.ts';

export const ONE_DAY_MS = 86_400_000;

export interface ScheduleComputation {
  intervalDays: number;
  easeFactor: number;
  repetitions: number;
  lapses: number;
  status: RevisionStatus;
  dueAt: number;
}

/**
 * Deterministic, explainable spaced-repetition schedule calculation:
 * - Incorrect ('again'): resets repetitions, increments lapses, lowers easeFactor, marks 'due' now (0-day interval).
 * - Difficult ('hard'): schedules for next day (1 day), slightly lowers easeFactor.
 * - Correct ('good'): expands 1d -> 3d -> 7d -> round(interval * easeFactor), capped at 60d.
 * - Easy ('easy'): expands faster (min 3d, then interval * easeFactor * 1.25), capped at 60d.
 */
export function computeNextRevisionSchedule(
  existing: Pick<
    RevisionRecord,
    'intervalDays' | 'easeFactor' | 'repetitions' | 'lapses' | 'status'
  > | null,
  rating: RevisionRating,
  now: number = Date.now()
): ScheduleComputation {
  const prevInterval = Math.max(0, existing?.intervalDays ?? 0);
  const prevEase = existing?.easeFactor ?? 2.5;
  const prevReps = Math.max(0, existing?.repetitions ?? 0);
  const prevLapses = Math.max(0, existing?.lapses ?? 0);

  if (rating === 'again') {
    const nextEase = Math.max(1.3, Number((prevEase - 0.2).toFixed(2)));
    return {
      intervalDays: 0,
      easeFactor: nextEase,
      repetitions: 0,
      lapses: prevLapses + 1,
      status: 'due',
      dueAt: now,
    };
  }

  if (rating === 'hard') {
    const nextEase = Math.max(1.3, Number((prevEase - 0.1).toFixed(2)));
    const nextReps = Math.max(1, prevReps);
    const nextInterval = 1;
    return {
      intervalDays: nextInterval,
      easeFactor: nextEase,
      repetitions: nextReps,
      lapses: prevLapses,
      status: 'scheduled',
      dueAt: now + nextInterval * ONE_DAY_MS,
    };
  }

  if (rating === 'easy') {
    const nextReps = prevReps + 1;
    const nextEase = Math.min(2.8, Number((prevEase + 0.1).toFixed(2)));
    const nextInterval =
      nextReps === 1
        ? 3
        : nextReps === 2
          ? 7
          : Math.min(60, Math.max(7, Math.round(Math.max(3, prevInterval) * nextEase * 1.25)));
    return {
      intervalDays: nextInterval,
      easeFactor: nextEase,
      repetitions: nextReps,
      lapses: prevLapses,
      status: nextReps >= 3 && nextInterval >= 21 ? 'graduated' : 'scheduled',
      dueAt: now + nextInterval * ONE_DAY_MS,
    };
  }

  // Standard 'good' (correct)
  const nextReps = prevReps + 1;
  const nextEase = Math.min(2.8, Number((prevEase + 0.05).toFixed(2)));
  let nextInterval: number;
  if (nextReps === 1) {
    nextInterval = 1;
  } else if (nextReps === 2) {
    nextInterval = 3;
  } else if (nextReps === 3) {
    nextInterval = 7;
  } else {
    nextInterval = Math.min(
      60,
      Math.max(prevInterval + 1, Math.round(Math.max(7, prevInterval) * nextEase))
    );
  }

  return {
    intervalDays: nextInterval,
    easeFactor: nextEase,
    repetitions: nextReps,
    lapses: prevLapses,
    status: nextReps >= 4 && nextInterval >= 21 ? 'graduated' : 'scheduled',
    dueAt: now + nextInterval * ONE_DAY_MS,
  };
}

export function normalizeRevisionAnswer(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[“”"'`]/g, '')
    .replace(/\s+/g, ' ')
    .replace(/[.!?]+$/g, '')
    .trim();
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function sentenceUsesTargetWord(sentence: string, targetWord: string): boolean {
  const cleanSentence = sentence.trim().toLowerCase();
  const cleanTarget = targetWord.trim().toLowerCase();
  if (!cleanSentence || !cleanTarget) {
    return false;
  }

  const pattern = new RegExp(`\\b${escapeRegExp(cleanTarget)}(?:s|es|ed|ing|d|er|est|ly)?\\b`, 'i');
  if (pattern.test(cleanSentence)) {
    return true;
  }

  // Handle irregular y -> ies / ied (e.g. study -> studied) or silent e -> ing (make -> making)
  if (cleanTarget.endsWith('y') && cleanTarget.length > 3) {
    const stem = cleanTarget.slice(0, -1);
    const yPattern = new RegExp(`\\b${escapeRegExp(stem)}(?:ies|ied)\\b`, 'i');
    if (yPattern.test(cleanSentence)) {
      return true;
    }
  }
  if (cleanTarget.endsWith('e') && cleanTarget.length > 3) {
    const stem = cleanTarget.slice(0, -1);
    const ePattern = new RegExp(`\\b${escapeRegExp(stem)}(?:ing|ed)\\b`, 'i');
    if (ePattern.test(cleanSentence)) {
      return true;
    }
  }

  return false;
}

export function formatIntervalGuidance(
  schedule: ScheduleComputation,
  wasIncorrect: boolean
): { en: string; bn: string } {
  if (wasIncorrect) {
    return {
      en: 'Scheduled again immediately in your Due queue. Revisit the explanation and example below before moving on.',
      bn: 'ভুল হওয়ায় এটি আবার দ্রুত রিভিশনের তালিকায় রাখা হয়েছে। এগিয়ে যাওয়ার আগে নিচের ব্যাখ্যা ও উদাহরণটি দেখে নিন।',
    };
  }
  if (schedule.intervalDays <= 1) {
    return {
      en: 'Scheduled for tomorrow (1 day) to lock in short-term recall.',
      bn: 'স্মৃতিতে পাকা করার জন্য আগামীকাল (১ দিন পর) আবার রিভিশনের সময় নির্ধারণ করা হয়েছে।',
    };
  }
  if (schedule.status === 'graduated') {
    return {
      en: `Mastery interval extended to ${schedule.intervalDays} days. You can still review it anytime under All Learned Material.`,
      bn: `ভালো আয়ত্ত হওয়ায় পরবর্তী রিভিশন ${schedule.intervalDays} দিন পর নির্ধারণ করা হয়েছে। চাইলে সব শেখা উপকরণ থেকে যেকোনো সময় অনুশীলন করতে পারবেন।`,
    };
  }
  return {
    en: `Correct! Next review scheduled in ${schedule.intervalDays} days.`,
    bn: `সঠিক হয়েছে! পরবর্তী রিভিশন ${schedule.intervalDays} দিন পর নির্ধারণ করা হয়েছে।`,
  };
}

export function evaluateRevisionAnswer(
  card: RevisionPromptCard,
  rawUserAnswer: string
): RevisionEvaluationResult {
  const trimmed = rawUserAnswer.trim();
  const normalizedUser = normalizeRevisionAnswer(trimmed);
  const alternatives = card.acceptedAnswers.filter(
    (ans) => normalizeRevisionAnswer(ans) !== normalizeRevisionAnswer(card.expectedAnswer)
  );

  if (!normalizedUser) {
    return {
      status: 'incorrect',
      isCorrect: false,
      normalizedUserAnswer: '',
      expectedAnswer: card.expectedAnswer,
      alternativeAnswers: alternatives,
      feedbackTitleEn: 'Please enter or select an answer first',
      feedbackTitleBn: 'আগে একটি উত্তর লিখুন বা নির্বাচন করুন',
      explanationEn: card.explanationEn,
      explanationBn: card.explanationBn,
      exampleSentence: card.exampleSentence,
      exampleBangla: card.exampleBangla,
      reviewGuidanceEn: 'Attempt the question or compare with the model answer to schedule it accurately.',
      reviewGuidanceBn: 'সঠিক সময়সূচি নির্ধারণের জন্য উত্তর দিন অথবা সঠিক উত্তরের সাথে মিলিয়ে দেখুন।',
    };
  }

  // Method 3: Writing a sentence using a learned word
  if (card.method === 'word_sentence_use' && card.targetWord) {
    const wordsInSentence = trimmed.split(/\s+/).filter(Boolean);
    const hasWord = sentenceUsesTargetWord(trimmed, card.targetWord);

    if (!hasWord) {
      return {
        status: 'incorrect',
        isCorrect: false,
        normalizedUserAnswer: normalizedUser,
        expectedAnswer: card.expectedAnswer,
        alternativeAnswers: alternatives,
        feedbackTitleEn: `Use the target word "${card.targetWord}" inside your sentence`,
        feedbackTitleBn: `আপনার বাক্যে "${card.targetWord}" শব্দটি ব্যবহার করুন`,
        explanationEn: card.explanationEn,
        explanationBn: card.explanationBn,
        exampleSentence: card.exampleSentence,
        exampleBangla: card.exampleBangla,
        reviewGuidanceEn: `Study the model sentence with "${card.targetWord}" and try writing another natural sentence.`,
        reviewGuidanceBn: `"${card.targetWord}" দিয়ে দেওয়া আদর্শ বাক্যটি পড়ে নতুন করে আরেকটি বাক্য লেখার চেষ্টা করুন।`,
      };
    }

    if (wordsInSentence.length < 3) {
      return {
        status: 'incorrect',
        isCorrect: false,
        normalizedUserAnswer: normalizedUser,
        expectedAnswer: card.expectedAnswer,
        alternativeAnswers: alternatives,
        feedbackTitleEn: 'Write a complete sentence (at least 3 words)',
        feedbackTitleBn: 'অন্তত ৩টি শব্দ ব্যবহার করে একটি পূর্ণাঙ্গ বাক্য লিখুন',
        explanationEn: card.explanationEn,
        explanationBn: card.explanationBn,
        exampleSentence: card.exampleSentence,
        exampleBangla: card.exampleBangla,
        reviewGuidanceEn: 'Include a clear subject and verb alongside the target word.',
        reviewGuidanceBn: 'লক্ষ্য শব্দের সাথে স্পষ্ট Subject এবং Verb যোগ করে পূর্ণ বাক্য তৈরি করুন।',
      };
    }

    const matchesKnown = [card.expectedAnswer, ...card.acceptedAnswers].some(
      (candidate) => normalizeRevisionAnswer(candidate) === normalizedUser
    );
    if (matchesKnown) {
      return {
        status: 'correct',
        isCorrect: true,
        normalizedUserAnswer: normalizedUser,
        expectedAnswer: card.expectedAnswer,
        alternativeAnswers: alternatives,
        feedbackTitleEn: 'Natural sentence!',
        feedbackTitleBn: 'চমৎকার ও সঠিক বাক্য!',
        explanationEn: card.explanationEn,
        explanationBn: card.explanationBn,
        exampleSentence: card.exampleSentence,
        exampleBangla: card.exampleBangla,
        reviewGuidanceEn: 'Good recall in real sentence context.',
        reviewGuidanceBn: 'বাস্তব বাক্যে শব্দটি সঠিকভাবে প্রয়োগ করেছেন।',
      };
    }

    // Valid length & uses target word — ask learner to compare against teacher example
    return {
      status: 'needs_self_review',
      isCorrect: false,
      normalizedUserAnswer: normalizedUser,
      expectedAnswer: card.expectedAnswer,
      alternativeAnswers: alternatives,
      feedbackTitleEn: 'Compare your sentence with the reference example',
      feedbackTitleBn: 'আদর্শ উদাহরণের সাথে আপনার বাক্যটি মিলিয়ে নিন',
      explanationEn: card.explanationEn,
      explanationBn: card.explanationBn,
      exampleSentence: card.exampleSentence,
      exampleBangla: card.exampleBangla,
      reviewGuidanceEn:
        'Check grammar and word meaning against the model sentence, then confirm if your sentence is natural.',
      reviewGuidanceBn:
        'আদর্শ বাক্যের সাথে ব্যাকরণ ও অর্থ মিলিয়ে দেখে আপনার বাক্যটি সঠিক কি না নিশ্চিত করুন।',
    };
  }

  // Standard deterministic matching (case-insensitive, punctuation-trimmed)
  const acceptedSet = new Set(
    [card.expectedAnswer, ...card.acceptedAnswers]
      .map((item) => normalizeRevisionAnswer(item))
      .filter(Boolean)
  );

  const isExact = acceptedSet.has(normalizedUser);
  if (isExact) {
    return {
      status: 'correct',
      isCorrect: true,
      normalizedUserAnswer: normalizedUser,
      expectedAnswer: card.expectedAnswer,
      alternativeAnswers: alternatives,
      feedbackTitleEn: 'Correct!',
      feedbackTitleBn: 'সঠিক উত্তর!',
      explanationEn: card.explanationEn,
      explanationBn: card.explanationBn,
      exampleSentence: card.exampleSentence,
      exampleBangla: card.exampleBangla,
      reviewGuidanceEn: 'Recall confirmed.',
      reviewGuidanceBn: 'সঠিকভাবে মনে করতে পেরেছেন।',
    };
  }

  return {
    status: 'incorrect',
    isCorrect: false,
    normalizedUserAnswer: normalizedUser,
    expectedAnswer: card.expectedAnswer,
    alternativeAnswers: alternatives,
    feedbackTitleEn: 'Not quite — review the correct answer below',
    feedbackTitleBn: 'সঠিক হয়নি — নিচের সঠিক উত্তর ও ব্যাখ্যা দেখে নিন',
    explanationEn: card.explanationEn,
    explanationBn: card.explanationBn,
    exampleSentence: card.exampleSentence,
    exampleBangla: card.exampleBangla,
    reviewGuidanceEn:
      card.method === 'spelling_review'
        ? `Notice the exact spelling "${card.expectedAnswer}" and try writing it carefully on the next pass.`
        : `Compare your answer with "${card.expectedAnswer}" and review the rule/meaning below.`,
    reviewGuidanceBn:
      card.method === 'spelling_review'
        ? `"${card.expectedAnswer}" বানানটি মনোযোগ দিয়ে লক্ষ্য করুন; এটি আবার অনুশীলনের জন্য রাখা হয়েছে।`
        : `"${card.expectedAnswer}"-এর সাথে আপনার উত্তর মিলিয়ে নিন এবং নিচের ব্যাখ্যাটি পড়ুন।`,
  };
}
