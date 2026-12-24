import type { VocabularyDatasetImportItem } from '@/src/types/index.ts';

export const TECHNICAL_WORDS_PART_4: readonly VocabularyDatasetImportItem[] = [
  // --- Programming Fundamentals & Python ---
  {
    headword: 'Interpreter',
    pronunciation: '/ɪnˈtɜːprətər/',
    difficulty: 'beginner',
    categorySlugs: ['programming_fundamentals', 'python_programming'],
    tags: ['interpreter', 'runtime', 'execution'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'A computer program that directly executes instructions written in a programming or scripting language without requiring them previously to have been compiled into a machine language program.',
        simpleDefinition: 'যে প্রোগ্রামিং সফটওয়্যার সোর্স কোডকে লাইন বাই লাইন পড়ে সাথে সাথে অনুবাদ ও বাস্তবায়ন করে।',
        banglaMeanings: ['ইন্টারপ্রেটার', 'অনুবাদক ও প্রয়োগকারী সফটওয়্যার'],
        contextNote: 'Languages like Python, JavaScript, and Ruby utilize interpreters.',
        synonyms: ['script runner', 'runtime engine'],
        antonyms: ['compiler'],
        examples: [
          {
            sentence: 'The Python interpreter executes script files line by line.',
            banglaTranslation: 'পাইথন ইন্টারপ্রেটার স্ক্রিপ্ট ফাইলগুলো লাইন বাই লাইন এক্সিকিউিউট করে।',
          },
        ],
      },
    ],
  },
  {
    headword: 'Syntax',
    pronunciation: '/ˈsɪntæks/',
    difficulty: 'beginner',
    categorySlugs: ['programming_fundamentals', 'python_programming'],
    tags: ['syntax', 'grammar', 'code'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'The set of rules that defines the combinations of symbols that are considered to be a correctly structured document or fragment in a programming language.',
        simpleDefinition: 'প্রোগ্রামিং ভাষার ব্যাকরণ বা নিয়মাবলী যা নির্ধারণ করে কীভাবে কোড লিখতে হবে।',
        banglaMeanings: ['সিনট্যাক্স', 'প্রোগ্রামিং ভাষার গঠনরীতি'],
        contextNote: 'Syntax errors occur when code violates language rules.',
        synonyms: ['grammar rules', 'code structure'],
        antonyms: [],
        examples: [
          {
            sentence: 'Python has a clean and readable syntax compared to older languages like C.',
            banglaTranslation: 'পুরোনো ভাষা যেমন সি-এর তুলনায় পাইথনের সিনট্যাক্স অনেক পরিষ্কার ও পঠনযোগ্য।',
          },
        ],
      },
    ],
  },
  {
    headword: 'Exception Handling',
    pronunciation: '/ɪkˈsepʃn ˈhændlɪŋ/',
    difficulty: 'intermediate',
    categorySlugs: ['programming_fundamentals', 'python_programming'],
    tags: ['error_handling', 'try_catch', 'bugs'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'The process of responding to the occurrence of exceptions—an anomalous or exceptional condition requiring special processing during program execution.',
        simpleDefinition: 'প্রোগ্রাম চলার সময় অপ্রত্যাশিত ত্রুটি বা সমস্যা তৈরি হলে তা সুন্দরভাবে সামলানোর কৌশল।',
        banglaMeanings: ['ব্যতিক্রম ব্যবস্থাপনা', 'এরর হ্যান্ডলিং'],
        contextNote: 'Implemented using try, catch, except, and finally blocks in programming languages.',
        synonyms: ['error trapping', 'fault management'],
        antonyms: [],
        examples: [
          {
            sentence: 'Proper exception handling prevents the web server from crashing when database connections fail.',
            banglaTranslation: 'সঠিক এক্সেপশন হ্যান্ডলিং ডাটাবেস সংযোগ ব্যর্থ হলে ওয়েব সার্ভার ক্র্যাশ করা রোধ করে।',
          },
        ],
      },
    ],
  },
  {
    headword: 'Data Structure',
    pronunciation: '/ˈdeɪtə ˈstrʌktʃər/',
    difficulty: 'intermediate',
    categorySlugs: ['programming_fundamentals'],
    tags: ['data_structures', 'algorithms', 'cs'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'A data organization, management, and storage format that enables efficient access and modification in a computer program.',
        simpleDefinition: 'কম্পিউটার মেমোরিতে ডেটা সাজিয়ে রাখা ও দক্ষতার সাথে পরিচালনার বিশেষ বিন্যাস।',
        banglaMeanings: ['ডাটা স্ট্রাকচার', 'উপাত্তের গঠনবিন্যাস'],
        contextNote: 'Common data structures include arrays, linked lists, stacks, queues, and trees.',
        synonyms: ['data organization format', 'storage schema'],
        antonyms: [],
        examples: [
          {
            sentence: 'Choosing the right data structure is crucial for writing high-performance algorithms.',
            banglaTranslation: 'উচ্চ-কার্যক্ষমতার অ্যালগরিদম লেখার জন্য সঠিক ডাটা স্ট্রাকচার নির্বাচন করা অত্যন্ত জরুরি।',
          },
        ],
      },
    ],
  },
  {
    headword: 'List Comprehension',
    pronunciation: '/lɪst ˌkɒmprɪˈhenʃn/',
    difficulty: 'intermediate',
    categorySlugs: ['python_programming'],
    tags: ['python', 'lists', 'syntax'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'A concise way to create lists in Python based on existing iterables with optional filtering and transformation.',
        simpleDefinition: 'পাইথনে সংক্ষিপ্ত ও চমৎকার উপায়ে নতুন লিস্ট তৈরি করার বিশেষ সিনট্যাক্স।',
        banglaMeanings: ['লিস্ট কমপ্রিহেনশন', 'সংক্ষিপ্ত লিস্ট গঠন'],
        contextNote: 'Replaces traditional multi-line for loops with elegant single-line expressions.',
        synonyms: ['inline list creation'],
        antonyms: [],
        examples: [
          {
            sentence: 'You can generate a list of squared numbers in Python using a simple list comprehension.',
            banglaTranslation: 'সহজ একটি লিস্ট কমপ্রিহেনশন ব্যবহার করে আপনি পাইথনে বর্গসংখ্যার তালিকা তৈরি করতে পারেন।',
          },
        ],
      },
    ],
  },
  {
    headword: 'Lambda Function',
    pronunciation: '/ˈlæmdə ˈfʌŋkʃn/',
    difficulty: 'intermediate',
    categorySlugs: ['python_programming', 'programming_fundamentals'],
    tags: ['lambda', 'anonymous_function', 'python'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'An anonymous function in programming defined without a standard name, often used for short, throwaway operations.',
        simpleDefinition: 'প্রোগ্রামিংয়ে নামবিহীন ছোট ফাংশন যা এক লাইনে সংক্ষিপ্ত অপারেশন চালাতে ব্যবহৃত হয়।',
        banglaMeanings: ['ল্যাম্বডা ফাংশন', 'নামবিহীন ফাংশন'],
        contextNote: 'Supported in Python, JavaScript, and Java.',
        synonyms: ['anonymous function', 'inline function'],
        antonyms: ['named function'],
        examples: [
          {
            sentence: 'Python lambda functions are useful for sorting items based on custom criteria.',
            banglaTranslation: 'কাস্টম শর্তে আইটেম সর্ট করার জন্য পাইথন ল্যাম্বডা ফাংশন খুবই উপযোগী।',
          },
        ],
      },
    ],
  },
  {
    headword: 'Polymorphism',
    pronunciation: '/ˌpɒliˈmɔːrfɪzəm/',
    difficulty: 'advanced',
    categorySlugs: ['python_programming', 'software_engineering'],
    tags: ['oop', 'polymorphism', 'inheritance'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'The provision of a single interface to entities of different types or the use of a single symbol to represent multiple different types.',
        simpleDefinition: 'অবজেক্ট-অরিয়েন্টেড প্রোগ্রামিংয়ের বৈশিষ্ট্য যেখানে একই নাম বা ইন্টারফেস বিভিন্ন ধরনের অবজেক্টে ভিন্ন আচরণ করে।',
        banglaMeanings: ['পলিমরফিজম', 'বহুরূপতা'],
        contextNote: 'Core pillar of Object-Oriented Programming (OOP).',
        synonyms: ['many forms', 'method overriding'],
        antonyms: [],
        examples: [
          {
            sentence: 'Polymorphism allows different classes to implement methods with the same name but different behaviors.',
            banglaTranslation: 'পলিমরফিজম বিভিন্ন ক্লাসকে একই নামের মেথড ভিন্ন আচরণে বাস্তবায়ন করার সুযোগ দেয়।',
          },
        ],
      },
    ],
  },
  {
    headword: 'Encapsulation',
    pronunciation: '/ɪnˌkæpsuˈleɪʃn/',
    difficulty: 'advanced',
    categorySlugs: ['python_programming', 'software_engineering'],
    tags: ['oop', 'encapsulation', 'data_hiding'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'The bundling of data with the methods that operate on that data, or the restriction of direct access to some of an object\'s components.',
        simpleDefinition: 'অবজেক্ট-অরিয়েন্টেড প্রোগ্রামিংয়ে ডেটা এবং তার ওপর কাজ করার ফাংশনগুলোকে একত্রে গুচ্ছবদ্ধ করা এবং তথ্য সুরক্ষা করা।',
        banglaMeanings: ['এনক্যাপসুলেশন', 'তথ্য লুক্কায়িতকরণ ও গুচ্ছবদ্ধকরণ'],
        contextNote: 'Protects internal object state from unauthorized external modification.',
        synonyms: ['data hiding', 'information bundling'],
        antonyms: [],
        examples: [
          {
            sentence: 'Encapsulation protects object data by making attributes private and exposing getter methods.',
            banglaTranslation: 'এনক্যাপসুলেশন এট্রিবিউট প্রাইভেট করে এবং গেটার মেথড প্রকাশ করে অবজেক্টের ডেটা সুরক্ষা করে।',
          },
        ],
      },
    ],
  },
];
