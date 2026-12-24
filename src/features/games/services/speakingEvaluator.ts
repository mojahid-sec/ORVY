import type {
  GameEvaluationResult,
  GameInputOrigin,
  GameRoundPrompt,
  SpeakingDiagnosticNote,
} from '@/src/types/index.ts';

const CONTRACTION_MAP: ReadonlyArray<readonly [string, string]> = [
  ["i'm", 'i am'],
  ["you're", 'you are'],
  ["he's", 'he is'],
  ["she's", 'she is'],
  ["it's", 'it is'],
  ["we're", 'we are'],
  ["they're", 'they are'],
  ["don't", 'do not'],
  ["doesn't", 'does not'],
  ["didn't", 'did not'],
  ["isn't", 'is not'],
  ["aren't", 'are not'],
  ["wasn't", 'was not'],
  ["weren't", 'were not'],
  ["haven't", 'have not'],
  ["hasn't", 'has not'],
  ["won't", 'will not'],
  ["can't", 'cannot'],
  ["couldn't", 'could not'],
  ["shouldn't", 'should not'],
  ["wouldn't", 'would not'],
  ["i'll", 'i will'],
  ["we'll", 'we will'],
  ["they'll", 'they will'],
  ["i've", 'i have'],
  ["let's", 'let us'],
  ["what's", 'what is'],
  ["where's", 'where is'],
  ["that's", 'that is'],
];

const HOMOPHONE_GROUPS: readonly (readonly string[])[] = [
  ['to', 'too', 'two'],
  ['there', 'their', "they're"],
  ['for', 'four'],
  ['here', 'hear'],
  ['know', 'no'],
  ['right', 'write'],
  ['bye', 'buy', 'by'],
  ['weather', 'whether'],
  ['hour', 'our'],
  ['see', 'sea'],
  ['son', 'sun'],
  ['one', 'won'],
  ['wait', 'weight'],
  ['wear', 'where'],
  ['peace', 'piece'],
  ['week', 'weak'],
  ['meet', 'meat'],
];

export function normalizeSpokenText(raw: string): string {
  return raw
    .replace(/[\u2018\u2019\u02BC]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u00A0/g, ' ')
    .trim()
    .toLowerCase()
    .replace(/[,;:]/g, ' ')
    .replace(/[.!?]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function expandTextVariants(raw: string): string[] {
  const norm = normalizeSpokenText(raw);
  const out = new Set<string>([norm]);
  let expanded = norm;
  for (const [shortForm, fullForm] of CONTRACTION_MAP) {
    const escaped = shortForm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    expanded = expanded.replace(new RegExp(`\\b${escaped}\\b`, 'g'), fullForm);
  }
  out.add(expanded.replace(/\s+/g, ' ').trim());
  return Array.from(out);
}

function tokenizeWords(raw: string): string[] {
  return normalizeSpokenText(raw)
    .replace(/[^a-z0-9'\s-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

function escapeRegExp(val: string): string {
  return val.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function textContainsTargetWord(text: string, target: string): boolean {
  const cleanText = normalizeSpokenText(text);
  const cleanTarget = normalizeSpokenText(target);
  if (!cleanText || !cleanTarget) return false;

  if (cleanTarget.includes(' ')) {
    return cleanText.includes(cleanTarget);
  }

  const baseRegex = new RegExp(`\\b${escapeRegExp(cleanTarget)}(?:s|es|ed|ing|d|ly|er|est)?\\b`, 'i');
  if (baseRegex.test(cleanText)) return true;

  if (cleanTarget.endsWith('y') && cleanTarget.length > 3) {
    const stem = cleanTarget.slice(0, -1);
    if (new RegExp(`\\b${escapeRegExp(stem)}(?:ies|ied)\\b`, 'i').test(cleanText)) {
      return true;
    }
  }
  if (cleanTarget.endsWith('e') && cleanTarget.length > 3) {
    const stem = cleanTarget.slice(0, -1);
    if (new RegExp(`\\b${escapeRegExp(stem)}(?:ing|ed)\\b`, 'i').test(cleanText)) {
      return true;
    }
  }
  return false;
}

function areHomophones(a: string, b: string): boolean {
  if (a === b) return true;
  return HOMOPHONE_GROUPS.some((group) => group.includes(a) && group.includes(b));
}

function detectCommonLearnerGrammarIssues(rawText: string): SpeakingDiagnosticNote[] {
  const notes: SpeakingDiagnosticNote[] = [];
  const lower = normalizeSpokenText(rawText);

  if (/\bi am (?:go|come|wake|eat|sleep|work|study|live|read|play|like|want)\b/.test(lower)) {
    notes.push({
      kind: 'grammar_structure',
      messageEn: 'Remove "am" before a base verb in Present Simple (say "I wake up", not "I am wake up").',
      messageBn: 'সাধারণ অভ্যাসের বাক্যে মূল ক্রিয়ার আগে "am" বসে না ("I am wake up" নয়, "I wake up")।',
    });
  }

  if (/\b(?:go|come|reach|return|arrived?) to home\b/.test(lower)) {
    notes.push({
      kind: 'grammar_structure',
      messageEn: 'Omit "to" before "home" ("go home", "come home", "reach home").',
      messageBn: '"home"-এর আগে "to" বসে না — সরাসরি "go home", "come home" বা "reach home" বলুন।',
    });
  }

  if (/\bdiscuss about\b/.test(lower)) {
    notes.push({
      kind: 'grammar_structure',
      messageEn: 'Say "discuss + topic" without "about" (e.g., "discuss the problem").',
      messageBn: '"discuss"-এর পর "about" বসে না; সরাসরি বিষয় বলুন (যেমন discuss the plan)।',
    });
  }

  if (/\b(?:i|you|we|they)\s+(?:tired|happy|fine|good|busy|late|ready|full|hungry|sorry)\b/.test(lower)) {
    notes.push({
      kind: 'grammar_structure',
      messageEn: 'Remember linking verb "am / are" before adjectives (e.g., "I am tired", "We are ready").',
      messageBn: 'বিশেষণের (tired, busy, sorry) আগে অবশ্যই "am / is / are" ব্যবহার করুন (যেমন I am tired)।',
    });
  }

  if (/\b(?:he|she|it)\s+(?:don't|do not|go|wake|like|want|need|eat|work|have)\b/.test(lower)) {
    notes.push({
      kind: 'grammar_structure',
      messageEn: 'Check third-person singular with "he/she/it" (use "does not", "has", or add -s/-es like "works").',
      messageBn: 'He/She/It-এর সাথে Present Simple-এ verb-এর সাথে -s/-es অথবা "has / does" ব্যবহার করুন।',
    });
  }

  if (/\b(?:did not|didn't)\s+(?:went|ate|saw|came|took|gave|made|had)\b/.test(lower)) {
    notes.push({
      kind: 'grammar_structure',
      messageEn: 'After "did not / didn\'t", use the base verb (e.g., "didn\'t go", not "didn\'t went").',
      messageBn: '"did not / didn\'t"-এর পরে সবসময় verb-এর মূল রূপ (V1) বসে (যেমন didn\'t go)।',
    });
  }

  return notes;
}

function checkQuestionForm(rawText: string): SpeakingDiagnosticNote | null {
  const lower = normalizeSpokenText(rawText);
  const words = tokenizeWords(rawText);
  if (words.length < 2) {
    return {
      kind: 'question_form',
      messageEn: 'Say a complete question with a helper verb (do, does, is, are, can, could, where, what, how).',
      messageBn: 'সাহায্যকারী verb (do, does, is, are, can, where, how) দিয়ে সম্পূর্ণ প্রশ্ন বলুন।',
    };
  }

  const first = words[0] ?? '';
  const startsWithAux = /^(do|does|did|is|are|am|was|were|can|could|will|would|should|may|have|has)$/.test(
    first
  );
  const startsWithWh = /^(what|where|when|why|who|which|whose|whom|how)$/.test(first);

  if (startsWithWh) {
    const second = words[1] ?? '';
    if (/^(you|he|she|they|we|it)$/.test(second) && !/\b(are|is|were|was|do|does|did|can|could|will)\b/.test(lower)) {
      return {
        kind: 'question_form',
        messageEn: 'In English questions, place "do/does/did/are/is" right after the question word (e.g., "Where do you live?").',
        messageBn: 'ইংরেজি প্রশ্নে Wh-শব্দের ঠিক পরেই "do/does/is/are" বসাতে হয় ("Where you live?" নয়, "Where do you live?")।',
      };
    }
    return null;
  }

  if (startsWithAux || rawText.trim().endsWith('?')) {
    return null;
  }

  return {
    kind: 'question_form',
    messageEn: 'Start your question with a question word (What/Where/How...) or helper verb (Do/Does/Can/Could/Is/Are...).',
    messageBn: 'প্রশ্নটি What/Where/How অথবা Do/Does/Can/Could/Is/Are দিয়ে শুরু করুন।',
  };
}

export function evaluateGameResponse(
  prompt: GameRoundPrompt,
  rawUserText: string,
  inputOrigin: GameInputOrigin
): GameEvaluationResult {
  const trimmed = rawUserText.trim();
  const honestSpeechNoticeEn =
    inputOrigin === 'microphone'
      ? 'Browser speech-to-text checks recognized words and sentence structure — it cannot directly score accent or exact pronunciation.'
      : undefined;
  const honestSpeechNoticeBn =
    inputOrigin === 'microphone'
      ? 'মাইক্রোফোন ভয়েস-টু-টেক্সট আপনার বলা শব্দ ও বাক্যের গঠন যাচাই করে; এটি সরাসরি উচ্চারণের সূক্ষ্ম মান পরিমাপ করতে পারে না।'
      : undefined;

  const baseResult = {
    inputOrigin,
    transcriptText: trimmed,
    grammarRuleEn: prompt.grammarRuleEn,
    grammarRuleBn: prompt.grammarRuleBn,
    sampleAnswerEn: prompt.sampleAnswerEn,
    sampleBangla: prompt.sampleBangla,
    otherSamples: prompt.acceptedAnswers,
    honestSpeechNoticeEn,
    honestSpeechNoticeBn,
  };

  if (!trimmed) {
    return {
      ...baseResult,
      status: 'try_again',
      isPassed: false,
      detectedConceptHits: [],
      missingConcepts: [...(prompt.targetWords ?? prompt.keyConcepts ?? [])],
      diagnostics: [
        {
          kind: 'missing_concept',
          messageEn: 'Speak into your microphone or type an English response first.',
          messageBn: 'প্রথমে মাইক্রোফোনে ইংরেজিতে বলুন অথবা নিচের ঘরে উত্তর লিখুন।',
        },
      ],
      headlineEn: 'No response captured yet',
      headlineBn: 'এখনো কোনো উত্তর পাওয়া যায়নি',
      guidanceEn: 'Listen to the sample first, then try speaking one clear English sentence.',
      guidanceBn: 'প্রথমে নমুনাটি শুনে তারপর অন্তত একটি স্পষ্ট ইংরেজি বাক্য বলার চেষ্টা করুন।',
    };
  }

  const userVariants = expandTextVariants(trimmed);
  const candidateAnswers = [prompt.sampleAnswerEn, ...prompt.acceptedAnswers];
  const candidateVariants = candidateAnswers.flatMap(expandTextVariants);
  const exactMatch = userVariants.some((u) => candidateVariants.includes(u));

  const userWords = tokenizeWords(trimmed);
  const grammarNotes = detectCommonLearnerGrammarIssues(trimmed);

  // Special deterministic mode checks: missing_word, guess_the_meaning, sentence_puzzle
  if (
    prompt.gameId === 'missing_word' ||
    prompt.gameId === 'guess_the_meaning' ||
    prompt.gameId === 'sentence_puzzle'
  ) {
    if (exactMatch) {
      return {
        ...baseResult,
        status: 'strong',
        isPassed: true,
        detectedConceptHits: [prompt.sampleAnswerEn],
        missingConcepts: [],
        diagnostics: [],
        headlineEn: 'Accurate & clear!',
        headlineBn: 'একদম সঠিক হয়েছে!',
        guidanceEn: 'Well done — review the grammar note below and hear the natural sentence aloud.',
        guidanceBn: 'চমৎকার হয়েছে! নিচের নিয়মটি দেখে এবং অডিও শুনে পরের ধাপে যান।',
      };
    }

    // Check homophone slip on microphone input for missing_word / speak
    const expectedWords = tokenizeWords(prompt.sampleAnswerEn);
    if (
      inputOrigin === 'microphone' &&
      userWords.length === expectedWords.length &&
      userWords.every((w, idx) => areHomophones(w, expectedWords[idx] ?? ''))
    ) {
      return {
        ...baseResult,
        status: 'good_with_tips',
        isPassed: true,
        detectedConceptHits: [prompt.sampleAnswerEn],
        missingConcepts: [],
        diagnostics: [
          {
            kind: 'possible_transcription',
            messageEn: `Speech recognition heard "${trimmed}", which sounds identical to "${prompt.sampleAnswerEn}". If you meant "${prompt.sampleAnswerEn}", great job!`,
            messageBn: `ভয়েস-টু-টেক্সট "${trimmed}" শুনেছে, যার উচ্চারণ "${prompt.sampleAnswerEn}"-এর মতোই। আপনি সঠিক শব্দটিই বললে সেটি একদম ঠিক আছে।`,
          },
        ],
        headlineEn: 'Recognized — possible homophone spelling difference',
        headlineBn: 'সঠিক মনে হচ্ছে — সমোচ্চারিত শব্দের বানান পার্থক্য হতে পারে',
        guidanceEn: `Expected written form is "${prompt.sampleAnswerEn}".`,
        guidanceBn: `লিখিত সঠিক রূপটি হলো "${prompt.sampleAnswerEn}"।`,
      };
    }

    return {
      ...baseResult,
      status: 'try_again',
      isPassed: false,
      detectedConceptHits: [],
      missingConcepts: [prompt.sampleAnswerEn],
      diagnostics: grammarNotes,
      headlineEn: 'Not quite right — check the explanation below',
      headlineBn: 'সঠিক হয়নি — নিচের ব্যাখ্যা ও নমুনা দেখুন',
      guidanceEn: `Compare your response with "${prompt.sampleAnswerEn}" and try once more.`,
      guidanceBn: `"${prompt.sampleAnswerEn}"-এর সাথে মিলিয়ে নিয়ে আবার চেষ্টা করুন।`,
    };
  }

  // Exact match on speaking modes passes cleanly
  if (exactMatch && grammarNotes.length === 0) {
    return {
      ...baseResult,
      status: 'strong',
      isPassed: true,
      detectedConceptHits: [...(prompt.targetWords ?? prompt.keyConcepts ?? [])],
      missingConcepts: [],
      diagnostics: [],
      headlineEn: 'Natural and accurate English!',
      headlineBn: 'স্বাভাবিক ও নির্ভুল ইংরেজি!',
      guidanceEn: 'Clear phrasing and solid sentence structure.',
      guidanceBn: 'বাক্যের গঠন ও শব্দচয়ন খুবই সুন্দর হয়েছে।',
    };
  }

  // Speak & Repeat: compare word overlap + homophone forgiveness on microphone
  if (prompt.gameId === 'speak_and_repeat') {
    const targetTokens = tokenizeWords(prompt.sampleAnswerEn);
    let hits = 0;
    let homophoneNearHits = 0;
    const missing: string[] = [];

    for (const token of targetTokens) {
      if (userWords.includes(token)) {
        hits += 1;
      } else if (userWords.some((uw) => areHomophones(uw, token))) {
        hits += 1;
        homophoneNearHits += 1;
      } else {
        missing.push(token);
      }
    }

    const ratio = targetTokens.length > 0 ? hits / targetTokens.length : 0;
    const diagnostics = [...grammarNotes];
    if (homophoneNearHits > 0 && inputOrigin === 'microphone') {
      diagnostics.push({
        kind: 'possible_transcription',
        messageEn: 'One or two words sounded like homophones to speech recognition (for example "to/too", "here/hear"). If you spoke clearly, do not worry!',
        messageBn: 'ভয়েস-টু-টেক্সটে সমোচ্চারিত এক-দুটি শব্দ ভিন্নভাবে আসতে পারে; আপনি স্পষ্টভাবে বললে চিন্তার কিছু নেই।',
      });
    }

    if (ratio >= 0.8) {
      return {
        ...baseResult,
        status: diagnostics.length > 0 ? 'good_with_tips' : 'strong',
        isPassed: true,
        detectedConceptHits: targetTokens.filter((t) => !missing.includes(t)),
        missingConcepts: missing,
        diagnostics,
        headlineEn: 'Great repetition!',
        headlineBn: 'দারুণ বলেছেন!',
        guidanceEn:
          missing.length > 0
            ? `Almost word-for-word! Watch out for: ${missing.join(', ')}.`
            : 'Clear rhythm and full sentence recall.',
        guidanceBn:
          missing.length > 0
            ? `প্রায় সম্পূর্ণ মিলেছে! শুধু এই শব্দগুলো আরেকবার লক্ষ্য করুন: ${missing.join(', ')}।`
            : 'সম্পূর্ণ বাক্যটি পরিষ্কারভাবে বলেছেন।',
      };
    }

    return {
      ...baseResult,
      status: 'try_again',
      isPassed: false,
      detectedConceptHits: targetTokens.filter((t) => !missing.includes(t)),
      missingConcepts: missing,
      diagnostics,
      headlineEn: 'Listen once more and repeat slowly',
      headlineBn: 'আরেকবার শুনে ধীরে স্পষ্ট করে বলুন',
      guidanceEn:
        missing.length > 0
          ? `Missed or unrecognized parts: ${missing.slice(0, 5).join(', ')}. Listen again and speak steadily.`
          : 'Try speaking the whole sentence at a steady pace.',
      guidanceBn:
        missing.length > 0
          ? `এই অংশগুলো বাদ পড়েছে বা স্পষ্ট শোনা যায়নি: ${missing.slice(0, 5).join(', ')}। আবার শুনে বলুন।`
          : 'শান্ত ও স্পষ্ট গতিতে পুরো বাক্যটি বলার চেষ্টা করুন।',
    };
  }

  // Explain This Word: check taboo violation
  if (prompt.gameId === 'explain_this_word' && prompt.forbiddenWords?.length) {
    const violated = prompt.forbiddenWords.filter((fw) =>
      textContainsTargetWord(trimmed, fw)
    );
    if (violated.length > 0) {
      return {
        ...baseResult,
        status: 'try_again',
        isPassed: false,
        detectedConceptHits: [],
        missingConcepts: [],
        diagnostics: [
          {
            kind: 'taboo_violation',
            messageEn: `You named the forbidden word "${violated.join(', ')}" directly! Try describing its purpose or meaning without saying it.`,
            messageBn: `আপনি সরাসরি নিষিদ্ধ শব্দ "${violated.join(', ')}" বলে ফেলেছেন! শব্দটি না বলে এটি কী কাজে লাগে তা সহজ ইংরেজিতে বুঝিয়ে বলুন।`,
          },
          ...grammarNotes,
        ],
        headlineEn: 'Oops — forbidden word spoken!',
        headlineBn: 'মূল শব্দটি সরাসরি বলে ফেলেছেন!',
        guidanceEn: 'Use clues like "It is something you use when..." without naming the target word.',
        guidanceBn: 'শব্দটি উচ্চারণ না করে "It is something you use when..." এভাবে বুঝিয়ে বলুন।',
      };
    }
  }

  // Sentence Expansion: must expand beyond the base sentence
  if (prompt.gameId === 'sentence_expansion' && prompt.baseSentenceEn) {
    const baseTokens = tokenizeWords(prompt.baseSentenceEn);
    const sameAsBase = normalizeSpokenText(trimmed) === normalizeSpokenText(prompt.baseSentenceEn);
    if (sameAsBase || userWords.length <= baseTokens.length + 1) {
      return {
        ...baseResult,
        status: 'try_again',
        isPassed: false,
        detectedConceptHits: [],
        missingConcepts: ['time / place / reason detail'],
        diagnostics: [
          {
            kind: 'needs_expansion',
            messageEn: 'You kept the sentence too short. Add at least 2–3 extra words showing when, where, how, or why.',
            messageBn: 'বাক্যটি এখনও ছোটই আছে। কখন, কোথায়, কীভাবে বা কেন—এমন কমপক্ষে ২–৩টি তথ্য যোগ করে বড় করুন।',
          },
          ...grammarNotes,
        ],
        headlineEn: 'Expand the sentence with more detail',
        headlineBn: 'আরও কিছু তথ্য যোগ করে বাক্যটি বড় করুন',
        guidanceEn: `Keep the core idea of "${prompt.baseSentenceEn}" and add detail like "${prompt.usefulPhrases?.[0] ?? 'every morning / with my family'}".`,
        guidanceBn: `"${prompt.baseSentenceEn}"-এর সাথে সময়, স্থান বা কারণ যোগ করে বলুন।`,
      };
    }
  }

  // Question Maker: check question structure
  if (prompt.gameId === 'question_maker') {
    const qNote = checkQuestionForm(trimmed);
    if (qNote) {
      return {
        ...baseResult,
        status: 'try_again',
        isPassed: false,
        detectedConceptHits: [],
        missingConcepts: ['question auxiliary / Wh-structure'],
        diagnostics: [qNote, ...grammarNotes],
        headlineEn: 'Check your English question order',
        headlineBn: 'ইংরেজি প্রশ্নের গঠন আরেকবার দেখুন',
        guidanceEn: `Try starting with "${prompt.usefulPhrases?.[0] ?? prompt.sampleAnswerEn.split(' ').slice(0, 3).join(' ')}..."`,
        guidanceBn: `প্রশ্নটি "${prompt.usefulPhrases?.[0] ?? prompt.sampleAnswerEn.split(' ').slice(0, 3).join(' ')}..." দিয়ে সাজিয়ে বলুন।`,
      };
    }
  }

  // Target words check (Story Builder & Word Challenge & Describe Anything)
  const requiredWords = prompt.targetWords ?? [];
  const matchedRequired = requiredWords.filter((tw) =>
    textContainsTargetWord(trimmed, tw)
  );
  const missingRequired = requiredWords.filter(
    (tw) => !textContainsTargetWord(trimmed, tw)
  );

  if (requiredWords.length > 0 && missingRequired.length > 0) {
    return {
      ...baseResult,
      status: 'try_again',
      isPassed: false,
      detectedConceptHits: matchedRequired,
      missingConcepts: missingRequired,
      diagnostics: [
        {
          kind: 'missing_concept',
          messageEn: `Missing target word(s): ${missingRequired.join(', ')}. Include all given words in a natural sentence.`,
          messageBn: `এই শব্দগুলো এখনও ব্যবহার করা হয়নি: ${missingRequired.join(', ')}। দেওয়া সব শব্দ বাক্যে ব্যবহার করুন।`,
        },
        ...grammarNotes,
      ],
      headlineEn: `Include the remaining word(s): ${missingRequired.join(', ')}`,
      headlineBn: `বাকি শব্দগুলো যুক্ত করুন: ${missingRequired.join(', ')}`,
      guidanceEn: 'Weave every target word into a natural sentence with at least 4 words.',
      guidanceBn: 'দেওয়া প্রতিটি শব্দ যুক্ত করে অন্তত ৪–৫ শব্দের একটি পূর্ণ বাক্য বলুন।',
    };
  }

  // Length sanity check for open speaking
  const minWordsNeeded = prompt.gameId === 'fast_answer' ? 2 : 3;
  if (userWords.length < minWordsNeeded) {
    return {
      ...baseResult,
      status: 'try_again',
      isPassed: false,
      detectedConceptHits: [],
      missingConcepts: [],
      diagnostics: grammarNotes,
      headlineEn: 'Try speaking a complete sentence',
      headlineBn: 'অন্তত একটি পূর্ণাঙ্গ বাক্যে বলার চেষ্টা করুন',
      guidanceEn: 'Avoid one-word replies when practicing speaking — complete sentences build real fluency.',
      guidanceBn: 'শুধু এক শব্দে উত্তর না দিয়ে ছোট হলেও একটি পূর্ণ বাক্যে বললে কথা বলার জড়তা দ্রুত কাটবে।',
    };
  }

  // Key concept coverage check for open speaking
  const conceptPool = prompt.keyConcepts ?? [];
  const conceptHits = conceptPool.filter((c) => textContainsTargetWord(trimmed, c));

  // If grammar mistakes were spotted, teach kindly while acknowledging effort
  if (grammarNotes.length > 0) {
    return {
      ...baseResult,
      status: 'good_with_tips',
      isPassed: true,
      detectedConceptHits: matchedRequired.length > 0 ? matchedRequired : conceptHits,
      missingConcepts: [],
      diagnostics: grammarNotes,
      headlineEn: 'Understandable! Here is one quick grammar polish',
      headlineBn: 'ভাব প্রকাশ হয়েছে! শুধু একটি ছোট ব্যাকরণ টিপস দেখে নিন',
      guidanceEn: 'You communicated clearly. Fixing the small rule below will make it sound even more natural.',
      guidanceBn: 'আপনার কথা বোঝা গেছে। নিচের ছোট সংশোধনটি খেয়াল করলে আরও সাবলীল শোনাবে।',
    };
  }

  // If key concepts were hit cleanly or target words all used with good length
  if (
    (requiredWords.length > 0 && missingRequired.length === 0) ||
    (conceptPool.length > 0 && conceptHits.length >= Math.min(2, conceptPool.length))
  ) {
    return {
      ...baseResult,
      status: 'strong',
      isPassed: true,
      detectedConceptHits: matchedRequired.length > 0 ? matchedRequired : conceptHits,
      missingConcepts: [],
      diagnostics: [],
      headlineEn: 'Clear, natural spoken English!',
      headlineBn: 'পরিষ্কার ও স্বাভাবিক ইংরেজি বলেছেন!',
      guidanceEn: 'Great relevance and sentence flow. Listen to the sample answer to compare phrasing.',
      guidanceBn: 'প্রাসঙ্গিক এবং সুন্দর বাক্য বলেছেন। নমুনা উত্তরের অডিও শুনে আরও ছন্দ ঝালাই করে নিন।',
    };
  }

  // Open creative English response with no grammar error detected -> transparent self-review
  return {
    ...baseResult,
    status: 'needs_self_review',
    isPassed: false,
    detectedConceptHits: conceptHits,
    missingConcepts: [],
    diagnostics: [],
    headlineEn: 'Compare your spoken sentence with the model answer',
    headlineBn: 'আদর্শ উত্তরের সাথে আপনার বলা বাক্যটি মিলিয়ে নিন',
    guidanceEn:
      'Creative spoken responses can be expressed in many ways. Check the sample answer and grammar tip below, then confirm whether your response answered the prompt naturally.',
    guidanceBn:
      'একই কথা অনেকভাবে স্বাভাবিকভাবে বলা যায়। নিচের নমুনা ও ব্যাকরণ নিয়ম দেখে নিশ্চিত করুন আপনার উত্তরটি প্রাসঙ্গিক ও স্পষ্ট ছিল কি না।',
  };
}
