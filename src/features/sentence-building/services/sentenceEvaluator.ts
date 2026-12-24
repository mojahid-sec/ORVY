import type {
  ConversationTurn,
  ParagraphBuildingExercise,
  SentenceDetectedIssue,
  SentenceEvaluationResult,
  SentenceExercise,
  SentencePracticeMode,
} from '@/src/types/index.ts';

const CONTRACTION_PAIRS: ReadonlyArray<readonly [string, string]> = [
  ["don't", 'do not'],
  ["doesn't", 'does not'],
  ["didn't", 'did not'],
  ["isn't", 'is not'],
  ["aren't", 'are not'],
  ["wasn't", 'was not'],
  ["weren't", 'were not'],
  ["haven't", 'have not'],
  ["hasn't", 'has not'],
  ["hadn't", 'had not'],
  ["won't", 'will not'],
  ["wouldn't", 'would not'],
  ["can't", 'cannot'],
  ["can't", 'can not'],
  ["couldn't", 'could not'],
  ["shouldn't", 'should not'],
  ["mustn't", 'must not'],
  ["i'm", 'i am'],
  ["you're", 'you are'],
  ["he's", 'he is'],
  ["she's", 'she is'],
  ["it's", 'it is'],
  ["we're", 'we are'],
  ["they're", 'they are'],
  ["i've", 'i have'],
  ["you've", 'you have'],
  ["we've", 'we have'],
  ["they've", 'they have'],
  ["i'll", 'i will'],
  ["you'll", 'you will'],
  ["he'll", 'he will'],
  ["she'll", 'she will'],
  ["it'll", 'it will'],
  ["we'll", 'we will'],
  ["they'll", 'they will'],
  ["i'd", 'i would'],
  ["you'd", 'you would'],
  ["he'd", 'he would'],
  ["she'd", 'she would'],
  ["we'd", 'we would'],
  ["they'd", 'they would'],
  ["there's", 'there is'],
  ["that's", 'that is'],
  ["what's", 'what is'],
  ["who's", 'who is'],
  ["let's", 'let us'],
];

const ARTICLES = new Set(['a', 'an', 'the']);
const PREPOSITIONS = new Set([
  'in',
  'on',
  'at',
  'to',
  'for',
  'from',
  'with',
  'by',
  'of',
  'into',
  'onto',
  'about',
  'since',
  'until',
  'till',
  'during',
  'before',
  'after',
  'under',
  'over',
  'beside',
  'near',
  'between',
  'among',
  'through',
]);
const AUXILIARIES = new Set([
  'am',
  'is',
  'are',
  'was',
  'were',
  'be',
  'been',
  'being',
  'do',
  'does',
  'did',
  'have',
  'has',
  'had',
  'will',
  'would',
  'shall',
  'should',
  'can',
  'could',
  'may',
  'might',
  'must',
]);
const SINGULAR_THIRD_SUBJECTS = new Set(['he', 'she', 'it']);
const PLURAL_SUBJECTS = new Set(['we', 'they', 'you']);

const STOP_WORDS = new Set([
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
  'be',
  'to',
  'of',
  'in',
  'on',
  'at',
  'for',
  'and',
  'or',
  'my',
  'your',
  'his',
  'her',
  'our',
  'their',
]);

export function normalizeSentenceText(raw: string): string {
  return raw
    .replace(/[\u2018\u2019\u02BC]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u00A0/g, ' ')
    .trim()
    .replace(/\s+/g, ' ');
}

export function canonicalizeForComparison(raw: string): string {
  return normalizeSentenceText(raw)
    .toLowerCase()
    .replace(/[,;:"'()]/g, (ch) => (ch === "'" ? "'" : ' '))
    .replace(/\s+([.!?])/g, '$1')
    .replace(/[.!?]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function expandContractionVariants(raw: string): string[] {
  const base = canonicalizeForComparison(raw);
  const variants = new Set<string>([base]);

  let expanded = base;
  for (const [shortForm, fullForm] of CONTRACTION_PAIRS) {
    const escaped = shortForm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    expanded = expanded.replace(new RegExp(`\\b${escaped}\\b`, 'g'), fullForm);
  }
  variants.add(expanded);

  let collapsed = base;
  for (const [shortForm, fullForm] of CONTRACTION_PAIRS) {
    const escaped = fullForm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    collapsed = collapsed.replace(new RegExp(`\\b${escaped}\\b`, 'g'), shortForm);
  }
  variants.add(collapsed);

  return Array.from(variants);
}

function tokenizeWords(raw: string): string[] {
  const expanded = expandContractionVariants(raw)[1] ?? canonicalizeForComparison(raw);
  return expanded
    .split(/\s+/)
    .map((w) => w.replace(/^[.,!?;:"'()]+|[.,!?;:"'()]+$/g, ''))
    .filter((w) => w.length > 0);
}

function tokenizeDisplayWords(raw: string): string[] {
  return normalizeSentenceText(raw)
    .split(/\s+/)
    .map((w) => w.replace(/[.,!?;:]+$/g, ''))
    .filter((w) => w.length > 0);
}

export function levenshteinDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  const prev = new Array<number>(n + 1);
  const curr = new Array<number>(n + 1);
  for (let j = 0; j <= n; j += 1) {
    prev[j] = j;
  }

  for (let i = 1; i <= m; i += 1) {
    curr[0] = i;
    for (let j = 1; j <= n; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(
        (prev[j] ?? 0) + 1,
        (curr[j - 1] ?? 0) + 1,
        (prev[j - 1] ?? 0) + cost
      );
    }
    for (let j = 0; j <= n; j += 1) {
      prev[j] = curr[j] ?? 0;
    }
  }
  return prev[n] ?? 0;
}

function lcsTokenIndices(a: readonly string[], b: readonly string[]): Set<string> {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));

  for (let i = m - 1; i >= 0; i -= 1) {
    for (let j = n - 1; j >= 0; j -= 1) {
      if (a[i] === b[j]) {
        dp[i]![j] = 1 + (dp[i + 1]?.[j + 1] ?? 0);
      } else {
        dp[i]![j] = Math.max(dp[i + 1]?.[j] ?? 0, dp[i]?.[j + 1] ?? 0);
      }
    }
  }

  const matchedPairs = new Set<string>();
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (a[i] === b[j]) {
      matchedPairs.add(`${i}:${j}`);
      i += 1;
      j += 1;
    } else if ((dp[i + 1]?.[j] ?? 0) >= (dp[i]?.[j + 1] ?? 0)) {
      i += 1;
    } else {
      j += 1;
    }
  }
  return matchedPairs;
}

function isSvaPair(userWord: string, expectedWord: string): boolean {
  if (userWord === expectedWord) return false;
  if (`${userWord}s` === expectedWord || `${userWord}es` === expectedWord) return true;
  if (`${expectedWord}s` === userWord || `${expectedWord}es` === userWord) return true;
  if (userWord.endsWith('y') && `${userWord.slice(0, -1)}ies` === expectedWord) return true;
  if (expectedWord.endsWith('y') && `${expectedWord.slice(0, -1)}ies` === userWord) return true;
  if ((userWord === 'have' && expectedWord === 'has') || (userWord === 'has' && expectedWord === 'have')) return true;
  if ((userWord === 'do' && expectedWord === 'does') || (userWord === 'does' && expectedWord === 'do')) return true;
  if ((userWord === 'is' && expectedWord === 'are') || (userWord === 'are' && expectedWord === 'is')) return true;
  if ((userWord === 'was' && expectedWord === 'were') || (userWord === 'were' && expectedWord === 'was')) return true;
  return false;
}

function looksLikeSameWordDifferentTense(a: string, b: string): boolean {
  const stems: ReadonlyArray<readonly [string, string]> = [
    ['go', 'went'],
    ['go', 'gone'],
    ['come', 'came'],
    ['eat', 'ate'],
    ['eat', 'eaten'],
    ['write', 'wrote'],
    ['write', 'written'],
    ['read', 'read'],
    ['see', 'saw'],
    ['see', 'seen'],
    ['buy', 'bought'],
    ['bring', 'brought'],
    ['take', 'took'],
    ['take', 'taken'],
    ['make', 'made'],
    ['give', 'gave'],
    ['give', 'given'],
    ['speak', 'spoke'],
    ['speak', 'spoken'],
    ['know', 'knew'],
    ['know', 'known'],
    ['run', 'ran'],
    ['feel', 'felt'],
    ['sleep', 'slept'],
    ['leave', 'left'],
    ['keep', 'kept'],
    ['think', 'thought'],
    ['teach', 'taught'],
    ['find', 'found'],
    ['get', 'got'],
    ['begin', 'began'],
    ['begin', 'begun'],
  ];
  for (const [x, y] of stems) {
    if ((a === x && b === y) || (a === y && b === x)) return true;
  }
  if (
    a.length >= 3 &&
    b.length >= 3 &&
    (b.startsWith(a) || a.startsWith(b)) &&
    (a.endsWith('ed') || b.endsWith('ed') || a.endsWith('ing') || b.endsWith('ing'))
  ) {
    return true;
  }
  return false;
}

function detectSentenceIssues(
  rawUserAnswer: string,
  candidates: readonly string[]
): {
  bestCandidate: string;
  incorrectPhrases: string[];
  missingPhrases: string[];
  issues: SentenceDetectedIssue[];
  correctedVersion: string;
  contentOverlapRatio: number;
} {
  const userWords = tokenizeWords(rawUserAnswer);
  const displayUserWords = tokenizeDisplayWords(rawUserAnswer);

  let chosenCandidate = candidates[0] ?? '';
  let bestScore = -1;

  for (const candidate of candidates) {
    const expWords = tokenizeWords(candidate);
    const matches = lcsTokenIndices(userWords, expWords);
    const score = matches.size / Math.max(userWords.length, expWords.length, 1);
    if (score > bestScore) {
      bestScore = score;
      chosenCandidate = candidate;
    }
  }

  const expectedWords = tokenizeWords(chosenCandidate);
  const displayExpectedWords = tokenizeDisplayWords(chosenCandidate);
  const matchedPairs = lcsTokenIndices(userWords, expectedWords);

  const matchedUserIdx = new Set<number>();
  const matchedExpIdx = new Set<number>();
  for (const pair of matchedPairs) {
    const [uiStr, eiStr] = pair.split(':');
    matchedUserIdx.add(Number(uiStr));
    matchedExpIdx.add(Number(eiStr));
  }

  const unmatchedUserTokens: Array<{ idx: number; word: string; display: string }> = [];
  const unmatchedExpTokens: Array<{ idx: number; word: string; display: string }> = [];

  userWords.forEach((word, idx) => {
    if (!matchedUserIdx.has(idx)) {
      unmatchedUserTokens.push({ idx, word, display: displayUserWords[idx] ?? word });
    }
  });
  expectedWords.forEach((word, idx) => {
    if (!matchedExpIdx.has(idx)) {
      unmatchedExpTokens.push({ idx, word, display: displayExpectedWords[idx] ?? word });
    }
  });

  const issues: SentenceDetectedIssue[] = [];
  const consumedExp = new Set<number>();
  const consumedUser = new Set<number>();

  // 1. Check direct SVA patterns in user tokens (e.g. "he go", "she want", "they is")
  for (let i = 0; i < userWords.length - 1; i += 1) {
    const subj = userWords[i] ?? '';
    const verb = userWords[i + 1] ?? '';
    if (SINGULAR_THIRD_SUBJECTS.has(subj)) {
      const matchingExpectedSva = unmatchedExpTokens.find(
        (exp) => !consumedExp.has(exp.idx) && isSvaPair(verb, exp.word)
      );
      if (matchingExpectedSva && !matchedUserIdx.has(i + 1)) {
        consumedUser.add(i + 1);
        consumedExp.add(matchingExpectedSva.idx);
        issues.push({
          type: 'subject_verb_agreement',
          userToken: verb,
          expectedToken: matchingExpectedSva.display,
          messageBn: `Subject "${subj}" (3rd person singular) হওয়ায় "${verb}"-এর বদলে "${matchingExpectedSva.display}" বসবে।`,
          messageEn: `Use "${matchingExpectedSva.display}" instead of "${verb}" with singular subject "${subj}".`,
        });
      }
    } else if (PLURAL_SUBJECTS.has(subj) && (verb === 'is' || verb === 'was' || verb === 'has')) {
      const matchingExpectedSva = unmatchedExpTokens.find(
        (exp) => !consumedExp.has(exp.idx) && isSvaPair(verb, exp.word)
      );
      if (matchingExpectedSva) {
        consumedUser.add(i + 1);
        consumedExp.add(matchingExpectedSva.idx);
        issues.push({
          type: 'subject_verb_agreement',
          userToken: verb,
          expectedToken: matchingExpectedSva.display,
          messageBn: `Subject "${subj}"-এর সাথে "${verb}" নয়, "${matchingExpectedSva.display}" ব্যবহৃত হয়।`,
          messageEn: `Subject "${subj}" requires "${matchingExpectedSva.display}" instead of "${verb}".`,
        });
      }
    }
  }

  // 2. Pair remaining unmatched tokens for SVA, spelling, preposition, article, tense
  for (const u of unmatchedUserTokens) {
    if (consumedUser.has(u.idx)) continue;

    // Word order check: exact word exists in unmatched expected tokens
    const sameWordOrder = unmatchedExpTokens.find(
      (e) => !consumedExp.has(e.idx) && e.word === u.word
    );
    if (sameWordOrder) {
      consumedUser.add(u.idx);
      consumedExp.add(sameWordOrder.idx);
      issues.push({
        type: 'word_order',
        userToken: u.display,
        expectedToken: sameWordOrder.display,
        messageBn: `"${u.display}" শব্দটি সঠিক, তবে বাক্যে এর অবস্থান পরিবর্তন করতে হবে।`,
        messageEn: `"${u.display}" is needed, but its word order in the sentence should be adjusted.`,
      });
      continue;
    }

    // SVA
    const svaMatch = unmatchedExpTokens.find(
      (e) => !consumedExp.has(e.idx) && isSvaPair(u.word, e.word)
    );
    if (svaMatch) {
      consumedUser.add(u.idx);
      consumedExp.add(svaMatch.idx);
      issues.push({
        type: 'subject_verb_agreement',
        userToken: u.display,
        expectedToken: svaMatch.display,
        messageBn: `Subject-Verb Agreement অনুযায়ী "${u.display}"-এর পরিবর্তে "${svaMatch.display}" হবে।`,
        messageEn: `Subject-verb agreement requires "${svaMatch.display}" instead of "${u.display}".`,
      });
      continue;
    }

    // Article mismatch
    if (ARTICLES.has(u.word)) {
      const artMatch = unmatchedExpTokens.find(
        (e) => !consumedExp.has(e.idx) && ARTICLES.has(e.word)
      );
      if (artMatch) {
        consumedUser.add(u.idx);
        consumedExp.add(artMatch.idx);
        issues.push({
          type: 'article',
          userToken: u.display,
          expectedToken: artMatch.display,
          messageBn: `Article "${u.display}"-এর পরিবর্তে এখানে "${artMatch.display}" ব্যবহার করুন।`,
          messageEn: `Use the article "${artMatch.display}" instead of "${u.display}".`,
        });
        continue;
      }
    }

    // Preposition mismatch
    if (PREPOSITIONS.has(u.word)) {
      const prepMatch = unmatchedExpTokens.find(
        (e) => !consumedExp.has(e.idx) && PREPOSITIONS.has(e.word)
      );
      if (prepMatch) {
        consumedUser.add(u.idx);
        consumedExp.add(prepMatch.idx);
        issues.push({
          type: 'preposition',
          userToken: u.display,
          expectedToken: prepMatch.display,
          messageBn: `Preposition হিসেবে "${u.display}"-এর পরিবর্তে "${prepMatch.display}" বসবে।`,
          messageEn: `Replace preposition "${u.display}" with "${prepMatch.display}".`,
        });
        continue;
      }
    }

    // Tense / verb form mismatch
    const tenseMatch = unmatchedExpTokens.find(
      (e) => !consumedExp.has(e.idx) && looksLikeSameWordDifferentTense(u.word, e.word)
    );
    if (tenseMatch) {
      consumedUser.add(u.idx);
      consumedExp.add(tenseMatch.idx);
      issues.push({
        type: 'tense_verb',
        userToken: u.display,
        expectedToken: tenseMatch.display,
        messageBn: `Tense বা ক্রিয়ার রূপ অনুযায়ী "${u.display}"-এর জায়গায় "${tenseMatch.display}" ব্যবহার করুন।`,
        messageEn: `Adjust verb tense/form from "${u.display}" to "${tenseMatch.display}".`,
      });
      continue;
    }

    // Spelling typo check via Levenshtein distance
    const spellingMatch = unmatchedExpTokens.find((e) => {
      if (consumedExp.has(e.idx)) return false;
      const maxLen = Math.max(u.word.length, e.word.length);
      if (maxLen < 3) return false;
      const dist = levenshteinDistance(u.word, e.word);
      return (maxLen >= 5 && dist <= 2) || (maxLen >= 3 && dist === 1);
    });
    if (spellingMatch) {
      consumedUser.add(u.idx);
      consumedExp.add(spellingMatch.idx);
      issues.push({
        type: 'spelling',
        userToken: u.display,
        expectedToken: spellingMatch.display,
        messageBn: `বানান সংশোধন: "${u.display}" নয়, সঠিক বানান হলো "${spellingMatch.display}"।`,
        messageEn: `Spelling check: "${u.display}" should be spelled "${spellingMatch.display}".`,
      });
      continue;
    }
  }

  // 3. Remaining missing words (articles, auxiliaries, prepositions, or key words)
  for (const e of unmatchedExpTokens) {
    if (consumedExp.has(e.idx)) continue;
    if (ARTICLES.has(e.word)) {
      issues.push({
        type: 'article',
        expectedToken: e.display,
        messageBn: `বাক্যে Article "${e.display}" যোগ করা প্রয়োজন।`,
        messageEn: `Missing article "${e.display}".`,
      });
    } else if (AUXILIARIES.has(e.word)) {
      issues.push({
        type: 'tense_verb',
        expectedToken: e.display,
        messageBn: `সাহায্যকারী ক্রিয়া (auxiliary verb) "${e.display}" বাদ পড়েছে।`,
        messageEn: `Missing auxiliary verb "${e.display}".`,
      });
    } else if (PREPOSITIONS.has(e.word)) {
      issues.push({
        type: 'preposition',
        expectedToken: e.display,
        messageBn: `Preposition "${e.display}" বাদ পড়েছে।`,
        messageEn: `Missing preposition "${e.display}".`,
      });
    } else {
      issues.push({
        type: 'missing_word',
        expectedToken: e.display,
        messageBn: `গুরুত্বপূর্ণ শব্দ "${e.display}" বাক্যে অনুপস্থিত।`,
        messageEn: `Missing key word "${e.display}".`,
      });
    }
  }

  const extraUserTokens = unmatchedUserTokens.filter((u) => !consumedUser.has(u.idx));
  for (const extra of extraUserTokens.slice(0, 3)) {
    issues.push({
      type: 'extra_word',
      userToken: extra.display,
      messageBn: `"${extra.display}" শব্দটি এখানে অপ্রয়োজনীয় বা বাক্যের গঠনের সাথে মিলছে না।`,
      messageEn: `"${extra.display}" does not match the expected structure.`,
    });
  }

  const incorrectPhrases = Array.from(
    new Set(unmatchedUserTokens.map((u) => u.display))
  ).slice(0, 8);
  const missingPhrases = Array.from(
    new Set(unmatchedExpTokens.map((e) => e.display))
  ).slice(0, 8);

  const userContent = userWords.filter((w) => !STOP_WORDS.has(w));
  const expContent = expectedWords.filter((w) => !STOP_WORDS.has(w));
  const expContentSet = new Set(expContent);
  const sharedContent = userContent.filter((w) => expContentSet.has(w)).length;
  const contentOverlapRatio =
    expContent.length > 0 ? sharedContent / expContent.length : bestScore;

  return {
    bestCandidate: chosenCandidate,
    incorrectPhrases,
    missingPhrases,
    issues: issues.slice(0, 8),
    correctedVersion: chosenCandidate,
    contentOverlapRatio,
  };
}

export function evaluateSentenceAttempt(
  exercise: SentenceExercise,
  rawUserAnswer: string,
  mode: SentencePracticeMode
): SentenceEvaluationResult {
  const cleanUser = normalizeSentenceText(rawUserAnswer);
  const bestAnswer = normalizeSentenceText(exercise.english);
  const otherAcceptedAnswers = exercise.acceptedEnglish
    .map(normalizeSentenceText)
    .filter((item) => item.length > 0 && item !== bestAnswer);

  const whyCorrectEn = `Matches the grammar pattern "${exercise.structure}" (${exercise.grammarTopic}).`;
  const whyCorrectBn = `এই বাক্যটি "${exercise.grammarTopic}"-এর সঠিক গঠন (${exercise.structure}) অনুসরণ করেছে।`;

  if (!cleanUser) {
    return {
      status: 'incorrect',
      isCorrect: false,
      userAnswer: '',
      bestAnswer,
      otherAcceptedAnswers,
      correctedVersion: bestAnswer,
      incorrectPhrases: [],
      missingPhrases: tokenizeDisplayWords(bestAnswer),
      issues: [
        {
          type: 'missing_word',
          messageBn: 'কোনো ইংরেজি উত্তর লেখা হয়নি।',
          messageEn: 'No English sentence was entered.',
        },
      ],
      grammarStructure: exercise.structure,
      explanationBn: exercise.explanationBn,
      whyCorrectBn,
      whyCorrectEn,
    };
  }

  // Mode C (Missing Words): user might type only the missing word OR the full completed sentence
  if (mode === 'missing_words' && exercise.missingWordsAnswer && exercise.missingWordsTemplate) {
    const cleanExpectedBlank = canonicalizeForComparison(exercise.missingWordsAnswer);
    const cleanUserCanon = canonicalizeForComparison(cleanUser);
    if (cleanUserCanon === cleanExpectedBlank) {
      return {
        status: 'correct',
        isCorrect: true,
        userAnswer: cleanUser,
        bestAnswer,
        otherAcceptedAnswers,
        correctedVersion: bestAnswer,
        incorrectPhrases: [],
        missingPhrases: [],
        issues: [],
        grammarStructure: exercise.structure,
        explanationBn: exercise.explanationBn,
        whyCorrectBn,
        whyCorrectEn,
      };
    }
    const filledCandidate = exercise.missingWordsTemplate.replace('______', cleanUser);
    const filledVariants = expandContractionVariants(filledCandidate);
    const allCandidates = [bestAnswer, ...otherAcceptedAnswers];
    const expectedVariants = new Set<string>();
    for (const c of allCandidates) {
      for (const v of expandContractionVariants(c)) {
        expectedVariants.add(v);
      }
    }
    if (filledVariants.some((v) => expectedVariants.has(v))) {
      return {
        status: 'correct',
        isCorrect: true,
        userAnswer: cleanUser,
        bestAnswer,
        otherAcceptedAnswers,
        correctedVersion: bestAnswer,
        incorrectPhrases: [],
        missingPhrases: [],
        issues: [],
        grammarStructure: exercise.structure,
        explanationBn: exercise.explanationBn,
        whyCorrectBn,
        whyCorrectEn,
      };
    }
  }

  const allAccepted = [bestAnswer, ...otherAcceptedAnswers];
  const expectedVariants = new Set<string>();
  for (const item of allAccepted) {
    for (const v of expandContractionVariants(item)) {
      expectedVariants.add(v);
    }
  }

  const userVariants = expandContractionVariants(cleanUser);
  const matched = userVariants.some((v) => expectedVariants.has(v));

  if (matched) {
    const endsWithPunct = /[.!?]$/.test(cleanUser);
    const startsCapital = /^[A-Z"']/.test(cleanUser);
    const minorPunctuationNoteBn =
      !endsWithPunct || !startsCapital
        ? 'সঠিক উত্তর! মনে রাখবেন: ইংরেজি বাক্য বড় হাতের অক্ষর দিয়ে শুরু ও শেষে (.) বা (?) দিয়ে শেষ করা ভালো অভ্যাস।'
        : undefined;

    return {
      status: 'correct',
      isCorrect: true,
      userAnswer: cleanUser,
      bestAnswer,
      otherAcceptedAnswers,
      correctedVersion: bestAnswer,
      incorrectPhrases: [],
      missingPhrases: [],
      issues: [],
      grammarStructure: exercise.structure,
      explanationBn: exercise.explanationBn,
      whyCorrectBn,
      whyCorrectEn,
      minorPunctuationNoteBn,
    };
  }

  const diagnosis = detectSentenceIssues(cleanUser, allAccepted);
  const userWordCount = tokenizeWords(cleanUser).length;

  // Transparent Self-Review for Free Writing or plausible alternative phrasings without clear grammatical breaks
  const hasObjectiveGrammarError = diagnosis.issues.some(
    (issue) =>
      issue.type === 'subject_verb_agreement' ||
      issue.type === 'spelling' ||
      issue.type === 'tense_verb'
  );

  const shouldOfferSelfReview =
    (mode === 'free_writing' && userWordCount >= 2 && !hasObjectiveGrammarError) ||
    ((mode === 'bangla_to_english' ||
      mode === 'situation_writing' ||
      mode === 'technical_building') &&
      userWordCount >= 4 &&
      !hasObjectiveGrammarError &&
      diagnosis.contentOverlapRatio >= 0.5 &&
      diagnosis.issues.length <= 2);

  if (shouldOfferSelfReview) {
    return {
      status: 'needs_self_review',
      isCorrect: false,
      userAnswer: cleanUser,
      bestAnswer,
      otherAcceptedAnswers,
      correctedVersion: diagnosis.correctedVersion,
      incorrectPhrases: diagnosis.incorrectPhrases,
      missingPhrases: diagnosis.missingPhrases,
      issues: diagnosis.issues,
      grammarStructure: exercise.structure,
      explanationBn: exercise.explanationBn,
      whyCorrectBn,
      whyCorrectEn,
    };
  }

  return {
    status: 'incorrect',
    isCorrect: false,
    userAnswer: cleanUser,
    bestAnswer,
    otherAcceptedAnswers,
    correctedVersion: diagnosis.correctedVersion,
    incorrectPhrases: diagnosis.incorrectPhrases,
    missingPhrases: diagnosis.missingPhrases,
    issues: diagnosis.issues,
    grammarStructure: exercise.structure,
    explanationBn: exercise.explanationBn,
    whyCorrectBn,
    whyCorrectEn,
  };
}

export interface WordArrangementTile {
  id: string;
  text: string;
}

export function buildWordArrangementTiles(english: string, seedId: string): WordArrangementTile[] {
  const tokens = normalizeSentenceText(english)
    .split(/\s+/)
    .map((token) => token.replace(/[.!?]+$/g, ''))
    .filter((token) => token.length > 0);

  const tiles: WordArrangementTile[] = tokens.map((text, index) => ({
    id: `${seedId}_t${index}`,
    text,
  }));

  if (tiles.length <= 1) {
    return tiles;
  }

  // Deterministic scramble seeded from seedId so re-renders stay stable
  let hash = 2166136261;
  for (let i = 0; i < seedId.length; i += 1) {
    hash ^= seedId.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  const shuffled = [...tiles];
  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    hash ^= hash << 13;
    hash ^= hash >>> 17;
    hash ^= hash << 5;
    const j = Math.abs(hash) % (i + 1);
    const tmp = shuffled[i]!;
    shuffled[i] = shuffled[j]!;
    shuffled[j] = tmp;
  }

  // Ensure shuffled order differs from original when length >= 2
  const isIdentical = shuffled.every((tile, idx) => tile.text === tiles[idx]?.text);
  if (isIdentical && shuffled.length >= 2) {
    const first = shuffled[0]!;
    shuffled[0] = shuffled[shuffled.length - 1]!;
    shuffled[shuffled.length - 1] = first;
  }

  return shuffled;
}

export interface SentenceHintOutput {
  level: 1 | 2 | 3;
  titleEn: string;
  titleBn: string;
  bodyEn: string;
  bodyBn: string;
}

export function getSentenceHint(exercise: SentenceExercise, level: 1 | 2 | 3): SentenceHintOutput {
  if (level === 1) {
    return {
      level: 1,
      titleEn: 'Hint 1 · Bangla Clue',
      titleBn: 'সংকেত ১ · বাংলা সূত্র',
      bodyEn: exercise.contextEn || `Focus on the core action and tense (${exercise.grammarTopic}).`,
      bodyBn: exercise.hintBn,
    };
  }
  if (level === 2) {
    return {
      level: 2,
      titleEn: 'Hint 2 · Grammar Structure',
      titleBn: 'সংকেত ২ · বাক্যের গঠন (Structure)',
      bodyEn: `${exercise.grammarTopic}: ${exercise.structure}`,
      bodyBn: `প্রয়োজনীয় ব্যাকরণ (${exercise.grammarTopic}): ${exercise.structure}`,
    };
  }

  const starterWords = tokenizeDisplayWords(exercise.english).slice(0, 2).join(' ');
  const vocabPairs = exercise.vocabulary
    .map((v) => `${v.word} (${v.banglaMeaning})`)
    .join(' · ');

  return {
    level: 3,
    titleEn: 'Hint 3 · Key Words & Starter',
    titleBn: 'সংকেত ৩ · গুরুত্বপূর্ণ শব্দ ও শুরু',
    bodyEn: `Starter: "${starterWords}..." · Key words: ${vocabPairs}`,
    bodyBn: `শুরু করতে পারেন: "${starterWords}..." · মূল শব্দ: ${vocabPairs}`,
  };
}

export interface ParagraphEvaluationResult {
  matchedSentences: number;
  totalSentences: number;
  scorePercent: number;
  sentenceComparisons: Array<{
    bangla: string;
    expectedEnglish: string;
    structure: string;
    noteBn: string;
    matched: boolean;
  }>;
}

export function evaluateParagraphAttempt(
  paragraph: ParagraphBuildingExercise,
  rawUserParagraph: string
): ParagraphEvaluationResult {
  const normalizedUser = normalizeSentenceText(rawUserParagraph);
  const fullVariants = new Set<string>();
  for (const candidate of [paragraph.englishParagraph, ...(paragraph.acceptedParagraphs ?? [])]) {
    for (const v of expandContractionVariants(candidate)) {
      fullVariants.add(v);
    }
  }
  const exactFullMatch = expandContractionVariants(normalizedUser).some((v) => fullVariants.has(v));

  const userChunks = normalizedUser
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  const sentenceComparisons = paragraph.sentences.map((sent, idx) => {
    const candidates = [sent.en, ...(sent.acceptedEn ?? [])];
    const expVariants = new Set<string>();
    for (const c of candidates) {
      for (const v of expandContractionVariants(c)) {
        expVariants.add(v);
      }
    }

    const userPart = userChunks[idx] ?? '';
    const partMatch =
      exactFullMatch ||
      (userPart.length > 0 && expandContractionVariants(userPart).some((v) => expVariants.has(v))) ||
      userChunks.some((chunk) => expandContractionVariants(chunk).some((v) => expVariants.has(v)));

    return {
      bangla: sent.bn,
      expectedEnglish: sent.en,
      structure: sent.structure,
      noteBn: sent.noteBn,
      matched: partMatch,
    };
  });

  const matchedSentences = sentenceComparisons.filter((c) => c.matched).length;
  const totalSentences = paragraph.sentences.length;
  const scorePercent =
    totalSentences > 0 ? Math.round((matchedSentences / totalSentences) * 100) : 0;

  return {
    matchedSentences,
    totalSentences,
    scorePercent,
    sentenceComparisons,
  };
}

export function evaluateConversationTurn(
  turn: ConversationTurn,
  rawUserAnswer: string
): { isExactMatch: boolean; userAnswer: string; bestAnswer: string; otherAccepted: string[] } {
  const cleanUser = normalizeSentenceText(rawUserAnswer);
  const bestAnswer = normalizeSentenceText(turn.english);
  const otherAccepted = (turn.acceptedEnglish ?? []).map(normalizeSentenceText);
  const expectedVariants = new Set<string>();
  for (const candidate of [bestAnswer, ...otherAccepted]) {
    for (const v of expandContractionVariants(candidate)) {
      expectedVariants.add(v);
    }
  }
  const isExactMatch =
    cleanUser.length > 0 && expandContractionVariants(cleanUser).some((v) => expectedVariants.has(v));
  return {
    isExactMatch,
    userAnswer: cleanUser,
    bestAnswer,
    otherAccepted,
  };
}
