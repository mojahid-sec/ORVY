import type { VocabularyDatasetImportItem } from '@/src/types/index.ts';

export const TECHNICAL_WORDS_PART_7: readonly VocabularyDatasetImportItem[] = [
  // --- Linux & Operating Systems (Command Suite) ---
  {
    headword: 'cd',
    pronunciation: '/siː diː/',
    difficulty: 'beginner',
    categorySlugs: ['linux_os'],
    tags: ['linux_command', 'navigation', 'terminal'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'verb',
        definition: 'Change directory; a command used in Unix and Linux shells to change the current working directory.',
        simpleDefinition: 'টার্মিনালে এক ফোল্ডার থেকে অন্য ফোল্ডারে প্রবেশ করার লিনাক্স কমান্ড।',
        banglaMeanings: ['সিডি কমান্ড', 'ডিরেক্টরি পরিবর্তন'],
        contextNote: 'Example: cd /var/log moves into the log directory.',
        synonyms: ['change folder'],
        antonyms: [],
        examples: [
          {
            sentence: 'Type cd documents in your terminal to switch into the documents folder.',
            banglaTranslation: 'ডকুমেন্টস ফোল্ডারে প্রবেশ করতে আপনার টার্মিনালে cd documents টাইপ করুন।',
          },
        ],
      },
    ],
  },
  {
    headword: 'mkdir',
    pronunciation: '/make diːr/',
    difficulty: 'beginner',
    categorySlugs: ['linux_os'],
    tags: ['linux_command', 'files', 'terminal'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'verb',
        definition: 'Make directory; a command used to create new directories or folders in Linux and macOS terminals.',
        simpleDefinition: 'টার্মিনাল থেকে নতুন ফোল্ডার বা ডিরেক্টরি তৈরির লিনাক্স কমান্ড।',
        banglaMeanings: ['মেকডির কমান্ড', 'নতুন ফোল্ডার তৈরি'],
        contextNote: 'Example: mkdir new_project creates a folder named new_project.',
        synonyms: ['create folder', 'new directory'],
        antonyms: ['rmdir'],
        examples: [
          {
            sentence: 'Run mkdir src to create a source code folder in your workspace.',
            banglaTranslation: 'আপনার ওয়ার্কস্পেসে সোর্স কোড ফোল্ডার তৈরি করতে mkdir src রান করুন।',
          },
        ],
      },
    ],
  },
  {
    headword: 'touch',
    pronunciation: '/tʌtʃ/',
    difficulty: 'beginner',
    categorySlugs: ['linux_os'],
    tags: ['linux_command', 'files', 'terminal'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'verb',
        definition: 'A command used to create empty files or update the access and modification timestamps of existing files.',
        simpleDefinition: 'টার্মিনাল থেকে নতুন খালি ফাইল তৈরি করার বা ফাইলের টাইমস্ট্যাম্প আপডেট করার কমান্ড।',
        banglaMeanings: ['টাচ কমান্ড', 'খালি ফাইল তৈরি'],
        contextNote: 'Example: touch index.js creates an empty JavaScript file.',
        synonyms: ['create empty file'],
        antonyms: ['rm'],
        examples: [
          {
            sentence: 'Use touch app.py to quickly create a new Python script file.',
            banglaTranslation: 'দ্রুত একটি নতুন পাইথন স্ক্রিপ্ট ফাইল তৈরি করতে touch app.py ব্যবহার করুন।',
          },
        ],
      },
    ],
  },
  {
    headword: 'cp',
    pronunciation: '/siː piː/',
    difficulty: 'beginner',
    categorySlugs: ['linux_os'],
    tags: ['linux_command', 'files', 'terminal'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'verb',
        definition: 'Copy; a command used to copy files and directories in Unix and Linux environments.',
        simpleDefinition: 'ফোল্ডার বা ফাইল কপি বা অনুলিপি করার লিনাক্স কমান্ড।',
        banglaMeanings: ['সিপি কমান্ড', 'ফাইল কপি করা'],
        contextNote: 'Example: cp file.txt backup.txt copies file.txt.',
        synonyms: ['duplicate file'],
        antonyms: ['mv'],
        examples: [
          {
            sentence: 'Always make a backup copy of your configuration files before editing using cp.',
            banglaTranslation: 'এডিট করার আগে cp ব্যবহার করে আপনার কনফিগারেশন ফাইলের একটি ব্যাকআপ কপি তৈরি রাখুন।',
          },
        ],
      },
    ],
  },
  {
    headword: 'mv',
    pronunciation: '/em viː/',
    difficulty: 'beginner',
    categorySlugs: ['linux_os'],
    tags: ['linux_command', 'files', 'terminal'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'verb',
        definition: 'Move; a command used to move files or directories from one location to another, or to rename them.',
        simpleDefinition: 'ফাইল বা ফোল্ডার স্থানান্তর করা অথবা নাম পরিবর্তনের লিনাক্স কমান্ড।',
        banglaMeanings: ['এমভি কমান্ড', 'ফাইল স্থানান্তর ও রিনেম'],
        contextNote: 'Example: mv old.txt new.txt renames the file.',
        synonyms: ['rename file', 'relocate file'],
        antonyms: ['cp'],
        examples: [
          {
            sentence: 'You can use the mv command to rename index.html to home.html.',
            banglaTranslation: 'index.html ফাইলের নাম বদলে home.html করতে আপনি mv কমান্ড ব্যবহার করতে পারেন।',
          },
        ],
      },
    ],
  },
  {
    headword: 'rm',
    pronunciation: '/ɑːr em/',
    difficulty: 'beginner',
    categorySlugs: ['linux_os'],
    tags: ['linux_command', 'files', 'terminal'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'verb',
        definition: 'Remove; a command used to delete files or directories from the filesystem.',
        simpleDefinition: 'ফাইল বা ডিরেক্টরি স্থায়ীভাবে মুছে ফেলার লিনাক্স কমান্ড।',
        banglaMeanings: ['আরএম কমান্ড', 'ফাইল ডিলিট করা'],
        contextNote: 'Use rm -rf with extreme caution to avoid deleting system files.',
        synonyms: ['delete file', 'erase'],
        antonyms: ['touch', 'mkdir'],
        examples: [
          {
            sentence: 'Be careful when running rm -rf as it permanently deletes files without confirmation.',
            banglaTranslation: 'rm -rf রান করার সময় সতর্ক থাকুন কারণ এটি কোনো নিশ্চিতকরণ ছাড়াই স্থায়ীভাবে ফাইল মুছে ফেলে।',
          },
        ],
      },
    ],
  },
  {
    headword: 'cat',
    pronunciation: '/kæt/',
    difficulty: 'beginner',
    categorySlugs: ['linux_os'],
    tags: ['linux_command', 'files', 'terminal'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'verb',
        definition: 'Concatenate; a command used to read, concatenate, and display text file contents in the terminal.',
        simpleDefinition: 'টার্মিনালে টেক্সট ফাইলের সম্পূর্ণ বিষয়বস্তু প্রদর্শন করার লিনাক্স কমান্ড।',
        banglaMeanings: ['ক্যাট কমান্ড', 'ফাইলের কন্টেন্ট দেখানো'],
        contextNote: 'Example: cat readme.txt displays readme file contents.',
        synonyms: ['display file', 'output text'],
        antonyms: [],
        examples: [
          {
            sentence: 'You can quickly inspect the contents of package.json using the cat command.',
            banglaTranslation: 'cat কমান্ড ব্যবহার করে আপনি দ্রুত package.json এর বিষয়বস্তু দেখতে পারেন।',
          },
        ],
      },
    ],
  },
  {
    headword: 'ps',
    pronunciation: '/piː es/',
    difficulty: 'intermediate',
    categorySlugs: ['linux_os'],
    tags: ['linux_command', 'processes', 'terminal'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'Process status; a command used to list currently running processes in Linux and Unix systems.',
        simpleDefinition: 'বর্তমানে কম্পিউটারে চলমান প্রসেস বা প্রোগ্রামগুলোর তালিকা প্রদর্শনকারী লিনাক্স কমান্ড।',
        banglaMeanings: ['পিএস কমান্ড', 'চলমান প্রসেস তালিকা'],
        contextNote: 'Use ps aux to view all running processes across all users.',
        synonyms: ['process list', 'task viewer'],
        antonyms: [],
        examples: [
          {
            sentence: 'System administrators use ps aux to check which background services are currently active.',
            banglaTranslation: 'সিস্টেম অ্যাডমিনিস্ট্রেটররা কোন ব্যাকগ্রাউন্ড সার্ভিস সক্রিয় আছে তা দেখতে ps aux ব্যবহার করেন।',
          },
        ],
      },
    ],
  },
  {
    headword: 'top',
    pronunciation: '/tɒp/',
    difficulty: 'intermediate',
    categorySlugs: ['linux_os'],
    tags: ['linux_command', 'monitoring', 'cpu', 'memory'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'verb',
        definition: 'Table of processes; a performance monitoring program that displays a dynamic real-time view of a running system.',
        simpleDefinition: 'সিস্টেমের সিপিইউ, র‌্যাম ব্যবহার এবং চলমান প্রসেসগুলোর রিয়েল-টাইম মনিটর করার কমান্ড।',
        banglaMeanings: ['টপ কমান্ড', 'রিয়েল-টাইম সিস্টেম মনিটর'],
        contextNote: 'Press q to exit the live monitoring view.',
        synonyms: ['system monitor', 'task manager'],
        antonyms: [],
        examples: [
          {
            sentence: 'Run top in your terminal to see which process is consuming excessive CPU power.',
            banglaTranslation: 'কোন প্রসেস অতিরিক্ত সিপিইউ ব্যবহার করছে তা দেখতে আপনার টার্মিনালে top রান করুন।',
          },
        ],
      },
    ],
  },
  {
    headword: 'ssh',
    pronunciation: '/es es ˈeɪtʃ/',
    difficulty: 'intermediate',
    categorySlugs: ['linux_os', 'networking', 'cybersecurity'],
    tags: ['ssh', 'remote', 'security'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'verb',
        definition: 'Secure Shell; a cryptographic network protocol for operating network services securely over an unsecured network.',
        simpleDefinition: 'নিরাপদ ক্রিপ্টোগ্রাফিক প্রটোকল যার মাধ্যমে রিমোট সার্ভারে লগইন ও কমান্ড চালানো যায়।',
        banglaMeanings: ['এসএসএইচ', 'নিরাপদ রিমোট সংযোগ'],
        contextNote: 'Standard port is 22.',
        synonyms: ['secure remote login', 'remote terminal'],
        antonyms: ['telnet'],
        examples: [
          {
            sentence: 'Developers connect to their cloud servers via ssh using public-private key authentication.',
            banglaTranslation: 'ডেভেলপাররা পাবলিক-প্রাইভেট কি প্রমাণীকরণ ব্যবহার করে ssh এর মাধ্যমে ক্লাউড সার্ভারে যুক্ত হন।',
          },
        ],
      },
    ],
  },
];
