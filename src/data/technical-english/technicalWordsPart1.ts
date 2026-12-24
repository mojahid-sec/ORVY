import type { VocabularyDatasetImportItem } from '@/src/types/index.ts';

export const TECHNICAL_WORDS_PART_1: readonly VocabularyDatasetImportItem[] = [
  // --- Computer Fundamentals ---
  {
    headword: 'Algorithm',
    pronunciation: '/ˈælɡərɪðəm/',
    difficulty: 'intermediate',
    categorySlugs: ['computer_fundamentals', 'programming_fundamentals'],
    tags: ['algorithm', 'cs_fundamentals', 'logic'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'A step-by-step set of instructions or rules designed to solve a specific problem or perform a computation.',
        simpleDefinition: 'কোনো সমস্যা সমাধানের বা কাজ সম্পন্ন করার পর্যায়ক্রমিক নিয়ম বা নির্দেশাবলী।',
        banglaMeanings: ['অ্যালগরিদম', 'পদক্ষেপভিত্তিক সমাধান পদ্ধতি', 'কার্যপদ্ধতি'],
        contextNote: 'Used extensively in programming and computational problem solving.',
        synonyms: ['procedure', 'formula', 'routine', 'recipe'],
        antonyms: ['chaos', 'randomness'],
        examples: [
          {
            sentence: 'The search algorithm efficiently locates items in the database.',
            banglaTranslation: 'অনুসন্ধান অ্যালগরিদমটি ডাটাবেস থেকে দক্ষতার সাথে আইটেম খুঁজে বের করে।',
          },
          {
            sentence: 'Programmers design algorithms before writing actual code.',
            banglaTranslation: 'প্রোগ্রামাররা প্রকৃত কোড লেখার আগে অ্যালগরিদম ডিজাইন করেন।',
          },
        ],
      },
    ],
  },
  {
    headword: 'Operating System',
    pronunciation: '/ˈɒpəreɪtɪŋ ˈsɪstəm/',
    difficulty: 'beginner',
    categorySlugs: ['computer_fundamentals', 'linux_os'],
    tags: ['os', 'system_software', 'kernel'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'System software that manages computer hardware, software resources, and provides common services for computer programs.',
        simpleDefinition: 'যে সিস্টেম সফটওয়্যার কম্পিউটার হার্ডওয়্যার ও অন্যান্য সফটওয়্যার পরিচালনা করে।',
        banglaMeanings: ['অপারেটিং সিস্টেম', 'অপারেটিং পদ্ধতি', 'পরিচালনা ব্যবস্থা'],
        contextNote: 'Examples include Windows, Linux, macOS, and Android.',
        synonyms: ['OS', 'system software', 'platform'],
        antonyms: ['application software'],
        examples: [
          {
            sentence: 'Linux is a popular open-source operating system used by developers.',
            banglaTranslation: 'লিনাক্স ডেভেলপারদের ব্যবহৃত একটি জনপ্রিয় ওপেন সোর্স অপারেটিং সিস্টেম।',
          },
          {
            sentence: 'The operating system allocates memory to running applications.',
            banglaTranslation: 'অপারেটিং সিস্টেম চলমান অ্যাপ্লিকেশনগুলোকে মেমোরি বরাদ্দ দেয়।',
          },
        ],
      },
    ],
  },
  {
    headword: 'CPU',
    pronunciation: '/ˌsiː piː ˈjuː/',
    difficulty: 'beginner',
    categorySlugs: ['computer_fundamentals', 'hardware_electronics'],
    tags: ['processor', 'hardware', 'cpu'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'Central Processing Unit; the primary electronic circuitry within a computer that executes instructions of a computer program.',
        simpleDefinition: 'কেন্দ্রীয় প্রক্রিয়াকরণ ইউনিট; কম্পিউটারের মূল মস্তিষ্ক যা সমস্ত নির্দেশাবলী ও গণনা সম্পন্ন করে।',
        banglaMeanings: ['সিপিইউ', 'কেন্দ্রীয় প্রক্রিয়াকরণ ইউনিট', 'কম্পিউটারের মস্তিষ্ক'],
        contextNote: 'Contains the ALU and control unit.',
        synonyms: ['processor', 'central processor', 'microprocessor'],
        antonyms: [],
        examples: [
          {
            sentence: 'Modern CPUs contain multiple cores to process tasks simultaneously.',
            banglaTranslation: 'আধুনিক সিপিইউগুলোতে একসাথে কাজ করার জন্য একাধিক কোর থাকে।',
          },
        ],
      },
    ],
  },
  {
    headword: 'RAM',
    pronunciation: '/ræm/',
    difficulty: 'beginner',
    categorySlugs: ['computer_fundamentals', 'hardware_electronics'],
    tags: ['memory', 'hardware', 'volatile_memory'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'Random Access Memory; volatile computer memory that can be read and changed in any order, used to store working data.',
        simpleDefinition: 'অস্থায়ী প্রধান মেমোরি যেখানে কম্পিউটার চালু থাকা অবস্থায় বর্তমান ডেটা ও প্রোগ্রাম সংরক্ষিত থাকে।',
        banglaMeanings: ['র‌্যাম', 'অস্থায়ী মেমোরি', 'র‌্যান্ডম অ্যাক্সেস মেমোরি'],
        contextNote: 'Data is lost when power is turned off (volatile).',
        synonyms: ['main memory', 'volatile memory'],
        antonyms: ['storage', 'ROM', 'hard disk'],
        examples: [
          {
            sentence: 'Upgrading your RAM improves multitasking performance on your computer.',
            banglaTranslation: 'র‌্যাম বৃদ্ধি করা কম্পিউটারের একসাথে একাধিক কাজ করার গতি বাড়ায়।',
          },
        ],
      },
    ],
  },
  {
    headword: 'SSD',
    pronunciation: '/ˌes es ˈdiː/',
    difficulty: 'beginner',
    categorySlugs: ['computer_fundamentals', 'hardware_electronics'],
    tags: ['storage', 'hardware', 'solid_state_drive'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'Solid State Drive; a solid-state storage device that uses integrated circuit assemblies to store data persistently.',
        simpleDefinition: 'দ্রুতগতির স্থায়ী তথ্য সংরক্ষণের মাধ্যম যা ফ্ল্যাশ মেমোরি ব্যবহার করে।',
        banglaMeanings: ['এসএসডি', 'সলিড স্টেট ড্রাইভ', 'ফ্ল্যাশ স্টোরেজ'],
        contextNote: 'Much faster than traditional mechanical hard disk drives (HDDs).',
        synonyms: ['flash drive', 'solid state storage'],
        antonyms: ['HDD', 'hard disk drive'],
        examples: [
          {
            sentence: 'Booting Windows from an SSD takes only a few seconds.',
            banglaTranslation: 'এসএসডি থেকে উইন্ডোজ বুট হতে মাত্র কয়েক সেকেন্ড সময় লাগে।',
          },
        ],
      },
    ],
  },
  {
    headword: 'BIOS',
    pronunciation: '/ˈbaɪɒs/',
    difficulty: 'intermediate',
    categorySlugs: ['computer_fundamentals', 'hardware_electronics'],
    tags: ['firmware', 'boot', 'hardware_init'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'Basic Input/Output System; firmware used to perform hardware initialization during the booting process.',
        simpleDefinition: 'মাদারবোর্ডের ফার্মওয়্যার যা কম্পিউটার চালুর সময় হার্ডওয়্যার পরীক্ষা ও অপারেটিং সিস্টেম লোড করে।',
        banglaMeanings: ['বায়োস', 'বেসিক ইনপুট আউটপুট সিস্টেম', 'ফার্মওয়্যার'],
        contextNote: 'Stored on a non-volatile motherboard chip.',
        synonyms: ['firmware', 'boot firmware'],
        antonyms: [],
        examples: [
          {
            sentence: 'You can access the BIOS setup utility by pressing F2 during system startup.',
            banglaTranslation: 'সিস্টেম চালুর সময় এফ২ প্রেস করে আপনি বায়োস সেটিংস প্রবেশ করতে পারেন।',
          },
        ],
      },
    ],
  },

  // --- Hardware & Electronics ---
  {
    headword: 'Semiconductor',
    pronunciation: '/ˈsemikənˌdʌktər/',
    difficulty: 'intermediate',
    categorySlugs: ['hardware_electronics'],
    tags: ['electronics', 'silicon', 'chip'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'A solid substance that has a conductivity between that of an insulator and that of most metals, used in computer chips.',
        simpleDefinition: 'এমন পদার্থ যার বিদ্যুৎ পরিবাহিতা পরিবাহী ও অপরিবাহীর মাঝামাঝি, যা মাইক্রোচিপ তৈরিতে ব্যবহৃত হয়।',
        banglaMeanings: ['সেমিকন্ডাক্টর', 'অর্ধপরিবাহী'],
        contextNote: 'Silicon is the most common semiconductor material.',
        synonyms: ['silicon chip material'],
        antonyms: ['conductor', 'insulator'],
        examples: [
          {
            sentence: 'Semiconductors are essential components in all modern microprocessors.',
            banglaTranslation: 'সমস্ত আধুনিক মাইক্রোপ্রসেসরের অপরিহার্য উপাদান হলো সেমিকন্ডাক্টর।',
          },
        ],
      },
    ],
  },
  {
    headword: 'Transistor',
    pronunciation: '/trænˈzɪstər/',
    difficulty: 'intermediate',
    categorySlugs: ['hardware_electronics'],
    tags: ['electronics', 'switch', 'semiconductor'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'A semiconductor device used to amplify or switch electrical signals and power, serving as the fundamental building block of modern electronic devices.',
        simpleDefinition: 'ইলেকট্রনিক সিগন্যাল বিবর্ধন বা সুইচ হিসেবে ব্যবহৃত অর্ধপরিবাহী যন্ত্র যা আধুনিক প্রসেসরের মূল একক।',
        banglaMeanings: ['ট্রানজিস্টর', 'ইলেকট্রনিক সুইচ'],
        contextNote: 'Billions of transistors are embedded inside modern CPUs.',
        synonyms: ['electronic switch', 'semiconductor gate'],
        antonyms: [],
        examples: [
          {
            sentence: 'A modern processor contains billions of microscopic transistors.',
            banglaTranslation: 'একটি আধুনিক প্রসেসরে শত শত কোটি ক্ষুদ্র ট্রানজিস্টর থাকে।',
          },
        ],
      },
    ],
  },

  // --- Programming Fundamentals ---
  {
    headword: 'Compiler',
    pronunciation: '/kəmˈpaɪlər/',
    difficulty: 'beginner',
    categorySlugs: ['programming_fundamentals', 'software_engineering'],
    tags: ['compiler', 'build', 'machine_code'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'Computer software that translates computer code written in one programming language into another language (often machine code).',
        simpleDefinition: 'যে সফটওয়্যার উচ্চ স্তরের প্রোগ্রামিং কোডকে মেশিন কোডে অনুবাদ করে।',
        banglaMeanings: ['কম্পাইলার', 'অনুবাদক সফটওয়্যার'],
        contextNote: 'Languages like C, C++, and Rust use compilers before execution.',
        synonyms: ['translator', 'code builder'],
        antonyms: ['interpreter'],
        examples: [
          {
            sentence: 'The C++ compiler translates human-readable source code into executable machine instructions.',
            banglaTranslation: 'সি প্লাস প্লাস কম্পাইলার মানুষের বোধগম্য সোর্স কোডকে এক্সিকিউটেবল মেশিন নির্দেশে অনুবাদ করে।',
          },
        ],
      },
    ],
  },
  {
    headword: 'Variable',
    pronunciation: '/ˈveəriəbl/',
    difficulty: 'beginner',
    categorySlugs: ['programming_fundamentals', 'python_programming'],
    tags: ['variable', 'memory', 'storage'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'A symbolic name associated with a value and whose associated value can be modified during program execution.',
        simpleDefinition: 'প্রোগ্রামিংয়ে ডেটা সংরক্ষণের জন্য ব্যবহৃত নামযুক্ত ধারক বা কন্টেইনার।',
        banglaMeanings: ['ভ্যারিয়েবল', 'চলক', 'তথ্য ধারণকারী নাম'],
        contextNote: 'Variables store numbers, strings, objects, or arrays.',
        synonyms: ['storage container', 'identifier'],
        antonyms: ['constant'],
        examples: [
          {
            sentence: 'You can declare a variable to store the user input in Python.',
            banglaTranslation: 'পাইথনে ইউজারের ইনপুট সংরক্ষণের জন্য আপনি একটি ভ্যারিয়েবল ঘোষণা করতে পারেন।',
          },
        ],
      },
    ],
  },
  {
    headword: 'Recursion',
    pronunciation: '/rɪˈkɜːrʒən/',
    difficulty: 'advanced',
    categorySlugs: ['programming_fundamentals'],
    tags: ['recursion', 'functions', 'algorithms'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'A programming technique where a function calls itself in order to solve a smaller instance of the same problem.',
        simpleDefinition: 'যে প্রক্রিয়ায় একটি ফাংশন নিজের ভেতর নিজেকে কল করে সমস্যা সমাধান করে।',
        banglaMeanings: ['রিকলার্সন', 'পুনরাবৃত্ত ফাংশন কল'],
        contextNote: 'Must include a base case to prevent infinite loops.',
        synonyms: ['self-calling function', 'nested repetition'],
        antonyms: ['iteration', 'loop'],
        examples: [
          {
            sentence: 'Recursion is commonly used to traverse tree data structures and calculate factorials.',
            banglaTranslation: 'ট্রি ডাটা স্ট্রাকচার ট্রাভার্স করতে এবং ফ্যাক্টরিয়াল গণনা করতে রিকার্সন ব্যাপকভাবে ব্যবহৃত হয়।',
          },
        ],
      },
    ],
  },

  // --- Python Programming ---
  {
    headword: 'Dictionary',
    pronunciation: '/ˈdɪkʃənəri/',
    difficulty: 'beginner',
    categorySlugs: ['python_programming', 'programming_fundamentals'],
    tags: ['python', 'hash_map', 'key_value'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'In Python, a built-in data type consisting of key-value pairs that allow fast data lookup and modification.',
        simpleDefinition: 'পাইথনে কি (key) এবং ভ্যালু (value) জোড়ায় ডেটা সংরক্ষণের উপযোগী বিল্ট-ইন ডেটা স্ট্রাকচার।',
        banglaMeanings: ['ডিকশনারি', 'কি-ভ্যালু পেয়ার ডেটা স্ট্রাকচার', 'হ্যাশ ম্যাপ'],
        contextNote: 'Similar to hash maps or associative arrays in other languages.',
        synonyms: ['hash map', 'associative array'],
        antonyms: [],
        examples: [
          {
            sentence: 'Python dictionaries store data as key-value pairs for rapid retrieval.',
            banglaTranslation: 'পাইথন ডিকশনারি দ্রুত পুনরুদ্ধারের জন্য কি-ভ্যালু জোড়ায় ডেটা সংরক্ষণ করে।',
          },
        ],
      },
    ],
  },
  {
    headword: 'Decorator',
    pronunciation: '/ˈdekəreɪtər/',
    difficulty: 'advanced',
    categorySlugs: ['python_programming'],
    tags: ['python', 'meta_programming', 'functions'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'In Python, a design pattern and syntax feature that allows a user to modify the behavior of a function or class without permanently changing it.',
        simpleDefinition: 'পাইথনে কোনো ফাংশন বা ক্লাসের কোড পরিবর্তন না করেই তার কার্যকারিতা বাড়ানোর বিশেষ সিনট্যাক্স।',
        banglaMeanings: ['ডেকোরেটর', 'ফাংশন মডিফায়ার'],
        contextNote: 'Denoted with the @ symbol in Python code.',
        synonyms: ['wrapper function', 'modifier'],
        antonyms: [],
        examples: [
          {
            sentence: 'We use a login_required decorator to secure web route functions in Django.',
            banglaTranslation: 'জ্যাঙ্গোতে ওয়েব রাউট সুরক্ষিত করতে আমরা একটি login_required ডেকোরেটর ব্যবহার করি।',
          },
        ],
      },
    ],
  },

  // --- Web Development ---
  {
    headword: 'Frontend',
    pronunciation: '/ˈfrʌntend/',
    difficulty: 'beginner',
    categorySlugs: ['web_development'],
    tags: ['frontend', 'ui', 'client_side'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'The visible part of a website or application that users interact with directly in their web browser.',
        simpleDefinition: 'ওয়েবসাইট বা অ্যাপের যে অংশ ব্যবহারকারী সরাসরি ব্রাউজারে দেখেন এবং যার সাথে ইন্টারঅ্যাক্ট করেন।',
        banglaMeanings: ['ফ্রন্টএন্ড', 'ক্লায়েন্ট সাইড', 'ইউজার ইন্টারফেস'],
        contextNote: 'Built using HTML, CSS, JavaScript, and frameworks like React.',
        synonyms: ['client-side', 'user interface', 'presentation tier'],
        antonyms: ['backend'],
        examples: [
          {
            sentence: 'The frontend engineer built a responsive dashboard using React and Tailwind CSS.',
            banglaTranslation: 'ফ্রন্টএন্ড ইঞ্জিনিয়ার রিয়েক্ট এবং টেলউইন্ড সিএসএস ব্যবহার করে একটি রেসপন্সিভ ড্যাশবোর্ড তৈরি করেছেন।',
          },
        ],
      },
    ],
  },
  {
    headword: 'Backend',
    pronunciation: '/ˈbækend/',
    difficulty: 'beginner',
    categorySlugs: ['web_development', 'software_engineering'],
    tags: ['backend', 'server', 'database'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'The server-side of a web application that handles business logic, database interactions, authentication, and APIs.',
        simpleDefinition: 'ওয়েব অ্যাপ্লিকেশন বা সার্ভারের পেছনের অংশ যা ডেটাবেস সংযোগ, ব্যবসায়িক যুক্তি এবং এপিআই পরিচালনা করে।',
        banglaMeanings: ['ব্যাকএন্ড', 'সার্ভার সাইড'],
        contextNote: 'Common backend technologies include Node.js, Python/Django, Java, and Go.',
        synonyms: ['server-side', 'data tier'],
        antonyms: ['frontend'],
        examples: [
          {
            sentence: 'The backend securely processes payment transactions and stores user data in PostgreSQL.',
            banglaTranslation: 'ব্যাকএন্ড নিরাপদে পেমেন্ট লেনদেন প্রক্রিয়া করে এবং পোস্টগ্রেসকিউএলে ইউজারের ডেটা সংরক্ষণ করে।',
          },
        ],
      },
    ],
  },
  {
    headword: 'REST API',
    pronunciation: '/rest eɪ piː ˈaɪ/',
    difficulty: 'intermediate',
    categorySlugs: ['web_development', 'networking'],
    tags: ['api', 'rest', 'http', 'json'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'Representational State Transfer Application Programming Interface; an architectural style for designing networked applications using HTTP requests.',
        simpleDefinition: 'এইচটিটিপি প্রটোকল ব্যবহার করে সার্ভার ও ক্লায়েন্টের মধ্যে ডেটা আদান-প্রদানের জনপ্রিয় এপিআই ডিজাইন পদ্ধতি।',
        banglaMeanings: ['রেস্ট এপিআই', 'ওয়েব সার্ভিস ইন্টারফেস'],
        contextNote: 'Uses standard HTTP methods like GET, POST, PUT, and DELETE.',
        synonyms: ['web API', 'RESTful service'],
        antonyms: [],
        examples: [
          {
            sentence: 'The mobile app communicates with the server via a secure REST API.',
            banglaTranslation: 'মোবাইল অ্যাপটি একটি সুরক্ষিত রেস্ট এপিআই এর মাধ্যমে সার্ভারের সাথে যোগাযোগ করে।',
          },
        ],
      },
    ],
  },
];
