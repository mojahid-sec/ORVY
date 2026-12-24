import type { VocabularyDatasetImportItem } from '@/src/types/index.ts';

export const TECHNICAL_WORDS_PART_9: readonly VocabularyDatasetImportItem[] = [
  // --- AI, Mobile & Academic IT ---
  {
    headword: 'Large Language Model',
    pronunciation: '/lɑːrdʒ ˈlæŋɡwɪdʒ ˈmɒdl/',
    difficulty: 'advanced',
    categorySlugs: ['ai_modern_tech'],
    tags: ['ai', 'llm', 'nlp', 'generative_ai'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'A type of artificial intelligence model designed for understanding, generating, and translating human language using massive neural networks.',
        simpleDefinition: 'বিশাল নিউরাল নেটওয়ার্ক এবং বিপুল পরিমাণ ডেটা ব্যবহার করে মানুষের ভাষা বুঝতে ও তৈরি করতে সক্ষম কৃত্রিম বুদ্ধিমত্তা মডেল।',
        banglaMeanings: ['লার্জ ল্যাঙ্গুয়েজ মডেল', 'বৃহৎ ভাষা মডেল (এলএলএম)'],
        contextNote: 'Powers modern AI assistants and chat systems.',
        synonyms: ['LLM', 'generative language model'],
        antonyms: [],
        examples: [
          {
            sentence: 'Large language models are trained on vast corpora of text from books, articles, and code repositories.',
            banglaTranslation: 'লার্জ ল্যাঙ্গুয়েজ মডেলগুলোকে বই, প্রবন্ধ এবং কোড রিপোজিটরির বিশাল টেক্সট করপাসের উপর প্রশিক্ষণ দেওয়া হয়।',
          },
        ],
      },
    ],
  },
  {
    headword: 'Activity',
    pronunciation: '/ækˈtɪvəti/',
    difficulty: 'intermediate',
    categorySlugs: ['mobile_development'],
    tags: ['android', 'kotlin', 'mobile'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'In Android development, a component that provides a single screen with a user interface in which users can interact.',
        simpleDefinition: 'অ্যান্ড্রয়েড অ্যাপ ডেভেলপমেন্টে একক স্ক্রিন বা ইন্টারফেস যা ব্যবহারকারীর সাথে মিথস্ক্রিয়া করে।',
        banglaMeanings: ['অ্যান্ড্রয়েড অ্যাক্টিভিটি', 'স্ক্রিন কম্পোনেন্ট'],
        contextNote: 'Core building block of Android applications.',
        synonyms: ['screen controller', 'app view interface'],
        antonyms: [],
        examples: [
          {
            sentence: 'The LoginActivity manages user authentication inputs and navigates to the dashboard upon success.',
            banglaTranslation: 'LoginActivity ইউজারের প্রমাণীকরণ ইনপুট পরিচালনা করে এবং সফল হলে ড্যাশবোর্ডে নিয়ে যায়।',
          },
        ],
      },
    ],
  },
  {
    headword: 'Gradle',
    pronunciation: '/ˈɡrædl/',
    difficulty: 'advanced',
    categorySlugs: ['mobile_development', 'software_engineering'],
    tags: ['gradle', 'build', 'android_studio'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'An open-source build automation system used primarily for Java, Android, and multi-language software projects.',
        simpleDefinition: 'অ্যান্ড্রয়েড স্টুডিও এবং জাভা প্রকল্পে কোড কম্পাইল, প্যাকেজ ও লাইব্রেরি পরিচালনার বিল্ড অটোমেশন টুল।',
        banglaMeanings: ['গ্রেডল', 'বিল্ড অটোমেশন সিস্টেম'],
        contextNote: 'Manages project dependencies and APK compilation.',
        synonyms: ['build tool', 'dependency manager'],
        antonyms: [],
        examples: [
          {
            sentence: 'You can add external libraries to your Android project by declaring them in the build.gradle file.',
            banglaTranslation: 'build.gradle ফাইলে ঘোষণা করে আপনি আপনার অ্যান্ড্রয়েড প্রকল্পে বাহ্যিক লাইব্রেরি যোগ করতে পারেন।',
          },
        ],
      },
    ],
  },
  {
    headword: 'Scalability',
    pronunciation: '/ˌskeɪləˈbɪləti/',
    difficulty: 'intermediate',
    categorySlugs: ['academic_professional_it', 'software_engineering'],
    tags: ['scalability', 'architecture', 'performance'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'The capability of a system, network, or process to handle a growing amount of work, or its potential to be enlarged to accommodate that growth.',
        simpleDefinition: 'সিস্টেম বা সার্ভারের কাজের চাপ বা ব্যবহারকারী বাড়লে তার সাথে খাপ খাইয়ে গতি ও ক্ষমতা বাড়ানোর সক্ষমতা।',
        banglaMeanings: ['স্কেলাবিলিটি', 'সম্প্রসারণযোগ্যতা'],
        contextNote: 'Crucial metric for modern web applications and cloud architecture.',
        synonyms: ['capacity expansion', 'system growth potential'],
        antonyms: [],
        examples: [
          {
            sentence: 'Cloud architecture provides horizontal scalability to handle sudden traffic spikes during flash sales.',
            banglaTranslation: 'ক্লাউড আর্কিটেকচার ফ্ল্যাশ সেল চলাকালীন হঠাৎ ট্রাফিক বৃদ্ধি সামলাতে হরাইজন্টাল স্কেলাবিলিটি প্রদান করে।',
          },
        ],
      },
    ],
  },
  {
    headword: 'Optimization',
    pronunciation: '/ˌɒptɪmaɪˈzeɪʃn/',
    difficulty: 'intermediate',
    categorySlugs: ['academic_professional_it', 'software_engineering'],
    tags: ['optimization', 'performance', 'efficiency'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'The action of making a system, software, or design as effective or functional as possible, often by reducing resource consumption or execution time.',
        simpleDefinition: 'সফটওয়্যার বা সিস্টেমের গতি বাড়ানো এবং মেমোরি বা প্রসেসর খরচ কমানোর প্রক্রিয়া।',
        banglaMeanings: ['অপ্টিমাইজেশন', 'কার্যদক্ষতা বৃদ্ধি ও উৎকর্ষ সাধন'],
        contextNote: 'Includes database query optimization and frontend bundle size reduction.',
        synonyms: ['performance tuning', 'efficiency improvement'],
        antonyms: ['inefficiency'],
        examples: [
          {
            sentence: 'Database query optimization reduced page load times from four seconds to two hundred milliseconds.',
            banglaTranslation: 'ডাটাবেস কোয়েরি অপ্টিমাইজেশনের ফলে পেজ লোড হওয়ার সময় চার সেকেন্ড থেকে কমে ২০০ মিলি সেকেন্ড হয়েছে।',
          },
        ],
      },
    ],
  },
];
