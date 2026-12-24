import type { VocabularyDatasetImportItem } from '@/src/types/index.ts';

export const TECHNICAL_WORDS_PART_2: readonly VocabularyDatasetImportItem[] = [
  // --- Networking English ---
  {
    headword: 'Router',
    pronunciation: '/ˈruːtər/',
    difficulty: 'beginner',
    categorySlugs: ['networking'],
    tags: ['networking', 'hardware', 'packets'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'A networking device that forwards data packets between computer networks.',
        simpleDefinition: 'নেটওয়ার্ক ডিভাইস যা বিভিন্ন কম্পিউটার নেটওয়ার্কের মধ্যে ডেটা প্যাকেট ফরোয়ার্ড বা পরিচালনা করে।',
        banglaMeanings: ['রাউটার', 'নেটওয়ার্ক সংযোগ যন্ত্র'],
        contextNote: 'Connects home networks to the internet.',
        synonyms: ['gateway device', 'packet forwarder'],
        antonyms: [],
        examples: [
          {
            sentence: 'The wireless router connects all office computers to the internet.',
            banglaTranslation: 'ওয়্যারলেস রাউটারটি অফিসের সমস্ত কম্পিউটারকে ইন্টারনেটের সাথে যুক্ত করে।',
          },
        ],
      },
    ],
  },
  {
    headword: 'IP Address',
    pronunciation: '/aɪ piː əˈdres/',
    difficulty: 'beginner',
    categorySlugs: ['networking'],
    tags: ['networking', 'protocol', 'address'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'Internet Protocol address; a numerical label assigned to each device connected to a computer network.',
        simpleDefinition: 'নেটওয়ার্কে সংযুক্ত প্রতিটি ডিভাইসের অনন্য শনাক্তকারী সংখ্যা বা ঠিকানা।',
        banglaMeanings: ['আইপি ঠিকানা', 'নেটওয়ার্ক অ্যাড্রেস'],
        contextNote: 'IPv4 uses 32-bit numbers while IPv6 uses 128-bit numbers.',
        synonyms: ['network address', 'host address'],
        antonyms: [],
        examples: [
          {
            sentence: 'Every device on the internet has a unique IP address.',
            banglaTranslation: 'ইন্টারনেটে যুক্ত প্রতিটি ডিভাইসের একটি অনন্য আইপি ঠিকানা থাকে।',
          },
        ],
      },
    ],
  },
  {
    headword: 'Firewall',
    pronunciation: '/ˈfaɪərwɔːl/',
    difficulty: 'intermediate',
    categorySlugs: ['networking', 'cybersecurity'],
    tags: ['security', 'network', 'filter'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'A network security system that monitors and controls incoming and outgoing network traffic based on predetermined security rules.',
        simpleDefinition: 'নিরাপত্তা নিয়ম মেনে নেটওয়ার্কের ভেতরে ও বাইরের ট্রাফিক পর্যবেক্ষণ ও নিয়ন্ত্রণকারী ব্যবস্থা।',
        banglaMeanings: ['ফায়ারওয়াল', 'নিরাপত্তা প্রাচীর'],
        contextNote: 'Can be hardware-based or software-based.',
        synonyms: ['network guard', 'security filter'],
        antonyms: [],
        examples: [
          {
            sentence: 'The system administrator configured the firewall to block unauthorized incoming connections.',
            banglaTranslation: 'সিস্টেম অ্যাডমিনিস্ট্রেটর অননুমোদিত ইনকামিং সংযোগ ব্লক করতে ফায়ারওয়াল কনফিগার করেছেন।',
          },
        ],
      },
    ],
  },
  {
    headword: 'DNS',
    pronunciation: '/diː en ˈes/',
    difficulty: 'intermediate',
    categorySlugs: ['networking'],
    tags: ['dns', 'domain', 'resolution'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'Domain Name System; the hierarchical decentralized naming system for computers, services, or other resources connected to the internet.',
        simpleDefinition: 'ডোমেইন নেম সিস্টেম যা মানুষের বোধগম্য ওয়েবসাইট নামকে আইপি ঠিকানায় রূপান্তর করে।',
        banglaMeanings: ['ডিএনএস', 'ডোমেইন নেম সিস্টেম'],
        contextNote: 'Translates google.com into numeric IP addresses.',
        synonyms: ['domain directory', 'name resolver'],
        antonyms: [],
        examples: [
          {
            sentence: 'When DNS servers fail, you cannot access websites by their domain names.',
            banglaTranslation: 'ডিএনএস সার্ভার কাজ না করলে আপনি ডোমেইন নাম দিয়ে ওয়েবসাইট ব্রাউজ করতে পারবেন না।',
          },
        ],
      },
    ],
  },

  // --- Linux & Operating Systems (Including essential commands) ---
  {
    headword: 'Kernel',
    pronunciation: '/ˈkɜːrnl/',
    difficulty: 'advanced',
    categorySlugs: ['linux_os', 'computer_fundamentals'],
    tags: ['kernel', 'os', 'core'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'The central core of an operating system that completely controls all tasks of the system.',
        simpleDefinition: 'অপারেটিং সিস্টেমের মূল অংশ যা হার্ডওয়্যার ও সফটওয়্যারের মধ্যে সরাসরি যোগাযোগ রক্ষা করে।',
        banglaMeanings: ['কার্নেল', 'অপারেটিং সিস্টেমের মূল'],
        contextNote: 'The Linux kernel manages CPU, memory, and device drivers.',
        synonyms: ['core system', 'os nucleus'],
        antonyms: ['user space'],
        examples: [
          {
            sentence: 'The Linux kernel is open-source and powers servers worldwide.',
            banglaTranslation: 'লিনাক্স কার্নেল ওপেন সোর্স এবং বিশ্বব্যাপী সার্ভার পরিচালনা করে।',
          },
        ],
      },
    ],
  },
  {
    headword: 'Shell',
    pronunciation: '/ʃel/',
    difficulty: 'intermediate',
    categorySlugs: ['linux_os'],
    tags: ['shell', 'terminal', 'cli'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'A computer program that exposes an operating system services to a user or other program, typically via a command-line interface.',
        simpleDefinition: 'ইউজার ইন্টারফেস প্রোগ্রাম যার মাধ্যমে কমান্ড লিখে অপারেটিং সিস্টেমকে নির্দেশ দেওয়া হয়।',
        banglaMeanings: ['শেল', 'কমান্ড ইন্টারপ্রেটার'],
        contextNote: 'Bash and Zsh are popular Unix shells.',
        synonyms: ['command interpreter', 'terminal shell'],
        antonyms: [],
        examples: [
          {
            sentence: 'Bash is the default interactive shell in many Linux distributions.',
            banglaTranslation: 'বেশিরভাগ লিনাক্স ডিস্ট্রিবিউশনে ব্যাশ হলো ডিফল্ট ইন্টারেক্টিভ শেল।',
          },
        ],
      },
    ],
  },
  {
    headword: 'pwd',
    pronunciation: '/piː dʌbəl-juː ˈdiː/',
    difficulty: 'beginner',
    categorySlugs: ['linux_os'],
    tags: ['linux_command', 'terminal', 'navigation'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'verb',
        definition: 'Print Working Directory; a Linux command that prints the full pathname of the current working directory.',
        simpleDefinition: 'বর্তমান কাজের ডিরেক্টরি বা ফোল্ডারের পূর্ণ পাথ প্রদর্শনকারী লিনাক্স কমান্ড।',
        banglaMeanings: ['পিডব্লিউডি কমান্ড', 'বর্তমান ডিরেক্টরি দেখানো'],
        contextNote: 'Example: pwd outputs /home/user/projects',
        synonyms: ['print directory'],
        antonyms: [],
        examples: [
          {
            sentence: 'Type pwd in the terminal to see which folder you are currently in.',
            banglaTranslation: 'বর্তমানে আপনি কোন ফোল্ডারে আছেন তা দেখতে টার্মিনালে pwd টাইপ করুন।',
          },
        ],
      },
    ],
  },
  {
    headword: 'ls',
    pronunciation: '/el es/',
    difficulty: 'beginner',
    categorySlugs: ['linux_os'],
    tags: ['linux_command', 'terminal', 'files'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'verb',
        definition: 'List directory contents; a Linux command to list files and folders in the current directory.',
        simpleDefinition: 'বর্তমান ফোল্ডারের ফাইল ও উপফোল্ডারের তালিকা প্রদর্শনকারী কমান্ড।',
        banglaMeanings: ['এলএস কমান্ড', 'ফাইল তালিকা দেখানো'],
        contextNote: 'Use ls -la for detailed file listing including hidden files.',
        synonyms: ['list files'],
        antonyms: [],
        examples: [
          {
            sentence: 'Run ls -la to view all hidden configuration files in your home directory.',
            banglaTranslation: 'আপনার হোম ডিরেক্টরির সমস্ত লুকানো কনফিগারেশন ফাইল দেখতে ls -la রান করুন।',
          },
        ],
      },
    ],
  },
  {
    headword: 'grep',
    pronunciation: '/ɡrep/',
    difficulty: 'intermediate',
    categorySlugs: ['linux_os'],
    tags: ['linux_command', 'search', 'text_processing'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'verb',
        definition: 'Global Regular Expression Print; a command-line utility for searching plain-text data sets for lines matching a regular expression.',
        simpleDefinition: 'ফাইল বা টেক্সটের ভেতর নির্দিষ্ট শব্দ বা প্যাটার্ন খুঁজে বের করার লিনাক্স কমান্ড।',
        banglaMeanings: ['গ্রেপ কমান্ড', 'টেক্সট অনুসন্ধান'],
        contextNote: 'Extensively used in log analysis and debugging.',
        synonyms: ['search text', 'pattern matcher'],
        antonyms: [],
        examples: [
          {
            sentence: 'Use grep "error" /var/log/syslog to find error messages in system logs.',
            banglaTranslation: 'সিস্টেম লগে ত্রুটির বার্তা খুঁজতে grep "error" /var/log/syslog ব্যবহার করুন।',
          },
        ],
      },
    ],
  },
  {
    headword: 'chmod',
    pronunciation: '/tʃæm ɒd/',
    difficulty: 'intermediate',
    categorySlugs: ['linux_os'],
    tags: ['linux_command', 'permissions', 'security'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'verb',
        definition: 'Change mode; a Linux command used to change the file permission bits of files and directories.',
        simpleDefinition: 'ফাইল বা ফোল্ডারের রিড, রাইট এবং এক্সিকিউট করার অনুমতি পরিবর্তনের লিনাক্স কমান্ড।',
        banglaMeanings: ['চমড কমান্ড', 'অনুমতি পরিবর্তন'],
        contextNote: 'Example: chmod +x script.sh makes a script executable.',
        synonyms: ['change permissions'],
        antonyms: [],
        examples: [
          {
            sentence: 'Run chmod +x script.sh to make the shell script executable.',
            banglaTranslation: 'শেল স্ক্রিপ্টটি চালানোর উপযোগী করতে chmod +x script.sh রান করুন।',
          },
        ],
      },
    ],
  },
  {
    headword: 'sudo',
    pronunciation: '/ˈsuːduː/',
    difficulty: 'beginner',
    categorySlugs: ['linux_os', 'cybersecurity'],
    tags: ['linux_command', 'admin', 'superuser'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'verb',
        definition: 'Superuser do; a program for Unix-like computer operating systems that allows users to run programs with the security privileges of another user (normally the system administrator).',
        simpleDefinition: 'সুপারইউজার বা অ্যাডমিনিস্ট্রেটর হিসেবে কমান্ড চালানোর লিনাক্স কমান্ড।',
        banglaMeanings: ['সুডো কমান্ড', 'অ্যাডমিন অধিকারে কাজ করা'],
        contextNote: 'Requires administrator password confirmation.',
        synonyms: ['run as admin', 'superuser execute'],
        antonyms: [],
        examples: [
          {
            sentence: 'You need sudo privileges to install software system-wide on Ubuntu.',
            banglaTranslation: 'উবুন্টুতে সিস্টেমব্যাপী সফটওয়্যার ইনস্টল করার জন্য আপনার সুডো অধিকার প্রয়োজন।',
          },
        ],
      },
    ],
  },

  // --- Cybersecurity English ---
  {
    headword: 'Encryption',
    pronunciation: '/ɪnˈkrɪpʃn/',
    difficulty: 'intermediate',
    categorySlugs: ['cybersecurity'],
    tags: ['security', 'cryptography', 'privacy'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'The process of converting readable data into unreadable ciphertext to prevent unauthorized access.',
        simpleDefinition: 'অননুমোদিত অ্যাক্সেস রোধ করতে পঠনযোগ্য ডেটাকে গাণিতিক কোডের মাধ্যমে অপঠনযোগ্য রূপান্তর করার প্রক্রিয়া।',
        banglaMeanings: ['এনক্রিপশন', 'গোপন কোডে রূপান্তর'],
        contextNote: 'HTTPS uses SSL/TLS encryption for web browsing security.',
        synonyms: ['ciphering', 'data encoding'],
        antonyms: ['decryption'],
        examples: [
          {
            sentence: 'End-to-end encryption ensures that messages can only be read by the sender and recipient.',
            banglaTranslation: 'এন্ড-টু-এন্ড এনক্রিপশন নিশ্চিত করে যে বার্তা কেবল প্রেরক ও প্রাপকই পড়তে পারে।',
          },
        ],
      },
    ],
  },
  {
    headword: 'Phishing',
    pronunciation: '/ˈfɪʃɪŋ/',
    difficulty: 'beginner',
    categorySlugs: ['cybersecurity'],
    tags: ['security', 'scam', 'social_engineering'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'The fraudulent practice of sending emails or messages purporting to be from reputable companies in order to induce individuals to reveal personal information.',
        simpleDefinition: 'বিশ্বস্ত প্রতিষ্ঠান সেজে প্রতারণার মাধ্যমে ব্যবহারকারীর পাসওয়ার্ড বা ব্যক্তিগত তথ্য হাতিয়ে নেওয়ার সাইবার অপরাধ।',
        banglaMeanings: ['ফিশিং', 'প্রতারণামূলক তথ্য চুরি'],
        contextNote: 'A common form of social engineering attack.',
        synonyms: ['credential harvesting scam', 'online fraud'],
        antonyms: [],
        examples: [
          {
            sentence: 'Never click on suspicious email links to avoid falling victim to phishing attacks.',
            banglaTranslation: 'ফিশিং আক্রমণ থেকে বাঁচতে কখনো সন্দেহজনক ইমেইল লিংকে ক্লিক করবেন না।',
          },
        ],
      },
    ],
  },
  {
    headword: 'Vulnerability',
    pronunciation: '/ˌvʌlnərəˈbɪləti/',
    difficulty: 'intermediate',
    categorySlugs: ['cybersecurity', 'software_engineering'],
    tags: ['security', 'bug', 'flaw'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'A weakness in an information system, security procedure, internal controls, or implementation that can be exploited by a threat actor.',
        simpleDefinition: 'সিস্টেমের সফটওয়্যার বা কোডে থাকা দুর্বলতা বা ত্রুটি যা হ্যাকাররা কাজে লাগাতে পারে।',
        banglaMeanings: ['ভালনারেবিলিটি', 'সিস্টেমের দুর্বলতা', 'ত্রুটি'],
        contextNote: 'Patches and security updates fix known vulnerabilities.',
        synonyms: ['security flaw', 'weakness', 'bug'],
        antonyms: ['security', 'robustness'],
        examples: [
          {
            sentence: 'Security researchers discovered a critical vulnerability in the software library.',
            banglaTranslation: 'নিরাপত্তা গবেষকরা সফটওয়্যার লাইব্রেরিতে একটি মারাত্মক দুর্বলতা আবিষ্কার করেছেন।',
          },
        ],
      },
    ],
  },

  // --- Database & Data Management ---
  {
    headword: 'SQL',
    pronunciation: '/ˌes kjuː ˈel/',
    difficulty: 'beginner',
    categorySlugs: ['database'],
    tags: ['sql', 'database', 'query'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'Structured Query Language; a domain-specific language used in programming and designed for managing data held in a relational database management system.',
        simpleDefinition: 'রিলেশনাল ডাটাবেস পরিচালনা ও অনুসন্ধানের জন্য ব্যবহৃত প্রমিত প্রোগ্রামিং ভাষা।',
        banglaMeanings: ['এসকিউএল', 'স্ট্রাকচারড কোয়েরি ল্যাঙ্গুয়েজ'],
        contextNote: 'Used with PostgreSQL, MySQL, SQLite, and SQL Server.',
        synonyms: ['database query language'],
        antonyms: [],
        examples: [
          {
            sentence: 'You can use SQL SELECT statements to retrieve specific records from the database.',
            banglaTranslation: 'ডাটাবেস থেকে নির্দিষ্ট রেকর্ড আনতে আপনি SQL SELECT স্টেটমেন্ট ব্যবহার করতে পারেন।',
          },
        ],
      },
    ],
  },
  {
    headword: 'Primary Key',
    pronunciation: '/ˈpraɪməri kiː/',
    difficulty: 'intermediate',
    categorySlugs: ['database'],
    tags: ['database', 'rdbms', 'key'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'A field in a relational table that uniquely identifies each record or row in that table.',
        simpleDefinition: 'ডাটাবেস টেবিলের এমন একটি কলাম যা প্রতিটি রেকর্ডকে অনন্যভাবে চিহ্নিত করে।',
        banglaMeanings: ['প্রাইমারি কি', 'প্রধান অনন্য চাবি'],
        contextNote: 'Cannot contain NULL values and must contain unique values.',
        synonyms: ['unique identifier', 'record key'],
        antonyms: ['foreign key'],
        examples: [
          {
            sentence: 'The user_id column serves as the primary key in the users table.',
            banglaTranslation: 'user_id কলামটি users টেবিলে প্রাইমারি কি হিসেবে কাজ করে।',
          },
        ],
      },
    ],
  },
  {
    headword: 'Normalization',
    pronunciation: '/ˌnɔːrməlaɪˈzeɪʃn/',
    difficulty: 'advanced',
    categorySlugs: ['database'],
    tags: ['database', 'schema', 'design'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'The process of structuring a relational database in accordance with a series of normal forms in order to reduce data redundancy and improve data integrity.',
        simpleDefinition: 'ডাটাবেসের অপ্রয়োজনীয় পুনরাবৃত্তি কমানো এবং ডেটার সঠিকতা নিশ্চিত করার জন্য টেবিল ডিজাইন করার পদ্ধতি।',
        banglaMeanings: ['নর্মালাইজেশন', 'ডাটাবেস সাজানোর পদ্ধতি'],
        contextNote: 'Common normal forms include 1NF, 2NF, and 3NF.',
        synonyms: ['data optimization', 'schema structuring'],
        antonyms: ['denormalization'],
        examples: [
          {
            sentence: 'Database normalization eliminates data redundancy and prevents update anomalies.',
            banglaTranslation: 'ডাটাবেস নর্মালাইজেশন তথ্যের পুনরাবৃত্তি দূর করে এবং আপডেটজনিত অসঙ্গতি রোধ করে।',
          },
        ],
      },
    ],
  },

  // --- Software Engineering & AI ---
  {
    headword: 'Refactoring',
    pronunciation: '/riːˈfæktərɪŋ/',
    difficulty: 'intermediate',
    categorySlugs: ['software_engineering'],
    tags: ['clean_code', 'maintenance', 'refactor'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'The process of restructuring existing computer code without changing its external behavior to improve readability and reduce complexity.',
        simpleDefinition: 'বাহ্যিক কার্যকারিতা অপরিবর্তিত রেখে কোডের পঠনযোগ্যতা ও মান উন্নত করার জন্য কোড পুনর্গঠন করা।',
        banglaMeanings: ['রিফ্যাক্টরিং', 'কোড পুনর্গঠন'],
        contextNote: 'Essential for maintaining large software codebases over time.',
        synonyms: ['code cleanup', 'code restructuring'],
        antonyms: [],
        examples: [
          {
            sentence: 'Refactoring messy functions makes the codebase much easier to test and maintain.',
            banglaTranslation: 'অগোছালো ফাংশনগুলো রিফ্যাক্টরিং করলে কোডবেস পরীক্ষা ও রক্ষণাবেক্ষণ করা অনেক সহজ হয়।',
          },
        ],
      },
    ],
  },
  {
    headword: 'Machine Learning',
    pronunciation: '/məˈʃiːn ˈlɜːrnɪŋ/',
    difficulty: 'intermediate',
    categorySlugs: ['ai_modern_tech', 'programming_fundamentals'],
    tags: ['ai', 'ml', 'algorithms'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'A branch of artificial intelligence focused on building applications that learn from data and improve their accuracy over time without being explicitly programmed.',
        simpleDefinition: 'কৃত্রিম বুদ্ধিমত্তার শাখা যা ডেটা থেকে শিখে নিজে নিজে সিদ্ধান্ত নিতে সক্ষম।',
        banglaMeanings: ['মেশিন লার্নিং', 'স্বয়ংক্রিয় শিখন পদ্ধতি'],
        contextNote: 'Subfield of AI used in recommendation systems, image recognition, and predictive analytics.',
        synonyms: ['predictive modeling', 'statistical learning'],
        antonyms: [],
        examples: [
          {
            sentence: 'Machine learning algorithms analyze massive datasets to predict user preferences.',
            banglaTranslation: 'মেশিন লার্নিং অ্যালগরিদমগুলো ইউজারের পছন্দ অনুমান করতে বিশাল ডেটাসেট বিশ্লেষণ করে।',
          },
        ],
      },
    ],
  },
  {
    headword: 'Docker',
    pronunciation: '/ˈdɒkər/',
    difficulty: 'intermediate',
    categorySlugs: ['ai_modern_tech', 'software_engineering', 'linux_os'],
    tags: ['docker', 'containers', 'devops'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'A set of platform as a service products that use OS-level virtualization to deliver software in packages called containers.',
        simpleDefinition: 'সফটওয়্যারকে কন্টেইনারে প্যাক করে যেকোনো অপারেটিং সিস্টেমে সহজে চালানোর জনপ্রিয় টুল।',
        banglaMeanings: ['ডকার', 'কন্টেইনার প্রযুক্তি'],
        contextNote: 'Ensures applications run identically across development, testing, and production.',
        synonyms: ['container platform', 'virtualization tool'],
        antonyms: [],
        examples: [
          {
            sentence: 'We use Docker containers to deploy our web app consistently across cloud servers.',
            banglaTranslation: 'ক্লাউড সার্ভারে আমাদের ওয়েব অ্যাপ ধারাবাহিকভাবে মোতায়েন করতে আমরা ডকার কন্টেইনার ব্যবহার করি।',
          },
        ],
      },
    ],
  },

  // --- Multi-Meaning Technical Words ---
  {
    headword: 'Class',
    pronunciation: '/klæs/',
    difficulty: 'beginner',
    categorySlugs: ['multi_meaning_words', 'programming_fundamentals'],
    tags: ['oop', 'programming', 'multi_meaning'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'In general English, a group of students. In object-oriented programming, an extensible blueprint or template for creating objects.',
        simpleDefinition: 'সাধারণ অর্থে শ্রেণি বা শিক্ষা কক্ষ। প্রোগ্রামিংয়ে অবজেক্ট তৈরির ব্লুপ্রিন্ট বা টেমপ্লেট।',
        banglaMeanings: ['ক্লাস', 'প্রোগ্রামিং ক্লাস (ব্লুপ্রিন্ট)', 'শ্রেণি'],
        contextNote: 'Essential concept in Python, Java, C++, and TypeScript.',
        synonyms: ['blueprint', 'template', 'category'],
        antonyms: [],
        examples: [
          {
            sentence: 'In object-oriented programming, a class defines the properties and methods of objects.',
            banglaTranslation: 'অবজেক্ট-অরিয়েন্টেড প্রোগ্রামিংয়ে একটি ক্লাস অবজেক্টের বৈশিষ্ট্য এবং পদ্ধতি সংজ্ঞায়িত করে।',
          },
          {
            sentence: 'All students in the computer science class submitted their assignments.',
            banglaTranslation: 'কম্পিউটার সায়েন্স ক্লাসের সব শিক্ষার্থী তাদের অ্যাসাইনমেন্ট জমা দিয়েছে।',
          },
        ],
      },
    ],
  },
  {
    headword: 'Object',
    pronunciation: '/ˈɒbdʒɪkt/',
    difficulty: 'beginner',
    categorySlugs: ['multi_meaning_words', 'programming_fundamentals'],
    tags: ['oop', 'programming', 'multi_meaning'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'In general English, a physical item. In programming, an instance of a class containing data and behavior.',
        simpleDefinition: 'সাধারণ অর্থে বস্তু। প্রোগ্রামিংয়ে ডেটা এবং ফাংশন ধারণকারী ক্লাসের একটি ইনস্ট্যান্স।',
        banglaMeanings: ['অবজেক্ট', 'বস্তু', 'প্রোগ্রামিং ইনস্ট্যান্স'],
        contextNote: 'Core pillar of OOP (Object-Oriented Programming).',
        synonyms: ['instance', 'entity', 'item'],
        antonyms: [],
        examples: [
          {
            sentence: 'An object is created from a class blueprint in JavaScript.',
            banglaTranslation: 'জাভাস্ক্রিপ্টে একটি ক্লাস ব্লুপ্রিন্ট থেকে একটি অবজেক্ট তৈরি করা হয়।',
          },
        ],
      },
    ],
  },
  {
    headword: 'Function',
    pronunciation: '/ˈfʌŋkʃn/',
    difficulty: 'beginner',
    categorySlugs: ['multi_meaning_words', 'programming_fundamentals'],
    tags: ['function', 'programming', 'multi_meaning'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'In general English, a purpose or role. In programming, a self-contained block of code that performs a specific task.',
        simpleDefinition: 'সাধারণ অর্থে কাজ বা কার্যকারিতা। প্রোগ্রামিংয়ে নির্দিষ্ট কাজ সম্পন্ন করার জন্য কোডের ব্লক।',
        banglaMeanings: ['ফাংশন', 'কার্যপদ্ধতি', 'নির্দিষ্ট কাজের কোড'],
        contextNote: 'Can accept parameters and return values.',
        synonyms: ['routine', 'subroutine', 'method', 'procedure'],
        antonyms: [],
        examples: [
          {
            sentence: 'This Python function calculates the sum of two numbers.',
            banglaTranslation: 'এই পাইথন ফাংশনটি দুটি সংখ্যার যোগফল হিসাব করে।',
          },
          {
            sentence: 'The primary function of a keyboard is data entry.',
            banglaTranslation: 'কিবোর্ডের মূল কাজ হলো ডেটা ইনপুট দেওয়া।',
          },
        ],
      },
    ],
  },
  {
    headword: 'Memory',
    pronunciation: '/ˈmeməri/',
    difficulty: 'beginner',
    categorySlugs: ['multi_meaning_words', 'computer_fundamentals'],
    tags: ['memory', 'hardware', 'multi_meaning'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'In general English, human recollection. In computing, electronic hardware components (like RAM) that store data and instructions.',
        simpleDefinition: 'সাধারণ অর্থে স্মৃতি বা স্মরণশক্তি। কম্পিউটারে তথ্য সংরক্ষণের হার্ডওয়্যার যেমন র‌্যাম।',
        banglaMeanings: ['মেমোরি', 'স্মৃতিশক্তি', 'তথ্য সংরক্ষণের স্থান'],
        contextNote: 'Crucial for software performance and execution.',
        synonyms: ['storage', 'RAM', 'recall'],
        antonyms: [],
        examples: [
          {
            sentence: 'The application ran out of memory while loading large images.',
            banglaTranslation: 'বড় ছবি লোড করার সময় অ্যাপ্লিকেশনটির মেমোরি শেষ হয়ে গিয়েছিল।',
          },
        ],
      },
    ],
  },
  {
    headword: 'Thread',
    pronunciation: '/θred/',
    difficulty: 'advanced',
    categorySlugs: ['multi_meaning_words', 'software_engineering'],
    tags: ['multithreading', 'concurrency', 'multi_meaning'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'In general English, a thin cord. In computing, the smallest sequence of programmed instructions that can be managed independently by a scheduler.',
        simpleDefinition: 'সাধারণ অর্থে সুতা। কম্পিউটারে প্রসেসরের কাজের সবচেয়ে ছোট ধারা বা এক্সিকিউশন থ্রেড।',
        banglaMeanings: ['থ্রেড', 'এক্সিকিউশন ধারা'],
        contextNote: 'Multithreading allows programs to perform multiple tasks concurrently.',
        synonyms: ['execution thread', 'process line'],
        antonyms: [],
        examples: [
          {
            sentence: 'Multithreading allows the background worker thread to download files without freezing the user interface.',
            banglaTranslation: 'মাল্টিথ্রেডিং ব্যাকগ্রাউন্ড ওয়ার্কার থ্রেডকে ইউজার ইন্টারফেস ব্লক না করেই ফাইল ডাউনলোড করতে দেয়।',
          },
        ],
      },
    ],
  },
  {
    headword: 'Port',
    pronunciation: '/pɔːrt/',
    difficulty: 'intermediate',
    categorySlugs: ['multi_meaning_words', 'networking'],
    tags: ['port', 'networking', 'multi_meaning'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'In general English, a harbor for ships. In networking, a virtual communication endpoint identified by a number (e.g. port 80 for HTTP).',
        simpleDefinition: 'সাধারণ অর্থে সমুদ্রবন্দর। নেটওয়ার্কে নির্দিষ্ট যোগাযোগের জন্য ভার্চুয়াল পোর্ট বা সংখ্যা।',
        banglaMeanings: ['পোর্ট', 'যোগাযোগের পথ', 'সমুদ্রবন্দর'],
        contextNote: 'Standard web traffic uses port 80 (HTTP) and port 443 (HTTPS).',
        synonyms: ['communication endpoint', 'socket port'],
        antonyms: [],
        examples: [
          {
            sentence: 'Node.js web servers typically listen for incoming connections on port 3000.',
            banglaTranslation: 'Node.js ওয়েব সার্ভারগুলো সাধারণত ৩০০০ পোর্টে ইনকামিং সংযোগের জন্য অপেক্ষা করে।',
          },
        ],
      },
    ],
  },
  {
    headword: 'Host',
    pronunciation: '/həʊst/',
    difficulty: 'intermediate',
    categorySlugs: ['multi_meaning_words', 'networking', 'web_development'],
    tags: ['host', 'server', 'multi_meaning'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'In general English, someone who receives guests. In computing, a computer or server connected to a network that provides services to other computers.',
        simpleDefinition: 'সাধারণ অর্থে অতিথি আপ্যায়নকারী। নেটওয়ার্কে সংযুক্ত কম্পিউটার বা সার্ভার যা অন্যকে সেবা দেয়।',
        banglaMeanings: ['হোস্ট', 'সার্ভার কম্পিউটার'],
        contextNote: 'Web hosting allows websites to be accessed via the internet.',
        synonyms: ['server', 'node', 'network host'],
        antonyms: ['client'],
        examples: [
          {
            sentence: 'We host our React web application on a secure cloud server.',
            banglaTranslation: 'আমরা আমাদের রিয়েক্ট ওয়েব অ্যাপ্লিকেশনটি একটি সুরক্ষিত ক্লাউড সার্ভারে হোস্ট করি।',
          },
        ],
      },
    ],
  },
  {
    headword: 'Root',
    pronunciation: '/ruːt/',
    difficulty: 'beginner',
    categorySlugs: ['multi_meaning_words', 'linux_os'],
    tags: ['root', 'linux', 'multi_meaning'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'In botany, plant roots. In Linux and Unix, the top-level directory (/) or the superuser account with unrestricted administrative privileges.',
        simpleDefinition: 'উদ্ভিদের শিকড়। লিনাক্সে মূল ডিরেক্টরি (/) অথবা সর্বোচ্চ প্রশাসনিক ক্ষমতা সম্পন্ন সুপারইউজার অ্যাকাউন্ট।',
        banglaMeanings: ['রুট', 'মূল ডিরেক্টরি', 'সুপারইউজার অ্যাকাউন্ট', 'শিকড়'],
        contextNote: 'The root user has full permissions to modify the entire operating system.',
        synonyms: ['administrator', 'base directory', 'top level'],
        antonyms: ['subdirectory', 'regular user'],
        examples: [
          {
            sentence: 'You need root permissions to modify system configuration files in Linux.',
            banglaTranslation: 'লিনাক্সে সিস্টেম কনফিগারেশন ফাইল পরিবর্তন করার জন্য আপনার রুট অনুমতি প্রয়োজন।',
          },
        ],
      },
    ],
  },
];
