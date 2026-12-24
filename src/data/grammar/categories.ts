import type { GrammarCategoryId, GrammarCategoryInfo, GrammarPracticeMode } from '@/src/types/index.ts';

export const GRAMMAR_CATEGORIES: readonly GrammarCategoryInfo[] = [
  {
    id: 'basic_grammar',
    order: 1,
    titleEn: 'Basic Grammar',
    titleBn: 'মৌলিক ব্যাকরণ',
    descriptionEn:
      'Master the building blocks of English: parts of speech, nouns, pronouns, verbs, articles, and countable forms.',
    descriptionBn:
      'ইংরেজির মূল ভিত্তি শিখুন: পদ প্রকরণ, বিশেষ্য, সর্বনাম, ক্রিয়া, আর্টিকেল এবং বচন।',
    expectedLessonCount: 13,
  },
  {
    id: 'tenses',
    order: 2,
    titleEn: 'Tenses',
    titleBn: 'কাল (Tenses)',
    descriptionEn:
      'Understand all 12 English tenses clearly with time markers, sentence formulas, and everyday examples.',
    descriptionBn:
      'সময় নির্দেশক, বাক্য গঠনের সূত্র এবং দৈনন্দিন উদাহরণসহ ইংরেজির ১২টি টেন্স স্পষ্টভাবে আয়ত্ত করুন।',
    expectedLessonCount: 12,
  },
  {
    id: 'sentence_structure',
    order: 3,
    titleEn: 'Sentence Structure',
    titleBn: 'বাক্য গঠন',
    descriptionEn:
      'Build accurate positive, negative, question, imperative, and agreement-correct sentences with confidence.',
    descriptionBn:
      'হ্যাঁ-বোধক, না-বোধক, প্রশ্নবোধক, অনুজ্ঞা ও কর্তা-ক্রিয়ার সংগতিসহ নির্ভুল বাক্য তৈরি করুন।',
    expectedLessonCount: 10,
  },
  {
    id: 'advanced_grammar',
    order: 4,
    titleEn: 'Advanced Grammar',
    titleBn: 'উচ্চতর ব্যাকরণ',
    descriptionEn:
      'Develop accuracy in voice, narration, conditionals, clauses, verbals, determiners, and common error fixes.',
    descriptionBn:
      'ভয়েস, ন্যারেশন, কন্ডিশনাল, ক্লজ, জেরান্ড-ইনফিনিটিভ ও জটিল ব্যাকরণগত ভুল সংশোধন শিখুন।',
    expectedLessonCount: 16,
  },
  {
    id: 'practical_english',
    order: 5,
    titleEn: 'Practical English',
    titleBn: 'বাস্তব জীবনে ইংরেজি',
    descriptionEn:
      'Apply grammar naturally in conversations, polite requests, opinions, academic writing, and workplace emails.',
    descriptionBn:
      'দৈনন্দিন আলাপ, ভদ্র অনুরোধ, মতামত প্রকাশ, একাডেমিক লেখা ও পেশাদার যোগাযোগে ব্যাকরণ প্রয়োগ করুন।',
    expectedLessonCount: 10,
  },
];

export const GRAMMAR_CATEGORY_MAP: Record<GrammarCategoryId, GrammarCategoryInfo> = {
  basic_grammar: GRAMMAR_CATEGORIES[0]!,
  tenses: GRAMMAR_CATEGORIES[1]!,
  sentence_structure: GRAMMAR_CATEGORIES[2]!,
  advanced_grammar: GRAMMAR_CATEGORIES[3]!,
  practical_english: GRAMMAR_CATEGORIES[4]!,
};

export interface GrammarModeDescriptor {
  id: GrammarPracticeMode;
  code: string;
  labelEn: string;
  labelBn: string;
  descriptionEn: string;
  descriptionBn: string;
}

export const GRAMMAR_PRACTICE_MODES: readonly GrammarModeDescriptor[] = [
  {
    id: 'multiple_choice',
    code: 'A',
    labelEn: 'Multiple Choice',
    labelBn: 'বহুনির্বাচনি প্রশ্ন',
    descriptionEn: 'Select the grammatically accurate option from four choices.',
    descriptionBn: 'চারটি বিকল্পের মধ্য থেকে সঠিক ব্যাকরণগত উত্তরটি বেছে নিন।',
  },
  {
    id: 'fill_in_blank',
    code: 'B',
    labelEn: 'Fill in the Blanks',
    labelBn: 'শূন্যস্থান পূরণ',
    descriptionEn: 'Complete the sentence with the right verb form, article, or connector.',
    descriptionBn: 'সঠিক ক্রিয়া, আর্টিকেল বা অব্যয় বসিয়ে বাক্যটি সম্পূর্ণ করুন।',
  },
  {
    id: 'sentence_correction',
    code: 'C',
    labelEn: 'Sentence Correction',
    labelBn: 'বাক্য শুদ্ধিকরণ',
    descriptionEn: 'Spot the grammatical error and type or choose the clean fix.',
    descriptionBn: 'ভুল অংশটি শনাক্ত করুন এবং সঠিক বাক্যটি নির্ণয় করুন।',
  },
  {
    id: 'bn_to_en_translation',
    code: 'D',
    labelEn: 'Bangla to English Translation',
    labelBn: 'বাংলা থেকে ইংরেজি অনুবাদ',
    descriptionEn: 'Translate natural Bangla sentences into accurate English grammar.',
    descriptionBn: 'দৈনন্দিন বাংলা বাক্যকে সঠিক ইংরেজি ব্যাকরণে অনুবাদ করুন।',
  },
  {
    id: 'sentence_building',
    code: 'E',
    labelEn: 'Sentence Building',
    labelBn: 'শব্দ সাজিয়ে বাক্য তৈরি',
    descriptionEn: 'Arrange scrambled word tiles into a well-formed English sentence.',
    descriptionBn: 'এলোমেলো শব্দ কার্ডগুলো সঠিক ক্রমে সাজিয়ে পূর্ণাঙ্গ বাক্য তৈরি করুন।',
  },
  {
    id: 'identify_grammar',
    code: 'F',
    labelEn: 'Identify Grammar',
    labelBn: 'ব্যাকরণ উপাদান শনাক্তকরণ',
    descriptionEn: 'Identify parts of speech, tenses, clauses, or sentence roles.',
    descriptionBn: 'বাক্যের নির্দিষ্ট শব্দ কোন পদ, কাল বা ব্যাকরণগত রূপ তা চিহ্নিত করুন।',
  },
  {
    id: 'correct_mistake',
    code: 'G',
    labelEn: 'Correct the Mistake',
    labelBn: 'ভুল সংশোধন (লিখে)',
    descriptionEn: 'Rewrite an incorrect English sentence cleanly without grammar errors.',
    descriptionBn: 'ভুল ইংরেজি বাক্যটি সম্পূর্ণ সঠিকভাবে পুনরায় লিখুন।',
  },
  {
    id: 'real_life',
    code: 'H',
    labelEn: 'Real-Life Grammar',
    labelBn: 'বাস্তব পরিস্থিতিতে প্রয়োগ',
    descriptionEn: 'Respond accurately to everyday, academic, or workplace scenarios.',
    descriptionBn: 'দৈনন্দিন, একাডেমিক বা অফিসিয়াল পরিস্থিতিতে সঠিক ইংরেজি ব্যবহার করুন।',
  },
];
