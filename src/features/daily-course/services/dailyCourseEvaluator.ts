import {
  canonicalizeForComparison,
  expandContractionVariants,
  normalizeSentenceText,
} from '@/src/features/sentence-building/services/sentenceEvaluator.ts';
import type {
  DailyCourseChallenge,
  DailyCourseEvaluationResult,
  DailyCourseExercise,
} from '@/src/types/index.ts';

interface GrammarSlipMatch {
  feedbackBn: string;
  grammarTipBn: string;
}

interface GrammarRule {
  pattern: RegExp;
  feedbackBn: string;
  grammarTipBn: string;
  allowCompoundSubjectBefore?: boolean;
}

const GRAMMAR_SLIP_CHECKS: ReadonlyArray<GrammarRule> = [
  {
    pattern: /\bi\s+(is|are)\b/i,
    feedbackBn: 'ভুল শনাক্ত হয়েছে: "I"-এর সাথে কখনো "is" বা "are" বসে না।',
    grammarTipBn: 'বর্তমানে সবসময় "I am" (বা সংক্ষেপে "I\'m") ব্যবহার করুন।',
    allowCompoundSubjectBefore: true,
  },
  {
    pattern: /\b(you|we|they)\s+is\b/i,
    feedbackBn: 'ভুল শনাক্ত হয়েছে: "You / We / They"-এর সাথে "is" বসে না।',
    grammarTipBn: 'You, We, They-এর সাথে সবসময় "are" ব্যবহার করুন।',
  },
  {
    pattern: /\b(he|she|it)\s+(am|are)\b/i,
    feedbackBn: 'ভুল শনাক্ত হয়েছে: "He / She / It"-এর সাথে "am" বা "are" বসে না।',
    grammarTipBn: 'একবচন কর্তার সাথে "is" বসান।',
  },
  {
    pattern: /\b(he|she|it)\s+have\b/i,
    feedbackBn: 'ভুল শনাক্ত হয়েছে: বর্তমানে "He / She / It"-এর সাথে "have" বসে না।',
    grammarTipBn: 'He, She, It-এর সাথে মালিকানা বোঝাতে "has" (অথবা অতীতে "had") ব্যবহার করুন।',
  },
  {
    pattern: /\bmy\s+(have|has|had|should|can|must|will|need|want|am)\b/i,
    feedbackBn: 'বাংলায় "আমার ..." মনে হলেও ইংরেজি বাক্যের শুরুতে Subject হিসেবে "My" বসে না।',
    grammarTipBn: '"My"-এর পরিবর্তে "I" ব্যবহার করুন (যেমন: I have / I should)।',
  },
  {
    pattern: /\b(can|could|will|would|should|must|may|might)\s+to\s+[a-z]+\b/i,
    feedbackBn: 'Modal verb (can, should, must, will)-এর ঠিক পরেই "to" বসে না।',
    grammarTipBn: '"to" বাদ দিয়ে সরাসরি মূল Verb বসান (যেমন: I can learn, I should study)।',
  },
  {
    pattern: /\b(did|didn't|did not|does|doesn't|does not)\s+[a-z]+\s+(went|ate|saw|came|took|gave|made|got|knew|spoke|wrote|bought|taught|told|thought|understood|slept|woke|won|paid|met|left|lost|kept|heard|finished|played|studied|worked|liked|wanted|needed)\b|\b(did|didn't|did not|does|doesn't|does not)\s+(went|ate|saw|came|took|gave|made|got|knew|spoke|wrote|bought|taught|told|thought|understood|slept|woke|won|paid|met|left|lost|kept|heard|finished|played|studied|worked|liked|wanted|needed)\b/i,
    feedbackBn: 'Did বা Does ব্যবহার করলে মূল Verb-টি Past (went/came/finished) রূপে থাকে না।',
    grammarTipBn: 'Did / Does-এর পরে সবসময় মূল Verb (Base form: go, come, finish) ব্যবহার করুন।',
  },
  {
    pattern: /\b(does|doesn't|does not)\s+[a-z]+\s+(goes|likes|wants|needs|works|plays|studies|eats|drinks|speaks|writes|comes|makes|takes|has)\b|\b(does|doesn't|does not)\s+(goes|likes|wants|needs|works|plays|studies|eats|drinks|speaks|writes|comes|makes|takes|has)\b/i,
    feedbackBn: '"Does / Doesn\'t" ব্যবহার করলে মূল Verb-এর সাথে আর s/es বা "has" বসে না।',
    grammarTipBn: '"Does"-এর পর সবসময় মূল Verb (go, like, work, have) লিখুন।',
  },
  {
    pattern: /\ba\s+(apple|orange|umbrella|egg|elephant|idea|answer|engineer|architect|office|email|error|issue|hour|honest)\b/i,
    feedbackBn: 'শব্দটির শুরুতে vowel sound থাকায় "a" নয়, "an" বসবে।',
    grammarTipBn: 'স্বরধ্বনির (vowel sound) আগে সবসময় "an" ব্যবহার করুন।',
  },
  {
    pattern: /\ban\s+(book|pen|car|bag|boy|girl|student|teacher|doctor|developer|computer|phone|table|chair|house|job|plan|problem|question|word|sentence|meeting|project|report|university|user|uniform|useful)\b/i,
    feedbackBn: 'শব্দটির শুরুতে consonant sound থাকায় "an" নয়, "a" বসবে।',
    grammarTipBn: 'ব্যঞ্জনধ্বনির (consonant sound) আগে সবসময় "a" ব্যবহার করুন।',
  },
  {
    pattern: /\bdiscuss\s+about\b/i,
    feedbackBn: '"discuss"-এর পর কখনো "about" বসে না।',
    grammarTipBn: 'সরাসরি লিখুন "discuss + [বিষয়]" (অথবা "talk about + [বিষয়]")।',
  },
  {
    pattern: /\breturn\s+back\b/i,
    feedbackBn: '"return" মানেই ফিরে আসা বা ফেরত দেওয়া—এর সাথে "back" বসাতে হয় না।',
    grammarTipBn: 'শুধু "return" অথবা "come back / go back" ব্যবহার করুন।',
  },
  {
    pattern: /\brepeat\s+again\b/i,
    feedbackBn: '"repeat" মানেই পুনরায় বলা বা করা—এর সাথে "again" বসাতে হয় না।',
    grammarTipBn: 'শুধু "repeat" অথবা "say it again" লিখুন।',
  },
  {
    pattern: /\bcousin\s+(brother|sister)\b/i,
    feedbackBn: 'ইংরেজিতে "cousin"-এর সাথে "brother" বা "sister" যোগ করা হয় না।',
    grammarTipBn: 'চাচাতো/মামাতো/খালাতো/ফুফাতো ভাই-বোন বোঝাতে শুধু "cousin" ব্যবহার করুন।',
  },
  {
    pattern: /\btold\s+to\s+(me|him|her|us|them|you)\b/i,
    feedbackBn: '"told"-এর পর সরাসরি ব্যক্তির নাম বা pronoun বসে; মাঝে "to" হয় না।',
    grammarTipBn: 'লিখুন "told me" (অথবা "said to me")।',
  },
  {
    pattern: /\balthough\b.*\bbut\b/i,
    feedbackBn: 'ইংরেজিতে একই বাক্যে "Although" এবং "but" একসাথে বসে না।',
    grammarTipBn: 'হয় শুরুতে Although রাখুন (মাঝে শুধু কমা দিন), নাহলে মাঝে but রাখুন।',
  },
  {
    pattern: /\bbecause\b.*\bso\b/i,
    feedbackBn: 'ইংরেজিতে একই বাক্যে "Because" এবং "so" একসাথে বসে না।',
    grammarTipBn: 'যেকোনো একটি সংযোজক ব্যবহার করুন — Because অথবা so।',
  },
  {
    pattern: /\b(want|need)\s+(learn|speak|read|write|go|study|practice|improve|buy|make)\b/i,
    feedbackBn: '"want" বা "need"-এর পর আরেকটি ক্রিয়া এলে মাঝখানে "to" বসাতে হয়।',
    grammarTipBn: 'সঠিক গঠন: want to + verb / need to + verb।',
  },
  {
    pattern: /\benjoy\s+to\s+[a-z]+\b/i,
    feedbackBn: '"enjoy"-এর পরে "to + verb" নয়, "verb-ing" বসে।',
    grammarTipBn: 'যেমন: "enjoy reading" বা "enjoy learning"।',
  },
  {
    pattern: /\b(i|we|you|they|he|she|it)\s+(am|is|are)\s+(agree|agrees|live|lives|understand|understands|know|knows|work|works|go|goes|study|studies|need|needs|want|wants|like|likes)\b/i,
    feedbackBn: 'এই সাধারণ কাজের/মতামতের Verb-গুলোর আগে am/is/are বসে না।',
    grammarTipBn: 'সরাসরি Subject + Verb লিখুন (যেমন: I agree / I live in Dhaka)।',
  },
  {
    pattern: /\bthere\s+is\s+(many|several|two|three|four|five|six|some)\b/i,
    feedbackBn: 'একাধিক জিনিস বা মানুষ বোঝালে "There is" নয়, "There are" বসে।',
    grammarTipBn: 'বহুবচনের আগে সবসময় "There are" ব্যবহার করুন।',
  },
];

function detectCommonEnglishMistakes(rawText: string): GrammarSlipMatch | null {
  const normalized = normalizeSentenceText(rawText);
  for (const rule of GRAMMAR_SLIP_CHECKS) {
    const match = rule.pattern.exec(normalized);
    if (match) {
      if (rule.allowCompoundSubjectBefore) {
        const before = normalized.slice(0, match.index);
        if (/\b(?:and|or|nor)\s+$/i.test(before)) {
          continue;
        }
      }
      return {
        feedbackBn: rule.feedbackBn,
        grammarTipBn: rule.grammarTipBn,
      };
    }
  }
  return null;
}

function tokenizeWords(text: string): string[] {
  return normalizeSentenceText(text)
    .replace(/[.!?,;:"'()]/g, ' ')
    .split(/\s+/)
    .map((token) => token.trim())
    .filter(Boolean);
}

function collectCandidatePool(
  expectedAnswer: string,
  acceptedAnswers: readonly string[],
  promptEn?: string
): string[] {
  const rawPool = [expectedAnswer, ...acceptedAnswers];

  // If the prompt is a fill-in-the-blank template like "We ___ ready to learn.",
  // allow both the blank word ("are") and the full filled sentence ("We are ready to learn.").
  if (promptEn && /_{2,}/.test(promptEn)) {
    const filledExpected = promptEn.replace(/_{2,}/g, expectedAnswer);
    rawPool.push(filledExpected);
    for (const alt of acceptedAnswers) {
      if (!alt.includes(' ')) {
        rawPool.push(promptEn.replace(/_{2,}/g, alt));
      }
    }
  }

  const expanded: string[] = [];
  for (const item of rawPool) {
    expanded.push(item);
    for (const variant of expandContractionVariants(item)) {
      expanded.push(variant);
    }
  }

  return Array.from(new Set(expanded.map((entry) => canonicalizeForComparison(entry)).filter(Boolean)));
}

function matchesAnyAcceptedVariant(userAnswer: string, candidatePool: readonly string[]): boolean {
  const userVariants = expandContractionVariants(userAnswer).map((v) =>
    canonicalizeForComparison(v)
  );
  const direct = canonicalizeForComparison(userAnswer);
  if (direct && candidatePool.includes(direct)) {
    return true;
  }
  return userVariants.some((variant) => variant.length > 0 && candidatePool.includes(variant));
}

function targetWordSatisfied(words: readonly string[], targetWords: readonly string[]): boolean {
  if (targetWords.length === 0) {
    return true;
  }
  const lowerTokens = words.map((w) => w.toLowerCase());
  // If any target word (or stem prefix >= 3 chars) appears, accept as satisfied.
  return targetWords.some((target) => {
    const cleanTarget = target.toLowerCase().trim();
    if (!cleanTarget) return true;
    if (lowerTokens.includes(cleanTarget)) return true;
    const targetParts = cleanTarget.split(/\s+/);
    if (targetParts.length > 1) {
      return targetParts.every((part) => lowerTokens.includes(part));
    }
    if (cleanTarget.length >= 4) {
      return lowerTokens.some((tok) => tok.startsWith(cleanTarget.slice(0, 4)));
    }
    return false;
  });
}

function hasValidSentenceShape(rawText: string, minWords: number): { valid: boolean; reasonBn?: string } {
  const trimmed = normalizeSentenceText(rawText);
  const tokens = tokenizeWords(trimmed);
  if (tokens.length < minWords) {
    return {
      valid: false,
      reasonBn: `কমপক্ষে ${minWords}টি অর্থপূর্ণ ইংরেজি শব্দ দিয়ে একটি পূর্ণ বাক্য লেখার চেষ্টা করুন।`,
    };
  }
  const englishTokens = tokens.filter((t) => /^[a-z0-9']+$/i.test(t));
  if (englishTokens.length < minWords) {
    return {
      valid: false,
      reasonBn: 'অনুগ্রহ করে ইংরেজি অক্ষরে স্পষ্ট শব্দ ব্যবহার করে বাক্য লিখুন।',
    };
  }
  const uniqueTokens = new Set(englishTokens.map((t) => t.toLowerCase()));
  if (englishTokens.length >= 3 && uniqueTokens.size === 1) {
    return {
      valid: false,
      reasonBn: 'একই শব্দ বারবার না লিখে অর্থপূর্ণ একটি ইংরেজি বাক্য গঠন করুন।',
    };
  }
  return { valid: true };
}

export function evaluateDailyExerciseAttempt(
  exercise: DailyCourseExercise,
  rawUserAnswer: string
): DailyCourseEvaluationResult {
  const trimmed = normalizeSentenceText(rawUserAnswer);
  if (!trimmed) {
    return {
      isCorrect: false,
      isExactMatch: false,
      modelAnswer: exercise.expectedAnswer,
      feedbackBn: 'উত্তর ফাঁকা রাখা যাবে না। অনুগ্রহ করে আপনার উত্তর লিখুন বা নির্বাচন করুন।',
      usedAlternativeAccepted: false,
    };
  }

  const candidatePool = collectCandidatePool(
    exercise.expectedAnswer,
    exercise.acceptedAnswers,
    exercise.promptEn
  );

  const exactDirect =
    canonicalizeForComparison(trimmed) === canonicalizeForComparison(exercise.expectedAnswer);

  if (matchesAnyAcceptedVariant(trimmed, candidatePool)) {
    return {
      isCorrect: true,
      isExactMatch: exactDirect,
      matchedVariant: trimmed,
      modelAnswer: exercise.expectedAnswer,
      feedbackBn: exactDirect
        ? `সঠিক হয়েছে! ${exercise.explanationBn}`
        : `চমৎকার! আপনার উত্তরটি স্বাভাবিক ও সঠিক ইংরেজি। ${exercise.explanationBn}`,
      usedAlternativeAccepted: !exactDirect,
    };
  }

  // Check common grammar slips first so learners get tailored Bangla guidance
  const slip = detectCommonEnglishMistakes(trimmed);
  if (slip) {
    return {
      isCorrect: false,
      isExactMatch: false,
      modelAnswer: exercise.expectedAnswer,
      feedbackBn: `${slip.feedbackBn} ${exercise.explanationBn}`,
      grammarTipBn: slip.grammarTipBn,
      usedAlternativeAccepted: false,
    };
  }

  // Open-ended sentence construction modes: accept valid original English sentences
  if (exercise.type === 'make_sentence' || exercise.type === 'write_own') {
    const tokens = tokenizeWords(trimmed);
    const shape = hasValidSentenceShape(trimmed, 3);
    if (!shape.valid) {
      return {
        isCorrect: false,
        isExactMatch: false,
        modelAnswer: exercise.expectedAnswer,
        feedbackBn: shape.reasonBn ?? 'একটি সম্পূর্ণ ইংরেজি বাক্য লেখার চেষ্টা করুন।',
        usedAlternativeAccepted: false,
      };
    }

    if (exercise.targetWords && exercise.targetWords.length > 0) {
      if (!targetWordSatisfied(tokens, exercise.targetWords)) {
        return {
          isCorrect: false,
          isExactMatch: false,
          modelAnswer: exercise.expectedAnswer,
          feedbackBn: `বাক্যটিতে নির্দেশিত শব্দগুলোর অন্তত একটি (${exercise.targetWords.join(' / ')}) ব্যবহার করে চেষ্টা করুন।`,
          usedAlternativeAccepted: false,
        };
      }
    }

    return {
      isCorrect: true,
      isExactMatch: false,
      matchedVariant: trimmed,
      modelAnswer: exercise.expectedAnswer,
      feedbackBn: `দারুণ! আপনি নিজের মতো করে সঠিক ও অর্থপূর্ণ ইংরেজি বাক্য তৈরি করেছেন। ${exercise.explanationBn}`,
      usedAlternativeAccepted: true,
    };
  }

  // For complete_conversation, allow natural short responses that include an English clause >= 3 words without detected slips,
  // while rejecting scrambled word-order permutations of the expected answer.
  if (exercise.type === 'complete_conversation') {
    const tokens = tokenizeWords(trimmed).map((t) => t.toLowerCase());
    const expectedTokens = tokenizeWords(exercise.expectedAnswer).map((t) => t.toLowerCase());
    const isScrambledSameWords =
      tokens.length === expectedTokens.length &&
      [...tokens].sort().join('|') === [...expectedTokens].sort().join('|');
    const overlapCount = expectedTokens.filter((tok) => tokens.includes(tok)).length;
    if (
      !isScrambledSameWords &&
      tokens.length >= 3 &&
      overlapCount >= Math.max(2, Math.floor(expectedTokens.length * 0.55))
    ) {
      return {
        isCorrect: true,
        isExactMatch: false,
        matchedVariant: trimmed,
        modelAnswer: exercise.expectedAnswer,
        feedbackBn: `দারুণ উত্তর! কথোপকথনের সাথে আপনার বাক্যটি একদম মানানসই হয়েছে। ${exercise.explanationBn}`,
        usedAlternativeAccepted: true,
      };
    }
  }

  // Sentence expansion mode: accept natural expansions that retain base tokens and add meaningful detail
  if (exercise.type === 'sentence_expansion') {
    const userTokens = tokenizeWords(trimmed);
    const baseTokens = exercise.baseSentence ? tokenizeWords(exercise.baseSentence) : [];
    const minExpandedWords = Math.max(3, baseTokens.length + 1);
    const shape = hasValidSentenceShape(trimmed, minExpandedWords);

    if (!shape.valid) {
      return {
        isCorrect: false,
        isExactMatch: false,
        modelAnswer: exercise.expectedAnswer,
        feedbackBn:
          baseTokens.length > 0 && userTokens.length <= baseTokens.length
            ? `মূল বাক্যটির (${exercise.baseSentence}) সাথে নতুন শব্দ বা তথ্য যোগ করে বাক্যটি বড় করুন।`
            : (shape.reasonBn ?? 'মূল বাক্যের সাথে নতুন তথ্য যোগ করে আরও বড় বাক্য লিখুন।'),
        grammarTipBn: exercise.hintBn,
        usedAlternativeAccepted: false,
      };
    }

    const lowerUser = userTokens.map((t) => t.toLowerCase());
    const retainedBaseTokens = baseTokens.filter((bt) =>
      lowerUser.some((ut) => ut === bt.toLowerCase())
    );
    const requiredRetained =
      baseTokens.length <= 2 ? baseTokens.length : Math.ceil(baseTokens.length * 0.65);

    if (
      baseTokens.length === 0 ||
      (retainedBaseTokens.length >= requiredRetained && userTokens.length > baseTokens.length)
    ) {
      return {
        isCorrect: true,
        isExactMatch: false,
        matchedVariant: trimmed,
        modelAnswer: exercise.expectedAnswer,
        feedbackBn: `চমৎকার! আপনি মূল বাক্যটি সঠিকভাবে সম্প্রসারিত করেছেন। ${exercise.explanationBn}`,
        usedAlternativeAccepted: true,
      };
    }
  }

  // Question formation targeted guidance
  if (exercise.type === 'question_formation') {
    const lowerTokens = tokenizeWords(trimmed).map((t) => t.toLowerCase());
    const questionStarters = new Set([
      'am',
      'is',
      'are',
      'was',
      'were',
      'do',
      'does',
      'did',
      'can',
      'could',
      'will',
      'would',
      'should',
      'have',
      'has',
      'had',
      'what',
      'who',
      'where',
      'when',
      'why',
      'how',
      'which',
      'whose',
      'whom',
    ]);
    const startsLikeQuestion = lowerTokens.length > 0 && questionStarters.has(lowerTokens[0]!);
    if (!startsLikeQuestion || !trimmed.endsWith('?')) {
      return {
        isCorrect: false,
        isExactMatch: false,
        modelAnswer: exercise.expectedAnswer,
        feedbackBn: `প্রশ্ন তৈরির সময় Auxiliary Verb (Am/Is/Are/Do/Does/Did/Can) বা Wh-word সামনে আনুন এবং শেষে প্রশ্নবোধক চিহ্ন (?) দিন। ${exercise.explanationBn}`,
        grammarTipBn: exercise.hintBn,
        usedAlternativeAccepted: false,
      };
    }
  }

  // Provide targeted feedback for arrange_words if words match but order is wrong
  if (exercise.type === 'arrange_words') {
    const userWordsSorted = tokenizeWords(trimmed).map((w) => w.toLowerCase()).sort().join('|');
    const expectedWordsSorted = tokenizeWords(exercise.expectedAnswer)
      .map((w) => w.toLowerCase())
      .sort()
      .join('|');
    if (userWordsSorted === expectedWordsSorted) {
      return {
        isCorrect: false,
        isExactMatch: false,
        modelAnswer: exercise.expectedAnswer,
        feedbackBn: `শব্দগুলো সব ঠিক আছে, কিন্তু ইংরেজি বাক্যের সাজানোর ক্রম (Word Order) ঠিক হয়নি। ${exercise.explanationBn}`,
        grammarTipBn: exercise.hintBn,
        usedAlternativeAccepted: false,
      };
    }
  }

  return {
    isCorrect: false,
    isExactMatch: false,
    modelAnswer: exercise.expectedAnswer,
    feedbackBn: `এটি পুরোপুরি সঠিক হয়নি। ${exercise.explanationBn}`,
    grammarTipBn: exercise.hintBn,
    usedAlternativeAccepted: false,
  };
}

export function evaluateDailyChallengeAttempt(
  challenge: DailyCourseChallenge,
  rawUserAnswer: string
): DailyCourseEvaluationResult {
  const trimmed = normalizeSentenceText(rawUserAnswer);
  if (!trimmed) {
    return {
      isCorrect: false,
      isExactMatch: false,
      modelAnswer: challenge.expectedAnswer,
      feedbackBn: 'আজকের চ্যালেঞ্জের উত্তরটি খালি রাখা যাবে না। অন্তত একটি বাক্য লিখুন।',
      usedAlternativeAccepted: false,
    };
  }

  const candidatePool = collectCandidatePool(challenge.expectedAnswer, challenge.acceptedAnswers);
  const exactDirect =
    canonicalizeForComparison(trimmed) === canonicalizeForComparison(challenge.expectedAnswer);

  if (matchesAnyAcceptedVariant(trimmed, candidatePool)) {
    return {
      isCorrect: true,
      isExactMatch: exactDirect,
      matchedVariant: trimmed,
      modelAnswer: challenge.expectedAnswer,
      feedbackBn: `চমৎকার! ${challenge.explanationBn}`,
      usedAlternativeAccepted: !exactDirect,
    };
  }

  const slip = detectCommonEnglishMistakes(trimmed);
  if (slip) {
    return {
      isCorrect: false,
      isExactMatch: false,
      modelAnswer: challenge.expectedAnswer,
      feedbackBn: `${slip.feedbackBn} ঠিক করে আবার জমা দিন।`,
      grammarTipBn: slip.grammarTipBn,
      usedAlternativeAccepted: false,
    };
  }

  if (challenge.allowFreeComposition) {
    const minWords = challenge.minWordCount ?? 3;
    const shape = hasValidSentenceShape(trimmed, minWords);
    if (!shape.valid) {
      return {
        isCorrect: false,
        isExactMatch: false,
        modelAnswer: challenge.expectedAnswer,
        feedbackBn: shape.reasonBn ?? 'আরও একটু পূর্ণাঙ্গ বাক্য লিখুন।',
        grammarTipBn: challenge.hintBn,
        usedAlternativeAccepted: false,
      };
    }

    const tokens = tokenizeWords(trimmed);
    if (challenge.targetWords && challenge.targetWords.length > 0) {
      if (!targetWordSatisfied(tokens, challenge.targetWords)) {
        return {
          isCorrect: false,
          isExactMatch: false,
          modelAnswer: challenge.expectedAnswer,
          feedbackBn: `অনুগ্রহ করে নির্দেশিত শব্দের (${challenge.targetWords.join(' / ')}) একটি ব্যবহার করে বাক্যটি লিখুন।`,
          grammarTipBn: challenge.hintBn,
          usedAlternativeAccepted: false,
        };
      }
    }

    return {
      isCorrect: true,
      isExactMatch: false,
      matchedVariant: trimmed,
      modelAnswer: challenge.expectedAnswer,
      feedbackBn: `অভিনন্দন! আপনার নিজের লেখা ইংরেজি বাক্যটি সম্পূর্ণ শুদ্ধ ও অর্থপূর্ণ হয়েছে। ${challenge.explanationBn}`,
      usedAlternativeAccepted: true,
    };
  }

  return {
    isCorrect: false,
    isExactMatch: false,
    modelAnswer: challenge.expectedAnswer,
    feedbackBn: `আরেকটু চেষ্টা করুন। ${challenge.explanationBn}`,
    grammarTipBn: challenge.hintBn,
    usedAlternativeAccepted: false,
  };
}
