import { Layers } from 'lucide-react';
import { PronunciationButton } from '@/src/components/index.ts';
import type { TechnicalUiLanguage } from '../hooks/useTechnicalWorkspace.ts';

interface TechnicalMultiMeaningSectionProps {
  uiLanguage: TechnicalUiLanguage;
}

export function TechnicalMultiMeaningSection({ uiLanguage }: TechnicalMultiMeaningSectionProps) {
  const isBn = uiLanguage === 'bn';

  const multiMeaningItems = [
    {
      word: 'Class',
      general: isBn ? 'শ্রেণি বা ছাত্র-ছাত্রীদের দল।' : 'A group of students or categories in general usage.',
      technical: isBn ? 'অবজেক্ট-অরিয়েন্টেড প্রোগ্রামিংয়ে অবজেক্ট তৈরির ব্লুপ্রিন্ট বা টেমপ্লেট।' : 'In OOP, a blueprint or template for creating objects with defined properties and methods.',
    },
    {
      word: 'Object',
      general: isBn ? 'ভৌত বস্তু বা কোনো জিনিস।' : 'A physical item or tangible thing.',
      technical: isBn ? 'প্রোগ্রামিংয়ে ডেটা ও মেথড ধারণকারী ক্লাসের একটি ইনস্ট্যান্স।' : 'In programming, an instance of a class containing variables and functions.',
    },
    {
      word: 'Function',
      general: isBn ? 'কোনো কিছুর উদ্দেশ্য বা কাজ।' : 'A purpose, role, or duty of something.',
      technical: isBn ? 'নির্দিষ্ট কাজ সম্পন্ন করার জন্য কোডের স্বনির্ভর ব্লক।' : 'A self-contained block of code that performs a specific computation and returns a result.',
    },
    {
      word: 'Memory',
      general: isBn ? 'মানুষের স্মরণশক্তি বা স্মৃতি।' : 'Human recollection and mental recall capacity.',
      technical: isBn ? 'কম্পিউটারের হার্ডওয়্যার যেমন র‌্যাম যা ডেটা ও প্রোগ্রাম সংরক্ষণ করে।' : 'Electronic hardware components (like RAM) that store active instructions and data.',
    },
    {
      word: 'Thread',
      general: isBn ? 'সুতা বা কাপড়ের তন্তু।' : 'A thin cord of cotton or silk.',
      technical: isBn ? 'প্রসেসরের কাজের সবচেয়ে ছোট ধারা যা স্বাধীনভাবে চলতে পারে।' : 'The smallest sequence of programmed instructions managed independently by a scheduler.',
    },
    {
      word: 'Port',
      general: isBn ? 'জাহাজ ভেড়ার সমুদ্রবন্দর।' : 'A harbor where ships dock for loading and unloading.',
      technical: isBn ? 'নেটওয়ার্কে ভার্চুয়াল যোগাযোগের প্রান্তবিন্দু যা নম্বরের মাধ্যমে চিহ্নিত হয়।' : 'A virtual communication endpoint identified by a port number (e.g., port 80 for HTTP).',
    },
    {
      word: 'Host',
      general: isBn ? 'অতিথি আপ্যায়নকারী বা আয়োজক।' : 'Someone who receives guests or organizes an event.',
      technical: isBn ? 'নেটওয়ার্কে সংযুক্ত কম্পিউটার বা সার্ভার যা অন্যকে সেবা বা ওয়েবসাইট সরবরাহ করে।' : 'A server or computer on a network providing services to other clients.',
    },
    {
      word: 'Root',
      general: isBn ? 'উদ্ভিদের শিকড় বা মূল।' : 'The underground part of a plant.',
      technical: isBn ? 'লিনাক্সে সর্বোচ্চ প্রশাসনিক অ্যাকাউন্ট (superuser) অথবা মূল ডিরেক্টরি (/).' : 'In Linux, the superuser account with full privileges or the top-level directory (/).',
    },
  ];

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111821]">
        <div className="flex items-center gap-2">
          <Layers className="h-5 w-5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
            {isBn ? 'গুরুত্বপূর্ণ বহু-অর্থবোধক টেকনিক্যাল শব্দ' : 'Important Multi-Meaning Technical Words'}
          </h2>
        </div>
        <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">
          {isBn
            ? 'যে শব্দগুলোর সাধারণ ইংরেজি অর্থ এবং প্রযুক্তিগত (প্রোগ্রামিং বা নেটওয়ার্কিং) অর্থে বড় পার্থক্য রয়েছে।'
            : 'Words that have distinct general English definitions versus specialized computer science and IT meanings.'}
        </p>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {multiMeaningItems.map((item) => (
            <article
              key={item.word}
              className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/50"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
                  {item.word}
                </h3>
                <PronunciationButton word={item.word} compact />
              </div>

              <div className="mt-3 space-y-2 text-xs">
                <div className="rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-700 dark:bg-[#111821]">
                  <span className="font-semibold text-slate-500 dark:text-slate-400">
                    {isBn ? 'সাধারণ ইংরেজি অর্থ: ' : 'General English: '}
                  </span>
                  <span className="text-slate-800 dark:text-slate-200">{item.general}</span>
                </div>

                <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-2.5 dark:border-emerald-950 dark:bg-emerald-950/20">
                  <span className="font-semibold text-emerald-800 dark:text-emerald-300">
                    {isBn ? 'টেকনিক্যাল অর্থ: ' : 'Technical Meaning: '}
                  </span>
                  <span className="text-slate-900 dark:text-slate-100">{item.technical}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
