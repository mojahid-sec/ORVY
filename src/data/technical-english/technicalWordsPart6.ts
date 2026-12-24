import type { VocabularyDatasetImportItem } from '@/src/types/index.ts';

export const TECHNICAL_WORDS_PART_6: readonly VocabularyDatasetImportItem[] = [
  // --- Networking & Cloud Computing ---
  {
    headword: 'Subnet Mask',
    pronunciation: '/ˈsʌbnet mɑːsk/',
    difficulty: 'intermediate',
    categorySlugs: ['networking'],
    tags: ['subnet', 'tcpip', 'ip_address'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'A 32-bit number used by computer to divide an IP address into networks and host parts.',
        simpleDefinition: 'আইপি ঠিকানাকে নেটওয়ার্ক আইডি এবং হোস্ট আইডিতে বিভক্ত করতে ব্যবহৃত ৩২-বিট সংখ্যা।',
        banglaMeanings: ['সাবনেট মাস্ক', 'নেটওয়ার্ক বিভাজক মাস্ক'],
        contextNote: 'Example: 255.255.255.0 for standard class C local networks.',
        synonyms: ['network mask', 'address mask'],
        antonyms: [],
        examples: [
          {
            sentence: 'The subnet mask determines which portion of the IP address identifies the local network.',
            banglaTranslation: 'সাবনেট মাস্ক নির্ধারণ করে আইপি ঠিকানার কোন অংশটি স্থানীয় নেটওয়ার্ক নির্দেশ করে।',
          },
        ],
      },
    ],
  },
  {
    headword: 'OSI Model',
    pronunciation: '/ˌəʊ es ˈaɪ ˈmɒdl/',
    difficulty: 'advanced',
    categorySlugs: ['networking'],
    tags: ['osi', 'networking', 'layers'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'Open Systems Interconnection model; a conceptual model that partitions computer networking systems into 7 abstraction layers.',
        simpleDefinition: 'কম্পিউটার নেটওয়ার্কিং ব্যবস্থাকে ৭টি স্তরে বিভক্ত করে ব্যাখ্যা করার আদর্শ ধারণাগত মডেল।',
        banglaMeanings: ['ওএসআই মডেল', '৭ স্তরের নেটওয়ার্ক মডেল'],
        contextNote: 'Layers range from Physical layer (Layer 1) to Application layer (Layer 7).',
        synonyms: ['seven-layer network model'],
        antonyms: [],
        examples: [
          {
            sentence: 'HTTP operates at the Application layer (Layer 7) of the OSI model.',
            banglaTranslation: 'এইচটিটিপি ওএসআই মডেলের অ্যাপ্লিকেশন লেয়ার বা ৭ নম্বর স্তরে কাজ করে।',
          },
        ],
      },
    ],
  },
  {
    headword: 'VPN',
    pronunciation: '/viː piː ˈen/',
    difficulty: 'beginner',
    categorySlugs: ['networking', 'cybersecurity'],
    tags: ['vpn', 'security', 'tunneling', 'privacy'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'Virtual Private Network; extends a private network across a public network and enables users to send and receive data securely.',
        simpleDefinition: 'পাবলিক ইন্টারনেটের উপর দিয়ে সুরক্ষিত ও এনক্রিপ্ট করা টানেল তৈরি করে নিরাপদ যোগাযোগের মাধ্যম।',
        banglaMeanings: ['ভিপিএন', 'ভার্চুয়াল প্রাইভেট নেটওয়ার্ক'],
        contextNote: 'Hides user IP address and encrypts web browsing traffic.',
        synonyms: ['secure tunnel', 'private network proxy'],
        antonyms: ['public unencrypted connection'],
        examples: [
          {
            sentence: 'Remote employees use a corporate VPN to access internal company servers securely.',
            banglaTranslation: 'দূরবর্তী কর্মীরা কোম্পানির অভ্যন্তরীণ সার্ভারে নিরাপদে প্রবেশ করতে কর্পোরেট ভিপিএন ব্যবহার করেন।',
          },
        ],
      },
    ],
  },
  {
    headword: 'Cloud Computing',
    pronunciation: '/klaʊd kəmˈpjuːtɪŋ/',
    difficulty: 'beginner',
    categorySlugs: ['ai_modern_tech', 'software_engineering', 'networking'],
    tags: ['cloud', 'aws', 'servers', 'virtualization'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'The on-demand delivery of computer system resources over the internet, including data storage, servers, databases, and networking.',
        simpleDefinition: 'ইন্টারনেটের মাধ্যমে সার্ভার, স্টোরেজ ও কম্পিউটিং রিসোর্স অন-ডিমান্ড ভাড়া বা ব্যবহার করার প্রযুক্তি।',
        banglaMeanings: ['ক্লাউড কম্পিউটিং', 'মেঘভিত্তিক পরিগণনা সেবা'],
        contextNote: 'Major providers include AWS, Microsoft Azure, and Google Cloud Platform.',
        synonyms: ['on-demand hosting', 'remote server computing'],
        antonyms: ['on-premise server'],
        examples: [
          {
            sentence: 'Cloud computing allows startups to scale their infrastructure globally without buying physical servers.',
            banglaTranslation: 'ক্লাউড কম্পিউটিং স্টার্টআপগুলোকে শারীরিক সার্ভার না কিনে বিশ্বব্যাপী তাদের পরিকাঠামো স্কেল করার সুযোগ দেয়।',
          },
        ],
      },
    ],
  },
  {
    headword: 'Kubernetes',
    pronunciation: '/ˌkuːbərˈnetiːz/',
    difficulty: 'advanced',
    categorySlugs: ['ai_modern_tech', 'software_engineering', 'linux_os'],
    tags: ['k8s', 'containers', 'devops', 'orchestration'],
    verificationStatus: 'verified',
    meanings: [
      {
        partOfSpeech: 'noun',
        definition: 'An open-source container orchestration system for automating computer application deployment, scaling, and management.',
        simpleDefinition: 'ডকার কন্টেইনারগুলোকে স্বয়ংক্রিয়ভাবে পরিচালনা, স্কেল ও মোতায়েন করার জনপ্রিয় ওপেন সোর্স টুল।',
        banglaMeanings: ['কুবারনেটিস', 'কন্টেইনার অর্কেস্ট্রেশন সিস্টেম'],
        contextNote: 'Often referred to as K8s.',
        synonyms: ['k8s', 'container orchestrator'],
        antonyms: [],
        examples: [
          {
            sentence: 'Kubernetes manages hundreds of microservice containers across cluster servers automatically.',
            banglaTranslation: 'কুবারনেটিস ক্লাস্টার সার্ভার জুড়ে শত শত মাইক্রোসার্ভিস কন্টেইনার স্বয়ংক্রিয়ভাবে পরিচালনা করে।',
          },
        ],
      },
    ],
  },
];
