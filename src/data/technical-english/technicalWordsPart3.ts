import type { VocabularyDatasetImportItem } from '@/src/types/index.ts';

export const TECHNICAL_WORDS_PART_3: readonly VocabularyDatasetImportItem[] = [
  // --- Computer Fundamentals & Architecture ---
  {
    headword: 'Motherboard',
    pronunciation: '/ˈmʌðəbɔːd/',
    difficulty: 'beginner',
    categorySlugs: ['computer_fundamentals', 'hardware_electronics'],
    tags: ['motherboard', 'hardware', 'circuit_board'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'The main printed circuit board in a computer that contains the central processing unit, memory, and connectors for input/output devices.',
        simpleDefinition: 'প্রধান প্রিন্টেড সার্কিট বোর্ড যার সাথে প্রসেসর, র‌্যাম এবং অন্যান্য হার্ডওয়্যার সংযুক্ত থাকে।',
        banglaMeanings: ['মাদারবোর্ড', 'মূল সার্কিট বোর্ড'],
        contextNote: 'Also known as the mainboard or system board.',
        synonyms: ['mainboard', 'system board', 'planar board'],
        antonyms: [],
        examples: [
          {
            sentence: 'The CPU and RAM are plugged directly into sockets on the motherboard.',
            banglaTranslation: 'সিপিইউ এবং র‌্যাম সরাসরি মাদারবোর্ডের সকেটে লাগানো থাকে।',
          },
        ],
      },
    ],
  },
  {
    headword: 'Cache Memory',
    pronunciation: '/kæʃ ˈmeməri/',
    difficulty: 'intermediate',
    categorySlugs: ['computer_fundamentals', 'hardware_electronics'],
    tags: ['cache', 'cpu', 'memory'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'A smaller, faster hardware component located closer to the CPU core that stores frequently used data to speed up processing.',
        simpleDefinition: 'সিপিইউ-এর খুব কাছাকাছি থাকা অত্যন্ত দ্রুতগতির ছোট মেমোরি যা সচরাচর ব্যবহৃত ডেটা ধরে রাখে।',
        banglaMeanings: ['ক্যাশ মেমোরি', 'অতিরিক্ত দ্রুত স্মৃতি'],
        contextNote: 'Levels include L1, L2, and L3 cache.',
        synonyms: ['CPU cache', 'high-speed buffer'],
        antonyms: ['secondary storage', 'disk storage'],
        examples: [
          {
            sentence: 'L3 cache size significantly impacts processor performance in gaming and compilation.',
            banglaTranslation: 'এল থ্রি ক্যাশ সাইজ গেমিং ও কোড কম্পাইলেশনে প্রসেসরের গতি উল্লেখযোগ্যভাবে বৃদ্ধি করে।',
          },
        ],
      },
    ],
  },
  {
    headword: 'Bus Architecture',
    pronunciation: '/bʌs ˈɑːrkɪtektʃər/',
    difficulty: 'advanced',
    categorySlugs: ['computer_fundamentals', 'hardware_electronics'],
    tags: ['bus', 'architecture', 'data_transfer'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'A communication system that transfers data between components inside a computer, or between computers.',
        simpleDefinition: 'কম্পিউটারের বিভিন্ন উপাদানের মধ্যে ডেটা আদান-প্রদানের বৈদ্যুতিক পথ বা বাস আর্কিটেকচার।',
        banglaMeanings: ['বাস আর্কিটেকচার', 'ডেটা পরিবহন পথ'],
        contextNote: 'Includes data bus, address bus, and control bus.',
        synonyms: ['data channel', 'system bus'],
        antonyms: [],
        examples: [
          {
            sentence: 'The system bus connects the processor to system memory and peripheral controllers.',
            banglaTranslation: 'সিস্টেম বাস প্রসেসরকে সিস্টেম মেমোরি এবং পেরিফেরাল কন্ট্রোলারের সাথে যুক্ত করে।',
          },
        ],
      },
    ],
  },
  {
    headword: 'UEFI',
    pronunciation: '/ˌjuː iː ef ˈaɪ/',
    difficulty: 'advanced',
    categorySlugs: ['computer_fundamentals', 'hardware_electronics'],
    tags: ['uefi', 'firmware', 'boot'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'Unified Extensible Firmware Interface; a modern specification that defines the interface between an operating system and platform firmware.',
        simpleDefinition: 'ঐতিহ্যগত বায়োস-এর আধুনিক উত্তরসূরি যা ফার্মওয়্যার ও অপারেটিং সিস্টেমের মধ্যে উন্নত সংযোগ প্রদান করে।',
        banglaMeanings: ['ইউইএফআই', 'আধুনিক বুট ফার্মওয়্যার'],
        contextNote: 'Supports faster boot times and drives larger than 2TB.',
        synonyms: ['extended firmware interface', 'modern bootloader'],
        antonyms: ['legacy BIOS'],
        examples: [
          {
            sentence: 'Modern operating systems require a UEFI boot partition with GPT disk formatting.',
            banglaTranslation: 'আধুনিক অপারেটিং সিস্টেমগুলোর জন্য জিপিটি ডিস্ক ফরম্যাটিং সহ ইউইএফআই বুট পার্টিশন প্রয়োজন হয়।',
          },
        ],
      },
    ],
  },
  {
    headword: 'Bus Width',
    pronunciation: '/bʌs wɪdθ/',
    difficulty: 'intermediate',
    categorySlugs: ['computer_fundamentals', 'hardware_electronics'],
    tags: ['bus', 'hardware', 'bandwidth'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'The number of bits transmitted simultaneously along a data bus in a computer system.',
        simpleDefinition: 'একটি ডেটা বাসের মাধ্যমে একসাথে কতগুলো বিট স্থানান্তরিত হতে পারে তার পরিমাপ।',
        banglaMeanings: ['বাস উইডথ', 'ডেটা পরিবহনের প্রশস্ততা'],
        contextNote: '64-bit processors utilize 64-bit wide data buses.',
        synonyms: ['data path width'],
        antonyms: [],
        examples: [
          {
            sentence: 'A wider memory bus allows more data to flow between RAM and the processor per cycle.',
            banglaTranslation: 'প্রশস্ত মেমোরি বাস প্রতি সাইকেলে র‌্যাম ও প্রসেসরের মধ্যে অধিক ডেটা প্রবাহ নিশ্চিত করে।',
          },
        ],
      },
    ],
  },
  {
    headword: 'Device Driver',
    pronunciation: '/dɪˈvaɪs ˈdraɪvər/',
    difficulty: 'beginner',
    categorySlugs: ['computer_fundamentals', 'linux_os'],
    tags: ['driver', 'hardware', 'os'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'A specialized computer program that operates or controls a particular type of device attached to a computer.',
        simpleDefinition: 'বিশেষ সফটওয়্যার যা অপারেটিং সিস্টেমকে প্রিন্টার, গ্রাফিক্স কার্ড বা অন্য হার্ডওয়্যার নিয়ন্ত্রণের সুযোগ দেয়।',
        banglaMeanings: ['ডিভাইস ড্রাইভার', 'হার্ডওয়্যার নিয়ন্ত্রক সফটওয়্যার'],
        contextNote: 'Translates OS commands into hardware-specific instructions.',
        synonyms: ['hardware driver', 'system controller'],
        antonyms: [],
        examples: [
          {
            sentence: 'You need to install the latest graphics driver to play modern PC games smoothly.',
            banglaTranslation: 'আধুনিক পিসি গেমগুলো সুন্দরভাবে খেলতে আপনাকে সর্বশেষ গ্রাফিক্স ড্রাইভার ইনস্টল করতে হবে।',
          },
        ],
      },
    ],
  },
  {
    headword: 'Virtual Memory',
    pronunciation: '/ˈvɜːrtʃuəl ˈmeməri/',
    difficulty: 'intermediate',
    categorySlugs: ['computer_fundamentals', 'linux_os'],
    tags: ['memory', 'os', 'paging'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'A memory management capability of an operating system that uses hardware and software to allow a computer to compensate for physical memory shortages.',
        simpleDefinition: 'অপারেটিং সিস্টেমের মেমোরি ব্যবস্থাপনা বৈশিষ্ট্য যা হার্ডডিস্ক বা এসএসডি-র অংশকে অতিরিক্ত র‌্যাম হিসেবে ব্যবহার করে।',
        banglaMeanings: ['ভার্চুয়াল মেমোরি', 'অতিরিক্ত মেমোরি ব্যবস্থাপনা'],
        contextNote: 'Uses page files or swap space.',
        synonyms: ['swap space', 'paged memory'],
        antonyms: ['physical RAM'],
        examples: [
          {
            sentence: 'When physical RAM is full, the operating system utilizes virtual memory space on the SSD.',
            banglaTranslation: 'শারীরিক র‌্যাম পূর্ণ হয়ে গেলে অপারেটিং সিস্টেম এসএসডি-র ভার্চুয়াল মেমোরি স্থান ব্যবহার করে।',
          },
        ],
      },
    ],
  },
  {
    headword: 'File System',
    pronunciation: '/faɪl ˈsɪstəm/',
    difficulty: 'beginner',
    categorySlugs: ['computer_fundamentals', 'linux_os', 'database'],
    tags: ['filesystem', 'storage', 'data_structure'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'Methods and data structures that an operating system uses to control how data is stored and retrieved on storage drives.',
        simpleDefinition: 'অপারেটিং সিস্টেমের নিয়ম ও পদ্ধতি যা ডিস্কে ফাইল সংরক্ষণ, সংগঠন ও পুনরুদ্ধার নিয়ন্ত্রণ করে।',
        banglaMeanings: ['ফাইল সিস্টেম', 'তথ্য সংরক্ষণ পদ্ধতি'],
        contextNote: 'Examples include NTFS, ext4, APFS, and FAT32.',
        synonyms: ['storage structure', 'directory organization'],
        antonyms: [],
        examples: [
          {
            sentence: 'Linux systems commonly use ext4 or XFS as their primary file system.',
            banglaTranslation: 'লিনাক্স সিস্টেমগুলো সাধারণত তাদের প্রধান ফাইল সিস্টেম হিসেবে ext4 বা XFS ব্যবহার করে।',
          },
        ],
      },
    ],
  },

  // --- Hardware & Electronics ---
  {
    headword: 'Semiconductor Diode',
    pronunciation: '/ˌsemikənˈdʌktər ˈdaɪəʊd/',
    difficulty: 'intermediate',
    categorySlugs: ['hardware_electronics'],
    tags: ['diode', 'electronics', 'semiconductor'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'A two-terminal electronic component that conducts current primarily in one direction.',
        simpleDefinition: 'দুই প্রান্ত বিশিষ্ট ইলেকট্রনিক যন্ত্র যা মূলত এক দিকে বিদ্যুৎ প্রবাহিত হতে দেয়।',
        banglaMeanings: ['সেমিকন্ডাক্টর ডায়োড', 'একমুখী বিদ্যুৎ পরিবাহী'],
        contextNote: 'Used for rectification and signal modulation.',
        synonyms: ['rectifier diode', 'crystal diode'],
        antonyms: ['resistor'],
        examples: [
          {
            sentence: 'Diodes are used in power supply circuits to convert alternating current into direct current.',
            banglaTranslation: 'পরিবর্তী বিদ্যুৎকে সমপ্রবাহে রূপান্তর করতে পাওয়ার সাপ্লাই সার্কিটে ডায়োড ব্যবহৃত হয়।',
          },
        ],
      },
    ],
  },
  {
    headword: 'Capacitor',
    pronunciation: '/kəˈpæsɪtər/',
    difficulty: 'intermediate',
    categorySlugs: ['hardware_electronics'],
    tags: ['capacitor', 'electronics', 'charge'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'A passive two-terminal electrical component used to store electrical energy temporarily in an electric field.',
        simpleDefinition: 'বৈদ্যুতিক ক্ষেত্রে সাময়িকভাবে শক্তি সঞ্চয় করার প্যাসিভ ইলেকট্রনিক উপাদান।',
        banglaMeanings: ['ক্যাপাসিটর', 'ধারক'],
        contextNote: 'Used for filtering power supply noise and smoothing voltage spikes.',
        synonyms: ['condenser', 'energy storage device'],
        antonyms: ['inductor'],
        examples: [
          {
            sentence: 'Capacitors on the motherboard stabilize voltage delivered to the CPU.',
            banglaTranslation: 'মাদারবোর্ডের ক্যাপাসিটরগুলো সিপিইউতে সরবরাহকৃত ভোল্টেজ স্থিতিশীল রাখে।',
          },
        ],
      },
    ],
  },
  {
    headword: 'Microcontroller',
    pronunciation: '/ˈmaɪkrəʊkənˌtrəʊlər/',
    difficulty: 'intermediate',
    categorySlugs: ['hardware_electronics'],
    tags: ['microcontroller', 'embedded', 'chips'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'A compact integrated circuit designed to govern a specific operation in an embedded system.',
        simpleDefinition: 'এমবেডেড সিস্টেমে নির্দিষ্ট কাজ নিয়ন্ত্রণের জন্য তৈরি ছোট ইন্টিগ্রেটেড সার্কিট বা চিপ।',
        banglaMeanings: ['মাইক্রোকন্ট্রোলার', 'ক্ষুদ্র নিয়ন্ত্রক চিপ'],
        contextNote: 'Found in appliances, automotive sensors, and Arduino boards.',
        synonyms: ['embedded controller', 'single-chip computer'],
        antonyms: ['general-purpose CPU'],
        examples: [
          {
            sentence: 'The microcontroller inside the washing machine monitors water temperature and motor speed.',
            banglaTranslation: 'ওয়াশিং মেশিনের ভেতরের মাইক্রোকন্ট্রোলার পানির তাপমাত্রা এবং মোটর গতি নিয়ন্ত্রণ করে।',
          },
        ],
      },
    ],
  },
  {
    headword: 'Logic Gate',
    pronunciation: '/ˈlɒdʒɪk ɡeɪt/',
    difficulty: 'intermediate',
    categorySlugs: ['hardware_electronics'],
    tags: ['logic_gate', 'digital_electronics', 'boolean'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'An idealized or physical digital circuit performing a Boolean function on one or more binary inputs and producing a single binary output.',
        simpleDefinition: 'ডিজিটাল সার্কিটের মৌলিক একক যা বুলিয়ান লজিক অনুসারে বাইনারি ইনপুট নিয়ে আউটপুট তৈরি করে।',
        banglaMeanings: ['লজিক গেট', 'যৌক্তিক গেট'],
        contextNote: 'Common types include AND, OR, NOT, NAND, and NOR gates.',
        synonyms: ['digital gate', 'boolean circuit'],
        antonyms: [],
        examples: [
          {
            sentence: 'Complex processor arithmetic units are built by combining thousands of logic gates.',
            banglaTranslation: 'হাজার হাজার লজিক গেট একত্রিত করে জটিল প্রসেসরের পাটিগণিত ইউনিট তৈরি করা হয়।',
          },
        ],
      },
    ],
  },
];
