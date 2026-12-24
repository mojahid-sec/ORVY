import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Check,
  CheckCircle2,
  Flag,
  PlayCircle,
  XCircle,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { PronunciationButton } from '@/src/components/index.ts';
import { GRAMMAR_CATEGORY_MAP, GRAMMAR_LESSON_MAP } from '@/src/data/grammar/index.ts';
import type {
  GrammarLesson,
  GrammarLinkedVocabWord,
  GrammarTopicProgressItem,
  GrammarUiLanguage,
} from '@/src/types/index.ts';
import { normalizeGrammarText } from '../services/grammar.service.ts';

export interface GrammarLessonDetailProps {
  lesson: GrammarLesson;
  progress: GrammarTopicProgressItem | undefined;
  linkedVocabWords: GrammarLinkedVocabWord[];
  isLoadingVocab: boolean;
  uiLanguage: GrammarUiLanguage;
  onBack: () => void;
  onOpenLesson: (lessonId: string) => void;
  onStartPractice: (lessonId: string) => void;
  onToggleCompleted: (lessonId: string) => void;
  onToggleSaved: (lessonId: string) => void;
  onToggleDifficult: (lessonId: string) => void;
}

export function GrammarLessonDetail({
  lesson,
  progress,
  linkedVocabWords,
  isLoadingVocab,
  uiLanguage,
  onBack,
  onOpenLesson,
  onStartPractice,
  onToggleCompleted,
  onToggleSaved,
  onToggleDifficult,
}: GrammarLessonDetailProps) {
  const isBn = uiLanguage === 'bn';
  const category = GRAMMAR_CATEGORY_MAP[lesson.categoryId];

  // Inline Quick Spelling Check for Vocabulary & Spelling integration
  const [spellingTargetWord, setSpellingTargetWord] = useState<GrammarLinkedVocabWord | null>(null);
  const [spellingInput, setSpellingInput] = useState('');
  const [spellingChecked, setSpellingChecked] = useState<'correct' | 'incorrect' | null>(null);

  const handleOpenSpellingCheck = (word: GrammarLinkedVocabWord) => {
    setSpellingTargetWord(word);
    setSpellingInput('');
    setSpellingChecked(null);
  };

  const handleVerifyQuickSpelling = (e: React.FormEvent) => {
    e.preventDefault();
    if (!spellingTargetWord) {
      return;
    }
    const cleanInput = normalizeGrammarText(spellingInput).toLowerCase();
    const cleanTarget = normalizeGrammarText(spellingTargetWord.headword).toLowerCase();
    setSpellingChecked(cleanInput === cleanTarget ? 'correct' : 'incorrect');
  };

  const relatedLessons = lesson.relatedTopicIds
    .map((id) => GRAMMAR_LESSON_MAP.get(id))
    .filter((item): item is GrammarLesson => Boolean(item));

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:bg-[#111821] dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{isBn ? 'অধ্যায় তালিকায় ফিরুন' : 'Back to Grammar Library'}</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onToggleSaved(lesson.id)}
            aria-pressed={Boolean(progress?.savedLesson)}
            className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
              progress?.savedLesson
                ? 'border-emerald-600 bg-emerald-50 text-emerald-800 dark:border-emerald-500 dark:bg-emerald-950/60 dark:text-emerald-200'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#111821] dark:text-slate-200 dark:hover:bg-slate-800'
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {progress?.savedLesson
                ? isBn
                  ? 'সংরক্ষিত'
                  : 'Saved'
                : isBn
                  ? 'সংরক্ষণ করুন'
                  : 'Save Lesson'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onToggleDifficult(lesson.id)}
            aria-pressed={Boolean(progress?.isDifficult)}
            className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
              progress?.isDifficult
                ? 'border-amber-500 bg-amber-50 text-amber-800 dark:border-amber-500 dark:bg-amber-950/50 dark:text-amber-200'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#111821] dark:text-slate-200 dark:hover:bg-slate-800'
            }`}
          >
            <Flag className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {progress?.isDifficult
                ? isBn
                  ? 'কঠিন চিহ্নিত'
                  : 'Difficult'
                : isBn
                  ? 'কঠিন হিসেবে চিহ্নিত করুন'
                  : 'Mark Difficult'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onToggleCompleted(lesson.id)}
            aria-pressed={Boolean(progress?.lessonCompleted)}
            className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
              progress?.lessonCompleted
                ? 'border-emerald-600 bg-emerald-700 text-white dark:border-emerald-500 dark:bg-emerald-600'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#111821] dark:text-slate-200 dark:hover:bg-slate-800'
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {progress?.lessonCompleted
                ? isBn
                  ? 'সম্পন্ন হয়েছে'
                  : 'Completed'
                : isBn
                  ? 'সম্পন্ন চিহ্নিত করুন'
                  : 'Mark Complete'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onStartPractice(lesson.id)}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
          >
            <PlayCircle className="h-4 w-4" aria-hidden="true" />
            <span>{isBn ? 'এই অধ্যায় অনুশীলন করুন' : 'Practice This Topic'}</span>
          </button>
        </div>
      </div>

      {/* Header & Bilingual Core Explanation */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111821]">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>{isBn ? category.titleBn : category.titleEn}</span>
          <span aria-hidden="true">·</span>
          <span className="capitalize">{lesson.difficulty.replace('_', ' ')}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            {lesson.questions.length} {isBn ? 'টি অনুশীলন প্রশ্ন' : 'practice questions'}
          </span>
          {progress && progress.attemptsCount > 0 ? (
            <>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {isBn ? 'নির্ভুলতা' : 'Accuracy'} {progress.accuracyPercent ?? 0}%
              </span>
            </>
          ) : null}
        </div>

        <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          {lesson.titleEn}
        </h1>
        <p className="mt-1 text-base font-semibold text-emerald-800 dark:text-emerald-300">
          {lesson.titleBn}
        </p>

        <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="space-y-2 rounded-lg bg-slate-50 p-4 dark:bg-slate-900/70">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Clear English Explanation
            </h2>
            <p className="font-reading-en text-sm leading-relaxed text-slate-800 dark:text-slate-200">
              {lesson.explanationEn}
            </p>
          </div>

          <div className="space-y-2 rounded-lg bg-emerald-50/60 p-4 dark:bg-emerald-950/25">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-emerald-800 dark:text-emerald-300">
              সহজ বাংলা ব্যাখ্যা
            </h2>
            <p className="font-reading-bn text-sm leading-relaxed text-slate-800 dark:text-slate-200">
              {lesson.explanationBn}
            </p>
          </div>
        </div>
      </section>

      {/* Grammar Formulas & Sentence Structures */}
      {lesson.formulas.length > 0 ? (
        <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111821]">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
            {isBn ? 'বাক্য গঠনের সূত্র (Formulas)' : 'Grammar Formulas & Structure'}
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
            {lesson.formulas.map((formula, idx) => (
              <div
                key={`${formula.labelEn}-${idx}`}
                className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/70"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {formula.labelEn}
                  </span>
                  <span className="text-xs text-emerald-700 dark:text-emerald-400">
                    {formula.labelBn}
                  </span>
                </div>
                <p className="mt-2 font-mono text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {formula.pattern}
                </p>
                {formula.noteBn ? (
                  <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400">
                    {formula.noteBn}
                  </p>
                ) : null}
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* Audio-Enabled English Examples + Bangla Translations */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111821]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
            {isBn ? 'উদাহরণ ও উচ্চারণ (অডিওসহ)' : 'Examples with Audio & Bangla Translation'}
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {isBn ? 'শুনতে স্পিকার বাটনে ক্লিক করুন' : 'Click speaker icon to listen'}
          </span>
        </div>

        <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
          {lesson.examples.map((example) => (
            <div
              key={example.id}
              className="flex flex-col justify-between gap-3 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
            >
              <div className="space-y-1">
                <div className="flex items-start gap-2.5">
                  <PronunciationButton
                    word={example.en}
                    compact
                    sourceId={`grammar-ex-${example.id}`}
                  />
                  <div>
                    <p className="font-reading-en text-sm font-medium text-slate-900 dark:text-slate-100">
                      {example.en}
                    </p>
                    <p className="font-reading-bn mt-0.5 text-sm text-slate-600 dark:text-slate-300">
                      {example.bn}
                    </p>
                    {example.noteBn ? (
                      <p className="mt-1 text-xs text-emerald-700 dark:text-emerald-400">
                        {example.noteBn}
                      </p>
                    ) : null}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Common Mistakes Comparison (Incorrect vs Correct) + Practical Usage */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111821]">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
            {isBn ? 'সাধারণ ভুল বনাম সঠিক ব্যবহার' : 'Common Mistakes vs Correct Usage'}
          </h2>
          <div className="mt-4 space-y-4">
            {lesson.commonMistakes.map((pair, index) => (
              <div
                key={`${lesson.id}-cm-${index}`}
                className="space-y-2 rounded-lg border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/60"
              >
                <div className="flex items-start gap-2 text-sm text-rose-700 dark:text-rose-400">
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="line-through decoration-rose-400/70">{pair.incorrect}</span>
                </div>
                <div className="flex items-start justify-between gap-2 text-sm font-medium text-emerald-800 dark:text-emerald-300">
                  <div className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{pair.correct}</span>
                  </div>
                  <PronunciationButton
                    word={pair.correct}
                    compact
                    sourceId={`grammar-cm-${lesson.id}-${index}`}
                  />
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300">
                  {isBn ? pair.explanationBn : pair.explanationEn}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111821]">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
              {isBn ? 'বাস্তব জীবনে ব্যবহার' : 'Practical Everyday Usage'}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {lesson.practicalUsageEn}
            </p>
            <p className="font-reading-bn mt-2 text-sm leading-relaxed text-emerald-800 dark:text-emerald-300">
              {lesson.practicalUsageBn}
            </p>
          </div>

          {relatedLessons.length > 0 ? (
            <div className="border-t border-slate-200 pt-4 dark:border-slate-800">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                {isBn ? 'সম্পর্কিত অধ্যায়' : 'Related Grammar Topics'}
              </h3>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {relatedLessons.map((rel) => (
                  <button
                    key={rel.id}
                    type="button"
                    onClick={() => onOpenLesson(rel.id)}
                    className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 transition-colors hover:border-emerald-500 hover:text-emerald-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:text-emerald-300"
                  >
                    <span>{isBn ? rel.titleBn : rel.titleEn}</span>
                    <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </section>
      </div>

      {/* Vocabulary & Spelling Integration Section */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111821]">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
              {isBn
                ? 'এই অধ্যায়ের মূল শব্দভান্ডার ও বানান অনুশীলন'
                : 'Linked Vocabulary & Quick Spelling Check'}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {isBn
                ? 'ORVY Vocabulary DB (Oxford 3000 সহ) থেকে সংযুক্ত শব্দ — শুনুন, বাংলা অর্থ দেখুন ও বানান যাচাই করুন।'
                : 'Directly linked from OrvyDB vocabulary (including Oxford 3000) — listen, check Bangla meaning, and test spelling.'}
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs font-semibold">
            <Link
              to="/vocabulary"
              className="inline-flex items-center gap-1 text-emerald-700 hover:underline dark:text-emerald-400"
            >
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isBn ? 'শব্দভান্ডার দেখুন' : 'Vocabulary Explorer'}</span>
            </Link>
            <Link
              to="/spelling"
              className="inline-flex items-center gap-1 text-emerald-700 hover:underline dark:text-emerald-400"
            >
              <span>{isBn ? 'পূর্ণ বানান অনুশীলন' : 'Full Spelling Practice'}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {isLoadingVocab ? (
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((skeleton) => (
              <div
                key={skeleton}
                className="h-24 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800"
              />
            ))}
          </div>
        ) : linkedVocabWords.length === 0 ? (
          <div className="mt-4 rounded-lg bg-slate-50 p-4 text-xs text-slate-600 dark:bg-slate-900 dark:text-slate-400">
            {isBn
              ? `মূল শব্দসমূহ: ${lesson.vocabKeywords.join(', ')}`
              : `Key terms: ${lesson.vocabKeywords.join(', ')}`}
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {linkedVocabWords.map((word) => (
              <div
                key={word.wordId}
                className="flex flex-col justify-between rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-900/70"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
                      {word.headword}
                    </span>
                    <PronunciationButton
                      word={word.headword}
                      compact
                      sourceId={`grammar-vocab-${word.wordId}`}
                    />
                  </div>
                  <p className="font-reading-bn mt-1 text-xs font-medium text-slate-700 dark:text-slate-200">
                    {word.primaryBanglaMeaning}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                    {[
                      word.banglaPronunciation,
                      word.partOfSpeech,
                      word.cefrLevel,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleOpenSpellingCheck(word)}
                  className="mt-3 w-full rounded-md border border-slate-200 bg-white py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-emerald-600 hover:text-emerald-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:text-emerald-300"
                >
                  {isBn ? 'বানান পরীক্ষা করুন' : 'Practice Spelling'}
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Inline Quick Spelling Check Box */}
        {spellingTargetWord ? (
          <form
            onSubmit={handleVerifyQuickSpelling}
            className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50/50 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/20"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <PronunciationButton
                  word={spellingTargetWord.headword}
                  compact
                  sourceId={`grammar-spell-check-${spellingTargetWord.wordId}`}
                />
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  {isBn
                    ? `বাংলা অর্থ দেখে ইংরেজি বানান লিখুন: "${spellingTargetWord.primaryBanglaMeaning}"`
                    : `Spell the English word for "${spellingTargetWord.primaryBanglaMeaning}":`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSpellingTargetWord(null)}
                className="text-xs font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
              >
                {isBn ? 'বন্ধ করুন' : 'Close'}
              </button>
            </div>

            <div className="mt-3 flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                value={spellingInput}
                onChange={(e) => {
                  setSpellingInput(e.target.value);
                  setSpellingChecked(null);
                }}
                autoComplete="off"
                spellCheck={false}
                placeholder={isBn ? 'ইংরেজি বানান লিখুন...' : 'Type English spelling...'}
                className="min-h-10 flex-1 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
              <button
                type="submit"
                className="min-h-10 rounded-lg bg-emerald-700 px-4 text-xs font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-600"
              >
                {isBn ? 'যাচাই করুন' : 'Check Spelling'}
              </button>
            </div>

            {spellingChecked === 'correct' ? (
              <p className="mt-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                {isBn
                  ? `সঠিক বানান! "${spellingTargetWord.headword}"`
                  : `Correct spelling! "${spellingTargetWord.headword}"`}
              </p>
            ) : spellingChecked === 'incorrect' ? (
              <p className="mt-2 text-xs font-semibold text-rose-700 dark:text-rose-400">
                {isBn
                  ? `সঠিক বানান হলো: ${spellingTargetWord.headword}`
                  : `Not quite — correct spelling is: ${spellingTargetWord.headword}`}
              </p>
            ) : null}
          </form>
        ) : null}
      </section>
    </div>
  );
}
