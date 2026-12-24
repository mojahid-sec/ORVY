import type { VocabularyDatasetImportItem } from '@/src/types/index.ts';

export const TECHNICAL_WORDS_PART_10: readonly VocabularyDatasetImportItem[] = [
  // --- Technical Abbreviations & Full Forms ---
  {
    headword: 'TCP',
    pronunciation: '/tiː siː ˈpiː/',
    difficulty: 'intermediate',
    categorySlugs: ['networking'],
    tags: ['abbreviation', 'tcp', 'protocol'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'Transmission Control Protocol; a core protocol of the Internet Protocol suite that provides reliable, ordered, and error-checked delivery of a stream of octets.',
        simpleDefinition: 'পূর্ণরূপ: Transmission Control Protocol; ইন্টারনেট প্রটোকল পরিবারের মূল প্রটোকল যা নির্ভরযোগ্য ও ত্রুটিমুক্ত ডেটা আদান-প্রদান নিশ্চিত করে।',
        banglaMeanings: ['টিসিপি (পূর্ণরূপ ও নির্ভরযোগ্য পরিবহন প্রটোকল)'],
        contextNote: 'Connection-oriented protocol used alongside IP.',
        synonyms: ['reliable transport protocol'],
        antonyms: ['UDP'],
        examples: [
          {
            sentence: 'TCP guarantees that data packets arrive intact and in the correct order.',
            banglaTranslation: 'টিসিপি নিশ্চিত করে যে ডেটা প্যাকেটগুলো অক্ষত অবস্থায় এবং সঠিক ক্রমে গন্তব্যে পৌঁছায়।',
          },
        ],
      },
    ],
  },
  {
    headword: 'UDP',
    pronunciation: '/juː diː ˈpiː/',
    difficulty: 'intermediate',
    categorySlugs: ['networking'],
    tags: ['abbreviation', 'udp', 'protocol'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'User Datagram Protocol; a communications protocol used across the internet for especially time-sensitive transmissions such as video playback or live streaming.',
        simpleDefinition: 'পূর্ণরূপ: User Datagram Protocol; দ্রুতগতিসম্পন্ন কিন্তু সংযোগহীন যোগাযোগ প্রটোকল যা লাইভ স্ট্রিমিং ও গেমিংয়ে ব্যবহৃত হয়।',
        banglaMeanings: ['ইউডিপি (দ্রুত যোগাযোগ প্রটোকল)'],
        contextNote: 'Prioritizes speed over guaranteed packet delivery.',
        synonyms: ['datagram protocol'],
        antonyms: ['TCP'],
        examples: [
          {
            sentence: 'Live video broadcasting and online multiplayer games often rely on UDP for minimal latency.',
            banglaTranslation: 'ন্যূনতম লেটেন্সির জন্য লাইভ ভিডিও সম্প্রচার এবং অনলাইন মাল্টিপ্লেয়ার গেমগুলো প্রায়ই ইউডিপি ব্যবহার করে।',
          },
        ],
      },
    ],
  },
  {
    headword: 'HTTPS',
    pronunciation: '/eɪtʃ tiː tiː piː es/',
    difficulty: 'beginner',
    categorySlugs: ['web_development', 'cybersecurity'],
    tags: ['abbreviation', 'security', 'http'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'Hypertext Transfer Protocol Secure; an extension of the Hypertext Transfer Protocol used for secure communication over a computer network.',
        simpleDefinition: 'পূর্ণরূপ: Hypertext Transfer Protocol Secure; ইন্টারনেট ব্রাউজিং ও ডেটা আদান-প্রদান এনক্রিপ্ট করার সুরক্ষিত প্রটোকল।',
        banglaMeanings: ['এইচটিটিপিএস (নিরাপদ ওয়েব প্রটোকল)'],
        contextNote: 'Indicated by the padlock icon in web browsers.',
        synonyms: ['secure web transfer protocol'],
        antonyms: ['HTTP'],
        examples: [
          {
            sentence: 'Modern web browsers display a padlock icon to indicate that a website is using HTTPS encryption.',
            banglaTranslation: 'আধুনিক ওয়েব ব্রাউজারগুলো ওয়েবসাইটটি HTTPS এনক্রিপশন ব্যবহার করছে তা বোঝাতে তালার আইকন দেখায়।',
          },
        ],
      },
    ],
  },
  {
    headword: 'API',
    pronunciation: '/eɪ piː ˈaɪ/',
    difficulty: 'beginner',
    categorySlugs: ['software_engineering', 'web_development'],
    tags: ['abbreviation', 'api', 'interface'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'Application Programming Interface; a set of subroutine definitions, communication protocols, and tools for building software applications.',
        simpleDefinition: 'পূর্ণরূপ: Application Programming Interface; দুটি সফটওয়্যারের মধ্যে যোগাযোগ ও ডেটা বিনিময়ের মাধ্যম।',
        banglaMeanings: ['এপিআই (সফটওয়্যার সংযোগকারী ইন্টারফেস)'],
        contextNote: 'Allows different software systems to interact seamlessly.',
        synonyms: ['software integration interface'],
        antonyms: [],
        examples: [
          {
            sentence: 'Weather applications fetch live meteorological data from a third-party weather API.',
            banglaTranslation: 'আবহাওয়া অ্যাপ্লিকেশনগুলো একটি থার্ড-পার্টি আবহাওয়া এপিআই থেকে সরাসরি লাইভ তথ্য সংগ্রহ করে।',
          },
        ],
      },
    ],
  },

  // --- Technical Word Families ---
  {
    headword: 'Authentication',
    pronunciation: '/ɔːˌθentɪˈkeɪʃn/',
    difficulty: 'intermediate',
    categorySlugs: ['cybersecurity'],
    tags: ['word_family', 'security', 'login'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'The process of verifying the identity of a user, process, or device.',
        simpleDefinition: 'ব্যবহারকারী বা ডিভাইসের পরিচয় নিশ্চিত করার প্রক্রিয়া (Authenticate শব্দের বিশেষ্য রূপ)।',
        banglaMeanings: ['অথেন্টিকেশন', 'পরিচয় নিশ্চিতকরণ'],
        contextNote: 'Part of word family: Authenticate (verb), Authentication (noun), Authenticated (adjective).',
        synonyms: ['identity verification', 'login check'],
        antonyms: [],
        examples: [
          {
            sentence: 'Multi-factor authentication adds an extra layer of security to user accounts.',
            banglaTranslation: 'মাল্টি-ফ্যাক্টর অথেন্টিকেশন ব্যবহারকারীর অ্যাকাউন্টে অতিরিক্ত নিরাপত্তার স্তর যোগ করে।',
          },
        ],
      },
    ],
  },
  {
    headword: 'Configuration',
    pronunciation: '/kənˌfɪɡəˈreɪʃn/',
    difficulty: 'intermediate',
    categorySlugs: ['software_engineering', 'linux_os'],
    tags: ['word_family', 'setup', 'system'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'The arrangement of parts or elements in a particular form, system, or setting.',
        simpleDefinition: 'সিস্টেম বা সফটওয়্যার সেটআপ বা সাজানোর বিন্যাস (Configure শব্দের বিশেষ্য রূপ)।',
        banglaMeanings: ['কনফিগারেশন', 'সেটআপ বিন্যাস'],
        contextNote: 'Part of word family: Configure (verb), Configuration (noun), Configured (adjective).',
        synonyms: ['setup', 'settings arrangement'],
        antonyms: [],
        examples: [
          {
            sentence: 'Server configuration settings are stored in environment variables.',
            banglaTranslation: 'সার্ভার কনফিগারেশন সেটিংসগুলো এনভায়রনমেন্ট ভ্যারিয়েবলে সংরক্ষিত থাকে।',
          },
        ],
      },
    ],
  },
];
