import type {
  CompactSentenceSeed,
  SentenceCategoryDescriptor,
  SentenceCategoryId,
  SentenceExercise,
  SentenceModeDescriptor,
  SentencePracticeMode,
  SentenceVocabItem,
} from '@/src/types/index.ts';

export const SENTENCE_DATASET_ID = 'orvy-sentence-building-core-v1';

export const SENTENCE_CATEGORIES: readonly SentenceCategoryDescriptor[] = [
  {
    id: 'daily_life',
    order: 1,
    titleEn: 'Daily Life',
    titleBn: 'দৈনন্দিন জীবন',
    descriptionEn:
      'Everyday routines, home conversations, habits, requests, schedules, and practical feelings.',
    descriptionBn:
      'প্রতিদিনের রুটিন, বাসার কথাবার্তা, অভ্যাস, অনুরোধ, সময় ও দৈনন্দিন অনুভূতি প্রকাশ।',
  },
  {
    id: 'personal_conversation',
    order: 2,
    titleEn: 'Personal Conversation',
    titleBn: 'ব্যক্তিগত কথোপকথন',
    descriptionEn:
      'Self-introductions, talking about family and friends, opinions, thanks, apologies, and preferences.',
    descriptionBn:
      'নিজের পরিচয়, পরিবার ও বন্ধুদের কথা, পছন্দ-অপছন্দ, মতামত, ধন্যবাদ ও ক্ষমা চাওয়া।',
  },
  {
    id: 'education_student',
    order: 3,
    titleEn: 'Education & Student Life',
    titleBn: 'শিক্ষা ও ছাত্রজীবন',
    descriptionEn:
      'Classroom talk, speaking with teachers, exam prep, assignments, study plans, and future goals.',
    descriptionBn:
      'ক্লাসরুম, শিক্ষকের সাথে কথা, পরীক্ষার প্রস্তুতি, অ্যাসাইনমেন্ট ও ভবিষ্যৎ লক্ষ্য নিয়ে বাক্য।',
  },
  {
    id: 'grammar_based',
    order: 4,
    titleEn: 'Grammar-Based Sentence Building',
    titleBn: 'ব্যাকরণভিত্তিক বাক্য গঠন',
    descriptionEn:
      'Dedicated drills across all tenses, negatives, questions, modals, conditionals, voice, narration, and clauses.',
    descriptionBn:
      'সবগুলো টেন্স, না-বোধক, প্রশ্নবোধক, মডাল, কন্ডিশনাল, ভয়েস ও ন্যারেশনভিত্তিক বাক্য অনুশীলন।',
  },
  {
    id: 'practical_situations',
    order: 5,
    titleEn: 'Practical Situations',
    titleBn: 'বাস্তব পরিস্থিতি',
    descriptionEn:
      'Shopping, restaurants, street directions, travel, phone calls, interviews, hospitals, and office communication.',
    descriptionBn:
      'বাজার, রেস্টুরেন্ট, পথ জিজ্ঞাসা, ভ্রমণ, ফোন কল, অফিস, ইন্টারভিউ ও হাসপাতালের যোগাযোগ।',
  },
  {
    id: 'technology_cs',
    order: 6,
    titleEn: 'Technology & Computer Science',
    titleBn: 'প্রযুক্তি ও কম্পিউটার বিজ্ঞান',
    descriptionEn:
      'Programming, Python, Web, Android, SQL, Networking, Linux, CLI, Cybersecurity, AI, and technical docs.',
    descriptionBn:
      'প্রোগ্রামিং, পাইথন, ওয়েব, অ্যান্ড্রয়েড, ডেটাবেস, নেটওয়ার্কিং, লিনাক্স, সাইবার নিরাপত্তা ও এআই।',
  },
];

export const SENTENCE_CATEGORY_MAP: Record<SentenceCategoryId, SentenceCategoryDescriptor> = {
  daily_life: SENTENCE_CATEGORIES[0]!,
  personal_conversation: SENTENCE_CATEGORIES[1]!,
  education_student: SENTENCE_CATEGORIES[2]!,
  grammar_based: SENTENCE_CATEGORIES[3]!,
  practical_situations: SENTENCE_CATEGORIES[4]!,
  technology_cs: SENTENCE_CATEGORIES[5]!,
};

export const SENTENCE_PRACTICE_MODES: readonly SentenceModeDescriptor[] = [
  {
    id: 'bangla_to_english',
    code: 'A',
    labelEn: 'Bangla to English',
    labelBn: 'বাংলা থেকে ইংরেজি অনুবাদ',
    descriptionEn: 'Read a Bangla sentence and write the complete natural English translation.',
    descriptionBn: 'বাংলা বাক্য পড়ে নিজে সম্পূর্ণ নির্ভুল ইংরেজি বাক্য লিখুন।',
  },
  {
    id: 'word_arrangement',
    code: 'B',
    labelEn: 'Word Arrangement',
    labelBn: 'শব্দ সাজিয়ে বাক্য তৈরি',
    descriptionEn: 'Arrange scrambled English words into a well-structured sentence.',
    descriptionBn: 'এলোমেলো ইংরেজি শব্দগুলো সঠিক ক্রমে সাজিয়ে বাক্য তৈরি করুন।',
  },
  {
    id: 'missing_words',
    code: 'C',
    labelEn: 'Missing Words',
    labelBn: 'শূন্যস্থানে শব্দ বসানো',
    descriptionEn: 'Complete the English sentence by typing the missing key word or phrase.',
    descriptionBn: 'অসম্পূর্ণ ইংরেজি বাক্যের শূন্যস্থানে সঠিক শব্দ বসান।',
  },
  {
    id: 'sentence_transformation',
    code: 'D',
    labelEn: 'Sentence Transformation',
    labelBn: 'বাক্য রূপান্তর',
    descriptionEn: 'Transform positive sentences into negative, question, or passive forms.',
    descriptionBn: 'হ্যাঁ-বোধক বাক্যকে না-বোধক, প্রশ্নবোধক বা ভিন্ন গঠনে রূপান্তর করুন।',
  },
  {
    id: 'situation_writing',
    code: 'E',
    labelEn: 'Situation-Based Writing',
    labelBn: 'পরিস্থিতি অনুযায়ী লেখা',
    descriptionEn: 'Read a real-life Bangla situation and write the right English response.',
    descriptionBn: 'বাস্তব পরিস্থিতি বুঝে উপযুক্ত ইংরেজি বাক্য লিখুন।',
  },
  {
    id: 'technical_building',
    code: 'F',
    labelEn: 'Technical Sentence Building',
    labelBn: 'টেকনিক্যাল ইংরেজি বাক্য তৈরি',
    descriptionEn: 'Translate computing, coding, networking, Linux, and security Bangla sentences.',
    descriptionBn: 'কম্পিউটার, কোডিং, নেটওয়ার্কিং ও সাইবার নিরাপত্তার বাংলা বাক্য ইংরেজিতে লিখুন।',
  },
  {
    id: 'free_writing',
    code: 'G',
    labelEn: 'Free Sentence Writing',
    labelBn: 'মুক্ত ইংরেজি বাক্য রচনা',
    descriptionEn: 'Express the Bangla idea freely in natural English with transparent review.',
    descriptionBn: 'বাংলা ভাবটি নিজের মতো করে স্বাভাবিক ইংরেজিতে প্রকাশ করুন।',
  },
];

const STOP_WORDS_FOR_CLOZE = new Set([
  'i',
  'a',
  'an',
  'the',
  'it',
  'he',
  'she',
  'we',
  'they',
  'you',
  'my',
  'me',
]);

function buildDefaultCloze(english: string): { template: string; answer: string } | undefined {
  const words = english.trim().split(/\s+/);
  if (words.length < 3) {
    return undefined;
  }
  let targetIndex = -1;
  for (let i = 1; i < words.length; i += 1) {
    const clean = (words[i] ?? '').replace(/[.,!?;:"'()]/g, '');
    if (clean.length >= 2 && !STOP_WORDS_FOR_CLOZE.has(clean.toLowerCase())) {
      targetIndex = i;
      break;
    }
  }
  if (targetIndex === -1) {
    targetIndex = 1;
  }
  const rawToken = words[targetIndex] ?? '';
  const match = rawToken.match(/^([A-Za-z'-]+)([.,!?;:]*)$/);
  if (!match || !match[1]) {
    return undefined;
  }
  const answer = match[1];
  const trailingPunct = match[2] ?? '';
  const maskedWords = words.map((w, idx) =>
    idx === targetIndex ? `______${trailingPunct}` : w
  );
  return {
    template: maskedWords.join(' '),
    answer,
  };
}

function buildSearchTokens(seed: CompactSentenceSeed): string[] {
  const raw = [
    seed.bn,
    seed.en,
    ...(seed.alt ?? []),
    seed.gTopic,
    seed.sub,
    ...seed.vocab.map(([w, b]) => `${w} ${b}`),
  ]
    .join(' ')
    .toLowerCase()
    .replace(/[.,!?;:"'()।?!]/g, ' ');

  const tokens = raw
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2);

  return Array.from(new Set(tokens)).slice(0, 40);
}

export function hydrateSentenceSeed(seed: CompactSentenceSeed): SentenceExercise {
  const vocabulary: SentenceVocabItem[] = seed.vocab.map(([word, banglaMeaning, pos]) => ({
    word,
    banglaMeaning,
    partOfSpeech: pos,
  }));

  const defaultCloze = !seed.missTpl ? buildDefaultCloze(seed.en) : undefined;
  const modesSet = new Set<SentencePracticeMode>(
    seed.modes ?? ['bangla_to_english', 'word_arrangement', 'free_writing']
  );

  if (seed.missTpl || defaultCloze) {
    modesSet.add('missing_words');
  }
  if (seed.trSrc && seed.trInstEn) {
    modesSet.add('sentence_transformation');
  }
  if (seed.ctxBn || seed.cat === 'personal_conversation' || seed.cat === 'practical_situations') {
    modesSet.add('situation_writing');
  }
  if (seed.cat === 'technology_cs') {
    modesSet.add('technical_building');
  }

  return {
    id: seed.id,
    categoryId: seed.cat,
    subtopic: seed.sub,
    difficulty: seed.diff,
    grammarTopic: seed.gTopic,
    grammarLessonId: seed.gLessonId,
    bangla: seed.bn,
    english: seed.en,
    acceptedEnglish: seed.alt ?? [],
    structure: seed.struct,
    explanationBn: seed.expBn,
    contextBn: seed.ctxBn,
    contextEn: seed.ctxEn,
    hintBn: seed.hintBn,
    vocabulary,
    transformationSourceEn: seed.trSrc,
    transformationInstructionBn: seed.trInstBn,
    transformationInstructionEn: seed.trInstEn,
    missingWordsTemplate: seed.missTpl ?? defaultCloze?.template,
    missingWordsAnswer: seed.missAns ?? defaultCloze?.answer,
    modes: Array.from(modesSet),
    verificationStatus: 'verified',
    sourceDatasetId: SENTENCE_DATASET_ID,
    searchTokens: buildSearchTokens(seed),
    updatedAt: 1765000000000,
  };
}
