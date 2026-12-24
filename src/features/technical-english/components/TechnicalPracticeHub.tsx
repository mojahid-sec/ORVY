import { Link } from 'react-router-dom';
import { CalendarCheck2, Layers, PenLine, Play, Sparkles } from 'lucide-react';
import type { TechnicalUiLanguage } from '../hooks/useTechnicalWorkspace.ts';

interface TechnicalPracticeHubProps {
  uiLanguage: TechnicalUiLanguage;
}

export function TechnicalPracticeHub({ uiLanguage }: TechnicalPracticeHubProps) {
  const isBn = uiLanguage === 'bn';

  const modes = [
    {
      code: 'A',
      titleEn: 'Technical Word Meaning',
      titleBn: 'টেকনিক্যাল শব্দের অর্থ',
      descEn: 'Test your understanding of computer science and programming vocabulary definitions.',
      descEvBn: 'কম্পিউটার সায়েন্স ও প্রোগ্রামিং শব্দের সঠিক বাংলা অর্থ ও সংজ্ঞা যাচাই করুন।',
      link: '/vocabulary',
    },
    {
      code: 'B',
      titleEn: 'Bangla to Technical Term',
      titleBn: 'বাংলা অর্থ থেকে টেকনিক্যাল শব্দ',
      descEn: 'Identify the correct English IT term from its Bangla explanation and definition.',
      descEvBn: 'বাংলা সংজ্ঞা থেকে সঠিক ইংরেজি প্রযুক্তিগত শব্দ শনাক্ত করুন।',
      link: '/vocabulary',
    },
    {
      code: 'C',
      titleEn: 'Linux & Command Drill',
      titleBn: 'লিনাক্স ও কমান্ড প্র্যাকটিস',
      descEn: 'Practice essential Linux terminal commands (pwd, ls, grep, chmod, sudo) and networking terms.',
      descEvBn: 'জরুরি লিনাক্স কমান্ড ও নেটওয়ার্কিং টার্মগুলো অনুশীলন করুন।',
      link: '/vocabulary',
    },
    {
      code: 'D',
      titleEn: 'Technical Sentence Building',
      titleBn: 'টেকনিক্যাল বাক্য গঠন',
      descEn: 'Construct correct English sentences using programming, Python, and cybersecurity terms.',
      descEvBn: 'প্রোগ্রামিং ও সাইবার নিরাপত্তা সম্পর্কিত বাক্য তৈরি করুন।',
      link: '/sentence-building',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Practice Modes Hub */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111821]">
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
          {isBn ? 'টেকনিক্যাল প্র্যাকটিস মোড ও চ্যালেঞ্জ' : 'Technical Practice Modes & Drills'}
        </h2>
        <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">
          {isBn
            ? 'প্রযুক্তির শব্দভান্ডার নিখুঁত করতে বিশেষায়িত প্র্যাকটিস সেশন ও মডিউল লিঙ্ক ব্যবহার করুন।'
            : 'Master IT and computer science terminology through targeted drills and ORVY integrated modules.'}
        </p>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {modes.map((mode) => (
            <div
              key={mode.code}
              className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-slate-900/50"
            >
              <div>
                <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                  {isBn ? `মোড ${mode.code}` : `Mode ${mode.code}`}
                </span>
                <h3 className="mt-1 font-display text-base font-bold text-slate-900 dark:text-slate-100">
                  {isBn ? mode.titleBn : mode.titleEn}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {isBn ? mode.descEvBn : mode.descEn}
                </p>
              </div>

              <Link
                to={mode.link}
                className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
              >
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isBn ? 'প্র্যাকটিস শুরু করুন' : 'Start Practice'}</span>
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Integration with ORVY Modules */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111821]">
        <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
          {isBn ? 'অন্যান্য মডিউলে টেকনিক্যাল সংযুক্তি' : 'Integrated Technical Learning Modules'}
        </h3>
        <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
          {isBn
            ? 'দৈনিক কোর্স, ব্যাকরণ, বানান ও বাক্য গঠন মডিউল থেকে প্রযুক্তিগত ইংরেজি আরও গভীরভাবে শিখুন।'
            : 'Access Daily English Course, grammar, sentence building, and spelling modules directly.'}
        </p>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Link
            to="/sentence-building"
            className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-emerald-500 hover:bg-slate-50 dark:border-slate-800 dark:bg-[#111821] dark:hover:border-emerald-500"
          >
            <Layers className="h-5 w-5 shrink-0 text-emerald-700 dark:text-emerald-400" />
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                {isBn ? 'বাক্য গঠন' : 'Sentence Building'}
              </p>
              <p className="text-[11px] text-slate-500">
                {isBn ? 'টেক ও সিএস বাক্য' : 'CS & Tech Sentences'}
              </p>
            </div>
          </Link>

          <Link
            to="/daily-course"
            className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-emerald-500 hover:bg-slate-50 dark:border-slate-800 dark:bg-[#111821] dark:hover:border-emerald-500"
          >
            <CalendarCheck2 className="h-5 w-5 shrink-0 text-emerald-700 dark:text-emerald-400" />
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                {isBn ? 'ডেইলি ইংলিশ কোর্স' : 'Daily English Course'}
              </p>
              <p className="text-[11px] text-slate-500">
                {isBn ? 'ধাপে ধাপে ইংরেজি' : 'Main Learning Path'}
              </p>
            </div>
          </Link>

          <Link
            to="/grammar"
            className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-emerald-500 hover:bg-slate-50 dark:border-slate-800 dark:bg-[#111821] dark:hover:border-emerald-500"
          >
            <PenLine className="h-5 w-5 shrink-0 text-emerald-700 dark:text-emerald-400" />
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                {isBn ? 'গ্রামার প্র্যাকটিস' : 'Grammar & Usage'}
              </p>
              <p className="text-[11px] text-slate-500">
                {isBn ? 'বাক্যের নিয়ম ও চর্চা' : 'Rules & Exercises'}
              </p>
            </div>
          </Link>

          <Link
            to="/spelling"
            className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-emerald-500 hover:bg-slate-50 dark:border-slate-800 dark:bg-[#111821] dark:hover:border-emerald-500"
          >
            <Sparkles className="h-5 w-5 shrink-0 text-emerald-700 dark:text-emerald-400" />
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                {isBn ? 'বানান প্র্যাকটিস' : 'Spelling Practice'}
              </p>
              <p className="text-[11px] text-slate-500">
                {isBn ? 'টেকনিক্যাল বানান চর্চা' : 'Technical Term Spelling'}
              </p>
            </div>
          </Link>
        </div>
      </section>
    </div>
  );
}
