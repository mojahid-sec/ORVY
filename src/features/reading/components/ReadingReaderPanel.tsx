import { Fragment, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  Eye,
  EyeOff,
  Languages,
  Sparkles,
} from 'lucide-react';
import { READING_CATEGORY_BY_SLUG } from '@/src/data/reading/registry.ts';
import type {
  ReadingPassage,
  ReadingProgressRecord,
  ReadingVocabularyItem,
} from '@/src/types/index.ts';
import { getDifficultyDisplayLabel } from '../services/reading.service.ts';

export type BanglaDisplayMode = 'off' | 'per_paragraph' | 'full_below';
export type ReaderFontSize = 'sm' | 'md' | 'lg' | 'xl';
export type ReaderLineSpacing = 'standard' | 'comfortable' | 'extra';

export interface ReadingReaderPanelProps {
  passage: ReadingPassage;
  progress: ReadingProgressRecord | null;
  onSelectWord: (word: string, item?: ReadingVocabularyItem) => void;
  onParagraphFocus: (paragraphIndex: number, scrollPercent: number) => void;
  onToggleBookmark: () => void;
  onToggleCompleted: () => void;
}

const FONT_SIZE_CLASSES: Record<ReaderFontSize, string> = {
  sm: 'text-[15px]',
  md: 'text-[17px]',
  lg: 'text-[19px]',
  xl: 'text-[21px]',
};

const LINE_SPACING_CLASSES: Record<ReaderLineSpacing, string> = {
  standard: 'leading-[1.6]',
  comfortable: 'leading-[1.8]',
  extra: 'leading-[2.0]',
};

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

interface ParagraphToken {
  text: string;
  vocabItem?: ReadingVocabularyItem;
}

function tokenizeEnglishParagraph(
  paragraphText: string,
  vocabByLowerWord: Map<string, ReadingVocabularyItem>,
  pattern: RegExp | null
): ParagraphToken[] {
  if (!pattern) {
    return [{ text: paragraphText }];
  }

  const tokens: ParagraphToken[] = [];
  let lastIndex = 0;
  pattern.lastIndex = 0;

  let match = pattern.exec(paragraphText);
  while (match !== null) {
    if (match.index > lastIndex) {
      tokens.push({ text: paragraphText.slice(lastIndex, match.index) });
    }
    const matchedText = match[0];
    const item = vocabByLowerWord.get(matchedText.toLowerCase());
    tokens.push({ text: matchedText, vocabItem: item });
    lastIndex = match.index + matchedText.length;
    match = pattern.exec(paragraphText);
  }

  if (lastIndex < paragraphText.length) {
    tokens.push({ text: paragraphText.slice(lastIndex) });
  }

  return tokens;
}

export function ReadingReaderPanel({
  passage,
  progress,
  onSelectWord,
  onParagraphFocus,
  onToggleBookmark,
  onToggleCompleted,
}: ReadingReaderPanelProps) {
  const [banglaMode, setBanglaMode] = useState<BanglaDisplayMode>('per_paragraph');
  const [fontSize, setFontSize] = useState<ReaderFontSize>('md');
  const [lineSpacing, setLineSpacing] = useState<ReaderLineSpacing>('comfortable');
  const [highlightVocab, setHighlightVocab] = useState(true);
  const [activeParagraphIdx, setActiveParagraphIdx] = useState<number>(
    progress?.lastParagraphIndex ?? 0
  );
  const [revealedParagraphIds, setRevealedParagraphIds] = useState<Record<string, boolean>>(
    {}
  );

  const paragraphRefs = useRef<Array<HTMLElement | null>>([]);
  const category = READING_CATEGORY_BY_SLUG[passage.categorySlug];
  const isCompleted = progress?.status === 'completed';
  const isBookmarked = Boolean(progress?.isBookmarked);

  const { vocabByLowerWord, vocabRegex } = useMemo(() => {
    const map = new Map<string, ReadingVocabularyItem>();
    for (const item of passage.importantVocabulary) {
      map.set(item.word.trim().toLowerCase(), item);
    }

    const wordsSorted = Array.from(map.keys()).sort((a, b) => b.length - a.length);
    const regex =
      wordsSorted.length > 0
        ? new RegExp(`\\b(${wordsSorted.map(escapeRegExp).join('|')})\\b`, 'gi')
        : null;

    return { vocabByLowerWord: map, vocabRegex: regex };
  }, [passage.importantVocabulary]);

  const readingPercent = useMemo(() => {
    if (isCompleted) {
      return 100;
    }
    if (passage.paragraphs.length === 0) {
      return 0;
    }
    const maxParagraphVisited = Math.max(
      activeParagraphIdx + 1,
      (progress?.lastParagraphIndex ?? 0) + 1
    );
    return Math.max(
      progress?.scrollProgressPercent ?? 0,
      Math.min(100, Math.round((maxParagraphVisited / passage.paragraphs.length) * 100))
    );
  }, [
    isCompleted,
    passage.paragraphs.length,
    activeParagraphIdx,
    progress?.lastParagraphIndex,
    progress?.scrollProgressPercent,
  ]);

  const handleJumpToParagraph = (idx: number) => {
    setActiveParagraphIdx(idx);
    const total = Math.max(1, passage.paragraphs.length);
    const percent = Math.round(((idx + 1) / total) * 100);
    onParagraphFocus(idx, percent);
    paragraphRefs.current[idx]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const toggleSingleParagraphBangla = (paragraphId: string) => {
    setRevealedParagraphIds((prev) => ({
      ...prev,
      [paragraphId]: !prev[paragraphId],
    }));
  };

  return (
    <section
      aria-label="Interactive English reading stage"
      className="rounded-xl border border-slate-200 bg-white p-5 sm:p-7 dark:border-slate-800 dark:bg-[#111821]"
    >
      {/* Header & Primary Reading Actions */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-5 dark:border-slate-800 sm:flex-row sm:items-start">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-medium text-emerald-700 dark:text-emerald-400">
              {category.name}
            </span>
            <span aria-hidden="true">·</span>
            <span>{getDifficultyDisplayLabel(passage.difficulty)}</span>
            {passage.cefrLevel ? (
              <>
                <span aria-hidden="true">·</span>
                <span>{passage.cefrLevel}</span>
              </>
            ) : null}
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{passage.estimatedMinutes} min read</span>
          </div>

          <h2 className="font-reading-en text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {passage.title}
          </h2>
          <p
            className="font-reading-bn text-base font-medium text-slate-700 dark:text-slate-300"
            lang="bn"
          >
            {passage.banglaTitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleBookmark}
            aria-pressed={isBookmarked}
            className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              isBookmarked
                ? 'border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100 dark:border-amber-700/70 dark:bg-amber-950/40 dark:text-amber-200'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            <Bookmark
              className={`h-3.5 w-3.5 ${isBookmarked ? 'fill-current' : ''}`}
              aria-hidden="true"
            />
            <span>{isBookmarked ? 'Bookmarked' : 'Bookmark'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleCompleted}
            aria-pressed={isCompleted}
            className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              isCompleted
                ? 'border border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 dark:border-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-200'
                : 'bg-emerald-700 text-white hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500'
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isCompleted ? 'Completed' : 'Mark as Completed'}</span>
          </button>
        </div>
      </div>

      {/* Reading Progress Bar */}
      <div className="mt-4 space-y-1.5">
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>Reading progress</span>
          <span className="font-mono tabular-nums">{readingPercent}%</span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div
            className="h-full rounded-full bg-emerald-600 transition-all duration-300 dark:bg-emerald-500"
            style={{ width: `${readingPercent}%` }}
          />
        </div>
      </div>

      {/* Reader Controls Toolbar */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-slate-900/50">
        {/* Bangla Translation Mode */}
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Bangla translation display">
          <span className="inline-flex items-center gap-1 pr-1 text-xs font-medium text-slate-600 dark:text-slate-300">
            <Languages className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
            <span>Bangla:</span>
          </span>
          {(
            [
              { value: 'per_paragraph', label: 'Paragraph-by-Paragraph' },
              { value: 'full_below', label: 'Full Translation Below' },
              { value: 'off', label: 'English Only' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setBanglaMode(opt.value)}
              aria-pressed={banglaMode === opt.value}
              className={`min-h-8 rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                banglaMode === opt.value
                  ? 'bg-white text-slate-900 shadow-xs ring-1 ring-slate-200 dark:bg-slate-800 dark:text-slate-100 dark:ring-slate-700'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Typography & Highlight Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-md border border-slate-200 bg-white p-0.5 dark:border-slate-700 dark:bg-slate-900">
            <span className="px-1.5 text-[11px] text-slate-500 dark:text-slate-400">Size</span>
            {(['sm', 'md', 'lg', 'xl'] as const).map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => setFontSize(size)}
                aria-pressed={fontSize === size}
                className={`h-7 rounded px-2 text-xs font-medium uppercase transition-colors ${
                  fontSize === size
                    ? 'bg-emerald-700 text-white dark:bg-emerald-600'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                {size}
              </button>
            ))}
          </div>

          <select
            aria-label="Line spacing"
            value={lineSpacing}
            onChange={(e) => setLineSpacing(e.target.value as ReaderLineSpacing)}
            className="h-8 rounded-md border border-slate-200 bg-white px-2 text-xs text-slate-700 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <option value="standard">Spacing: Standard</option>
            <option value="comfortable">Spacing: Comfortable</option>
            <option value="extra">Spacing: Extra</option>
          </select>

          <button
            type="button"
            onClick={() => setHighlightVocab((prev) => !prev)}
            aria-pressed={highlightVocab}
            className={`inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors whitespace-nowrap ${
              highlightVocab
                ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-200'
                : 'border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{highlightVocab ? 'Key Words Highlighted' : 'Highlights Off'}</span>
          </button>
        </div>
      </div>

      {/* Paragraph Navigation */}
      <nav
        aria-label="Paragraph navigation"
        className="mt-4 flex flex-wrap items-center gap-1.5 text-xs"
      >
        <span className="pr-1 font-medium text-slate-500 dark:text-slate-400">
          Jump to paragraph:
        </span>
        {passage.paragraphs.map((paragraph, idx) => {
          const isCurrent = idx === activeParagraphIdx;
          return (
            <button
              key={paragraph.id}
              type="button"
              onClick={() => handleJumpToParagraph(idx)}
              aria-current={isCurrent ? 'step' : undefined}
              className={`min-h-8 rounded-lg px-2.5 py-1 font-medium tabular-nums transition-colors ${
                isCurrent
                  ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              Paragraph {idx + 1}
            </button>
          );
        })}
      </nav>

      {/* Passage Paragraphs */}
      <div className="mt-6 space-y-6">
        {passage.paragraphs.map((paragraph, idx) => {
          const tokens = tokenizeEnglishParagraph(
            paragraph.english,
            vocabByLowerWord,
            highlightVocab ? vocabRegex : null
          );
          const showParagraphBangla =
            banglaMode === 'per_paragraph' || Boolean(revealedParagraphIds[paragraph.id]);

          return (
            <article
              key={paragraph.id}
              ref={(el) => {
                paragraphRefs.current[idx] = el;
              }}
              onClick={() => {
                if (activeParagraphIdx !== idx) {
                  setActiveParagraphIdx(idx);
                  onParagraphFocus(
                    idx,
                    Math.round(((idx + 1) / Math.max(1, passage.paragraphs.length)) * 100)
                  );
                }
              }}
              className={`rounded-xl border p-4 sm:p-5 transition-colors ${
                activeParagraphIdx === idx
                  ? 'border-emerald-300 bg-emerald-50/20 dark:border-emerald-800/80 dark:bg-emerald-950/15'
                  : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111821]'
              }`}
            >
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="text-xs font-semibold tabular-nums text-slate-500 dark:text-slate-400">
                  Paragraph {idx + 1}
                </span>

                {banglaMode === 'off' ? (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleSingleParagraphBangla(paragraph.id);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:underline dark:text-emerald-400"
                  >
                    {revealedParagraphIds[paragraph.id] ? (
                      <>
                        <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Hide Bangla</span>
                      </>
                    ) : (
                      <>
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Show Bangla</span>
                      </>
                    )}
                  </button>
                ) : null}
              </div>

              <p
                className={`font-reading-en ${FONT_SIZE_CLASSES[fontSize]} ${LINE_SPACING_CLASSES[lineSpacing]} text-slate-900 dark:text-slate-100`}
              >
                {tokens.map((token, tokenIdx) =>
                  token.vocabItem ? (
                    <button
                      key={`${paragraph.id}-tok-${tokenIdx}`}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectWord(token.vocabItem?.word ?? token.text, token.vocabItem);
                      }}
                      title="Click for Bangla meaning & pronunciation"
                      className="inline rounded bg-emerald-100/75 px-1 font-medium text-emerald-950 underline decoration-emerald-600/60 decoration-2 underline-offset-4 transition-colors hover:bg-emerald-200/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 dark:bg-emerald-900/45 dark:text-emerald-100 dark:decoration-emerald-400/70 dark:hover:bg-emerald-800/60"
                    >
                      {token.text}
                    </button>
                  ) : (
                    <Fragment key={`${paragraph.id}-tok-${tokenIdx}`}>{token.text}</Fragment>
                  )
                )}
              </p>

              {showParagraphBangla ? (
                <p
                  className="mt-3 border-t border-slate-100 pt-3 font-reading-bn text-sm leading-relaxed text-slate-700 dark:border-slate-800 dark:text-slate-300"
                  lang="bn"
                >
                  {paragraph.bangla}
                </p>
              ) : null}
            </article>
          );
        })}
      </div>

      {/* Full Bangla Translation Mode */}
      {banglaMode === 'full_below' ? (
        <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-900/50">
          <h3 className="font-reading-bn text-base font-semibold text-slate-900 dark:text-slate-100" lang="bn">
            সম্পূর্ণ বাংলা অনুবাদ — {passage.banglaTitle}
          </h3>
          <div className="mt-3 space-y-3">
            {passage.paragraphs.map((paragraph, idx) => (
              <p
                key={`full-bn-${paragraph.id}`}
                className="font-reading-bn text-sm leading-relaxed text-slate-700 dark:text-slate-300"
                lang="bn"
              >
                <span className="font-semibold text-slate-900 dark:text-slate-100">
                  {idx + 1}.
                </span>{' '}
                {paragraph.bangla}
              </p>
            ))}
          </div>
        </div>
      ) : null}

      {/* Important Vocabulary Strip */}
      <div className="mt-6 border-t border-slate-100 pt-5 dark:border-slate-800">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
            Important Passage Vocabulary
          </h3>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Click any highlighted word in the text or below to inspect & listen
          </span>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {passage.importantVocabulary.map((vocab) => (
            <button
              key={vocab.word}
              type="button"
              onClick={() => onSelectWord(vocab.word, vocab)}
              className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs transition-colors hover:border-emerald-500 hover:bg-emerald-50/60 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-emerald-500 dark:hover:bg-emerald-950/40"
            >
              <span className="font-reading-en font-semibold text-slate-900 dark:text-slate-100">
                {vocab.word}
              </span>
              <span className="text-slate-400" aria-hidden="true">
                ·
              </span>
              <span className="font-reading-bn text-slate-700 dark:text-slate-300" lang="bn">
                {vocab.banglaMeaning}
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
