import type { VocabularyDatasetImportItem } from '@/src/types/index.ts';

export const TECHNICAL_WORDS_PART_8: readonly VocabularyDatasetImportItem[] = [
  // --- Cybersecurity & Database/SQL ---
  {
    headword: 'Hashing',
    pronunciation: '/ˈhæʃɪŋ/',
    difficulty: 'intermediate',
    categorySlugs: ['cybersecurity'],
    tags: ['hashing', 'cryptography', 'passwords'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'The process of transforming any given key or string of characters into another value using a mathematical algorithm.',
        simpleDefinition: 'যেকোনো ডেটা বা পাসওয়ার্ডকে নির্দিষ্ট গাণিতিক অ্যালগরিদমের মাধ্যমে নির্দিষ্ট দৈর্ঘ্যের ইউনিক কোডে রূপান্তর করা।',
        banglaMeanings: ['হ্যাশিং', 'অপরিবর্তনযোগ্য কোডিং পদ্ধতি'],
        contextNote: 'One-way cryptographic function used securely for storing passwords.',
        synonyms: ['cryptographic digest', 'checksum generation'],
        antonyms: ['encryption'],
        examples: [
          {
            sentence: 'Websites store user passwords using secure hashing algorithms like bcrypt instead of plain text.',
            banglaTranslation: 'ওয়েবসাইটগুলো প্লেইন টেক্সটের বদলে bcrypt এর মতো সুরক্ষিত হ্যাশিং অ্যালগরিদম ব্যবহার করে পাসওয়ার্ড সংরক্ষণ করে।',
          },
        ],
      },
    ],
  },
  {
    headword: 'SQL Injection',
    pronunciation: '/ˌes kjuː ˈel ɪnˈdʒekʃn/',
    difficulty: 'advanced',
    categorySlugs: ['cybersecurity', 'database'],
    tags: ['sql_injection', 'security', 'database_attack'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'A code injection technique that might destroy your database, occurring when user input is improperly sanitized before running SQL queries.',
        simpleDefinition: 'ডাটাবেস হ্যাকিংয়ের একটি পদ্ধতি যেখানে ইনপুট ফিল্ডে ক্ষতিকর এসকিউএল কোড প্রবেশ করিয়ে ডাটাবেস নিয়ন্ত্রণ নেওয়া হয়।',
        banglaMeanings: ['এসকিউএল ইনজেকশন', 'ডাটাবেস কোড হ্যাকিং আক্রমণ'],
        contextNote: 'Prevented by using parameterized queries and prepared statements.',
        synonyms: ['database query attack'],
        antonyms: [],
        examples: [
          {
            sentence: 'Using parameterized queries prevents SQL injection attacks in web applications.',
            banglaTranslation: 'প্যারামিটারাইজড কোয়েরি ব্যবহার করলে ওয়েব অ্যাপ্লিকেশনে এসকিউএল ইনজেকশন আক্রমণ রোধ করা যায়।',
          },
        ],
      },
    ],
  },
  {
    headword: 'Foreign Key',
    pronunciation: '/ˈfɔːrən kiː/',
    difficulty: 'intermediate',
    categorySlugs: ['database'],
    tags: ['database', 'rdbms', 'relationships'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'A column or group of columns in a relational database table that provides a link between data in two tables.',
        simpleDefinition: 'রিলেশনাল ডাটাবেসে দুটি টেবিলের মধ্যে সম্পর্ক স্থাপনের জন্য ব্যবহৃত কলাম বা চাবি।',
        banglaMeanings: ['ফরেন কি', 'সম্পর্ক স্থাপনকারী চাবি'],
        contextNote: 'References the primary key of another table.',
        synonyms: ['referencing key', 'table link'],
        antonyms: ['primary key'],
        examples: [
          {
            sentence: 'The orders table uses user_id as a foreign key to link each order to a specific customer.',
            banglaTranslation: 'orders টেবিলটি প্রতিটি অর্ডারকে নির্দিষ্ট গ্রাহকের সাথে যুক্ত করতে user_id কে ফরেন কি হিসেবে ব্যবহার করে।',
          },
        ],
      },
    ],
  },
  {
    headword: 'ACID Transactions',
    pronunciation: '/ˈæsɪd trænˈzækʃnz/',
    difficulty: 'advanced',
    categorySlugs: ['database'],
    tags: ['database', 'transactions', 'reliability'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'A set of properties of database transactions intended to guarantee validity even in the event of errors, power failures, or crashes (Atomicity, Consistency, Isolation, Durability).',
        simpleDefinition: 'ডাটাবেস লেনদেনের নির্ভরযোগ্যতার চারটি প্রধান বৈশিষ্ট্য: অ্যাটমিসিটি, কনসিস্টেন্সি, আইসোলেশন এবং ডিউরেবিলিটি।',
        banglaMeanings: ['এসিড ট্রানজ্যাকশন', 'নিরাপদ ডেটা লেনদেন বৈশিষ্ট্য'],
        contextNote: 'Essential for banking and financial database management systems.',
        synonyms: ['reliable database transactions'],
        antonyms: [],
        examples: [
          {
            sentence: 'Bank transfer operations rely on ACID transactions to ensure money is never lost during power failures.',
            banglaTranslation: 'বিদ্যুৎ চলে গেলেও যেন টাকা হারিয়ে না যায়, তা নিশ্চিত করতে ব্যাংক ট্রান্সফার কার্যক্রম এসিড ট্রানজ্যাকশনের উপর নির্ভর করে।',
          },
        ],
      },
    ],
  },
  {
    headword: 'Zero-day Vulnerability',
    pronunciation: '/ˈzɪərəʊ deɪ ˌvʌlnərəˈbɪləti/',
    difficulty: 'advanced',
    categorySlugs: ['cybersecurity'],
    tags: ['security', 'zeroday', 'exploits'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'A computer-software vulnerability that is unknown to those who should be interested in its mitigation (including the vendor) and for which no patch exists.',
        simpleDefinition: 'সফটওয়্যারের এমন অজানা দুর্বলতা যার বিরুদ্ধে নির্মাতারা এখনো কোনো প্যাচ বা সমাধান তৈরি করতে পারেনি।',
        banglaMeanings: ['জিরো-ডে ভালনারেবিলিটি', 'অজানা সফটওয়্যার দুর্বলতা'],
        contextNote: 'Highly dangerous as hackers exploit it before developers know it exists.',
        synonyms: ['unknown flaw', 'unpatched exploit'],
        antonyms: ['patched vulnerability'],
        examples: [
          {
            sentence: 'Security teams rushed to issue an emergency patch after a zero-day exploit was discovered in the wild.',
            banglaTranslation: 'বাস্তব ক্ষেত্রে একটি জিরো-ডে এক্সপ্লয়েট আবিষ্কৃত হওয়ার পর নিরাপত্তা দলগুলো জরুরি প্যাচ প্রকাশ করতে তৎপর হয়।',
          },
        ],
      },
    ],
  },
];
