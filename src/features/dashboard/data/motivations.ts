export interface MotivationQuote {
  id: string;
  english: string;
  bangla: string;
  focus: string;
}

export const DAILY_MOTIVATIONS: readonly MotivationQuote[] = [
  {
    id: 'mot-1',
    english: 'Small daily steps build lasting fluency over time.',
    bangla: 'প্রতিদিনের ছোট ছোট পদক্ষেপ সময়ের সাথে স্থায়ী দক্ষতা গড়ে তোলে।',
    focus: 'Consistency',
  },
  {
    id: 'mot-2',
    english: 'Every new word you learn opens a clearer way to express your thoughts.',
    bangla: 'প্রতিটি নতুন শব্দ আপনার চিন্তাভাবনাকে আরও স্পষ্টভাবে প্রকাশের পথ খুলে দেয়।',
    focus: 'Expression',
  },
  {
    id: 'mot-3',
    english: 'Mistakes are simply guideposts showing where mastery begins.',
    bangla: 'ভুলগুলো কেবল পথনির্দেশক, যা দেখিয়ে দেয় কোথা থেকে প্রকৃত দক্ষতার শুরু।',
    focus: 'Growth Mindset',
  },
  {
    id: 'mot-4',
    english: 'Quiet, focused practice today becomes effortless confidence tomorrow.',
    bangla: 'আজকের শান্ত ও মনোযোগী অনুশীলন আগামীকালের সহজ আত্মবিশ্বাসে পরিণত হয়।',
    focus: 'Deep Practice',
  },
  {
    id: 'mot-5',
    english: 'Reading carefully and revising thoughtfully turn passive knowledge into active skill.',
    bangla: 'মনোযোগ দিয়ে পড়া এবং চিন্তাশীল পুনরাবৃত্তি জ্ঞানকে বাস্তব দক্ষতায় রূপান্তর করে।',
    focus: 'Retention',
  },
] as const;

export function getMotivationForDate(date: Date = new Date()): MotivationQuote {
  const startOfYear = new Date(date.getFullYear(), 0, 0);
  const diffMs = date.getTime() - startOfYear.getTime();
  const dayOfYear = Math.floor(diffMs / 86_400_000);
  const index = Math.abs(dayOfYear) % DAILY_MOTIVATIONS.length;
  return DAILY_MOTIVATIONS[index] ?? DAILY_MOTIVATIONS[0]!;
}
