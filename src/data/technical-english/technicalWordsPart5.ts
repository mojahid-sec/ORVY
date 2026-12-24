import type { VocabularyDatasetImportItem } from '@/src/types/index.ts';

export const TECHNICAL_WORDS_PART_5: readonly VocabularyDatasetImportItem[] = [
  // --- Web Development & Software Engineering ---
  {
    headword: 'DOM',
    pronunciation: '/diː əʊ ˈem/',
    difficulty: 'intermediate',
    categorySlugs: ['web_development'],
    tags: ['dom', 'javascript', 'html', 'browser'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'Document Object Model; a programming interface for web documents that represents the page so that programs can change the document structure, style, and content.',
        simpleDefinition: 'ব্রাউজারে থাকা এইচটিএমএল ডকুমেন্টের ট্রি-স্ট্রাকচার যা জাভাস্ক্রিপ্ট দ্বারা পরিবর্তন করা যায়।',
        banglaMeanings: ['ডিওএম', 'ডকুমেন্ট অবজেক্ট মডেল'],
        contextNote: 'Allows JavaScript to dynamically update webpage elements.',
        synonyms: ['document tree model', 'web object model'],
        antonyms: [],
        examples: [
          {
            sentence: 'JavaScript interacts with the DOM to update UI elements without reloading the page.',
            banglaTranslation: 'পেজ রিলোড না করেই ইউআই উপাদান আপডেট করতে জাভাস্ক্রিপ্ট ডিওএম-এর সাথে কাজ করে।',
          },
        ],
      },
    ],
  },
  {
    headword: 'Responsive Design',
    pronunciation: '/rɪˈspɒnsɪv dɪˈzaɪn/',
    difficulty: 'beginner',
    categorySlugs: ['web_development'],
    tags: ['css', 'ui', 'mobile_friendly'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'An approach to web page creation that makes rendered pages render well on a variety of devices and window or screen sizes.',
        simpleDefinition: 'ওয়েবসাইট ডিজাইন পদ্ধতি যার মাধ্যমে সাইটটি কম্পিউটার, ট্যাবলেট ও মোবাইল স্ক্রিনে সুন্দরভাবে প্রদর্শিত হয়।',
        banglaMeanings: ['রেসপন্সিভ ডিজাইন', 'মোবাইল-বান্ধব বিন্যাস'],
        contextNote: 'Utilizes CSS media queries and flexible grid layouts.',
        synonyms: ['adaptive web layout', 'fluid design'],
        antonyms: ['fixed layout'],
        examples: [
          {
            sentence: 'Responsive design ensures our website looks great on both smartphones and desktop monitors.',
            banglaTranslation: 'রেসপন্সিভ ডিজাইন আমাদের ওয়েবসাইটটি স্মার্টফোন এবং ডেস্কটপ মনিটর উভয় ক্ষেত্রেই সুন্দর দেখায় তা নিশ্চিত করে।',
          },
        ],
      },
    ],
  },
  {
    headword: 'CI/CD',
    pronunciation: '/siː aɪ slæʃ siː ˈdiː/',
    difficulty: 'advanced',
    categorySlugs: ['software_engineering'],
    tags: ['devops', 'cicd', 'automation', 'deployment'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'Continuous Integration and Continuous Deployment/Delivery; a method to frequently deliver apps to customers by introducing automation into the stages of app development.',
        simpleDefinition: 'সফটওয়্যার তৈরির প্রক্রিয়ায় কোড পরীক্ষা ও স্বয়ংক্রিয়ভাবে সার্ভারে স্থাপন করার আধুনিক অটোমেশন পদ্ধতি।',
        banglaMeanings: ['সিআই/সিডি', 'স্বয়ংক্রিয় সংযোজন ও মোতায়েন'],
        contextNote: 'Popular tools include GitHub Actions, GitLab CI, and Jenkins.',
        synonyms: ['continuous pipeline', 'automated delivery'],
        antonyms: ['manual deployment'],
        examples: [
          {
            sentence: 'Our CI/CD pipeline automatically runs unit tests and deploys code changes to production upon merging.',
            banglaTranslation: 'আমাদের সিআই/সিডি পাইপলাইন মার্জ করার সাথে সাথে স্বয়ংক্রিয়ভাবে ইউনিট টেস্ট চালায় এবং প্রোডাকশনে কোড মোতায়েন করে।',
          },
        ],
      },
    ],
  },
  {
    headword: 'Version Control',
    pronunciation: '/ˈvɜːrʒn kənˈtrəʊl/',
    difficulty: 'beginner',
    categorySlugs: ['software_engineering', 'web_development'],
    tags: ['git', 'github', 'version_control'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'Systems that record changes to a file or set of files over time so that you can recall specific versions later.',
        simpleDefinition: 'সফটওয়্যার কোডের বিভিন্ন সংস্করণ বা পরিবর্তন ট্র্যাক এবং সংরক্ষণ করার সিস্টেম (যেমন Git)।',
        banglaMeanings: ['ভার্সন কন্ট্রোল', 'সংস্করণ ব্যবস্থাপনা সিস্টেম'],
        contextNote: 'Git is the industry-standard distributed version control system.',
        synonyms: ['source control', 'revision control'],
        antonyms: [],
        examples: [
          {
            sentence: 'Version control allows multiple developers to collaborate on the same project without overwriting each other work.',
            banglaTranslation: 'ভার্সন কন্ট্রোল একাধিক ডেভেলপারকে একে অপরের কাজ মুছে না ফেলেই একই প্রকল্পে একসাথে কাজ করার সুযোগ দেয়।',
          },
        ],
      },
    ],
  },
  {
    headword: 'Microservices',
    pronunciation: '/ˈmaɪkrəʊˌsɜːrvɪsɪz/',
    difficulty: 'advanced',
    categorySlugs: ['software_engineering', 'web_development'],
    tags: ['architecture', 'microservices', 'backend'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'An architectural style that structures an application as a collection of services that are loosely coupled, deployable, and independently maintained.',
        simpleDefinition: 'বড় অ্যাপ্লিকেশনকে ছোট ছোট স্বাধীন ও পৃথক সেবায় ভাগ করে তৈরি করার সফটওয়্যার আর্কিটেকচার।',
        banglaMeanings: ['মাইক্রোসার্ভিস', 'ক্ষুদ্র স্বাধীন সেবা আর্কিটেকচার'],
        contextNote: 'Contrasts with traditional monolithic application architecture.',
        synonyms: ['distributed services architecture'],
        antonyms: ['monolith architecture'],
        examples: [
          {
            sentence: 'Netflix scales its streaming platform using thousands of independent microservices.',
            banglaTranslation: 'নেটফ্লিক্স হাজার হাজার স্বাধীন মাইক্রোসার্ভিস ব্যবহার করে তাদের স্ট্রিমিং প্ল্যাটফর্ম স্কেল করে।',
          },
        ],
      },
    ],
  },
  {
    headword: 'Design Pattern',
    pronunciation: '/dɪˈzaɪn ˈpætərn/',
    difficulty: 'advanced',
    categorySlugs: ['software_engineering'],
    tags: ['design_patterns', 'architecture', 'software_design'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'A general reusable solution to a commonly occurring problem within a given context in software design.',
        simpleDefinition: 'সফটওয়্যার ডিজাইনে সাধারণ সমস্যা সমাধানের পরীক্ষিত ও পুনরুৎপাদনযোগ্য আদর্শ নকশা বা পদ্ধতি।',
        banglaMeanings: ['ডিজাইন প্যাটার্ন', 'সফটওয়্যার নকশার আদর্শ নমুনা'],
        contextNote: 'Examples include Singleton, Factory, Observer, and Strategy patterns.',
        synonyms: ['architectural pattern', 'reusable design solution'],
        antonyms: [],
        examples: [
          {
            sentence: 'The Singleton design pattern ensures that a class has only one instance throughout application execution.',
            banglaTranslation: 'সিঙ্গেলটন ডিজাইন প্যাটার্ন নিশ্চিত করে যে পুরো অ্যাপ্লিকেশন চলাকালীন একটি ক্লাসের মাত্র একটি ইনস্ট্যান্স থাকবে।',
          },
        ],
      },
    ],
  },
];
