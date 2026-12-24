import { useState } from 'react';
import { CheckCircle2, Eye, RotateCcw } from 'lucide-react';
import { PronunciationButton } from '@/src/components/index.ts';
import {
  CONVERSATION_EXERCISES,
  PARAGRAPH_EXERCISES,
} from '@/src/data/sentence-building/index.ts';
import type { SentenceUiLanguage } from '@/src/types/index.ts';
import {
  evaluateConversationTurn,
  evaluateParagraphAttempt,
  type ParagraphEvaluationResult,
} from '../services/sentenceEvaluator.ts';

interface ParagraphConversationSectionProps {
  mode: 'paragraphs' | 'conversations';
  uiLanguage: SentenceUiLanguage;
}

export function ParagraphConversationSection({
  mode,
  uiLanguage,
}: ParagraphConversationSectionProps) {
  const isBn = uiLanguage === 'bn';

  // Paragraph state
  const [selectedParagraphId, setSelectedParagraphId] = useState(
    PARAGRAPH_EXERCISES[0]?.id ?? ''
  );
  const [paragraphDraft, setParagraphDraft] = useState('');
  const [paragraphResult, setParagraphResult] = useState<ParagraphEvaluationResult | null>(null);
  const [showParagraphAnswer, setShowParagraphAnswer] = useState(false);

  // Conversation state
  const [selectedConversationId, setSelectedConversationId] = useState(
    CONVERSATION_EXERCISES[0]?.id ?? ''
  );
  const [turnDrafts, setTurnDrafts] = useState<Record<number, string>>({});
  const [turnChecks, setTurnChecks] = useState<
    Record<number, { isExactMatch: boolean; revealed: boolean }>
  >({});

  if (mode === 'paragraphs') {
    const activeParagraph =
      PARAGRAPH_EXERCISES.find((p) => p.id === selectedParagraphId) ?? PARAGRAPH_EXERCISES[0]!;

    return (
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Paragraph Selector List */}
        <aside className="space-y-2 lg:col-span-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#111821]">
            <h2 className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
              {isBn
                ? `অনুচ্ছেদ গঠন (${PARAGRAPH_EXERCISES.length}টি)`
                : `Paragraph Building (${PARAGRAPH_EXERCISES.length})`}
            </h2>
            <div className="mt-3 space-y-1.5">
              {PARAGRAPH_EXERCISES.map((para) => {
                const isSelected = para.id === activeParagraph.id;
                return (
                  <button
                    key={para.id}
                    type="button"
                    onClick={() => {
                      setSelectedParagraphId(para.id);
                      setParagraphDraft('');
                      setParagraphResult(null);
                      setShowParagraphAnswer(false);
                    }}
                    className={`w-full rounded-lg border px-3 py-2.5 text-left transition-colors ${
                      isSelected
                        ? 'border-emerald-600 bg-emerald-50/70 dark:border-emerald-500 dark:bg-emerald-950/30'
                        : 'border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-900/50'
                    }`}
                  >
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {isBn ? para.titleBn : para.titleEn}
                    </p>
                    <p className="mt-0.5 text-[11px] capitalize text-slate-500 dark:text-slate-400">
                      {para.difficulty.replace('_', ' ')} · {para.sentences.length}{' '}
                      {isBn ? 'টি বাক্য' : 'sentences'}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Active Paragraph Workspace */}
        <section className="space-y-4 lg:col-span-8">
          <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111821]">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                {isBn ? activeParagraph.titleBn : activeParagraph.titleEn}
              </span>
              <span className="capitalize">{activeParagraph.difficulty.replace('_', ' ')}</span>
            </div>

            <p className="font-reading-bn mt-3 text-lg font-bold leading-relaxed text-slate-900 dark:text-slate-100">
              {activeParagraph.banglaParagraph}
            </p>
            <p className="font-reading-bn mt-2 text-xs text-slate-600 dark:text-slate-300">
              {activeParagraph.contextBn}
            </p>

            <div className="mt-4 space-y-3">
              <label
                htmlFor="sb-paragraph-input"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                {isBn
                  ? 'সম্পূর্ণ অনুচ্ছেদটি ইংরেজিতে লিখুন'
                  : 'Write the Full English Paragraph'}
              </label>
              <textarea
                id="sb-paragraph-input"
                rows={5}
                value={paragraphDraft}
                onChange={(e) => setParagraphDraft(e.target.value)}
                placeholder={
                  isBn
                    ? 'উপরের বাংলা অনুচ্ছেদটি ধারাবাহিকভাবে ইংরেজিতে লিখুন...'
                    : 'Translate the Bangla paragraph into connected English sentences...'
                }
                className="font-reading-en w-full rounded-xl border border-slate-300 bg-white p-3.5 text-sm leading-relaxed text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  disabled={!paragraphDraft.trim()}
                  onClick={() =>
                    setParagraphResult(evaluateParagraphAttempt(activeParagraph, paragraphDraft))
                  }
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-50 dark:bg-emerald-600"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isBn ? 'অনুচ্ছেদ যাচাই করুন' : 'Check Paragraph'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowParagraphAnswer((prev) => !prev)}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {showParagraphAnswer
                      ? isBn
                        ? 'আদর্শ উত্তর লুকান'
                        : 'Hide Model Paragraph'
                      : isBn
                        ? 'আদর্শ উত্তর ও বিশ্লেষণ দেখুন'
                        : 'Show Model & Breakdown'}
                  </span>
                </button>
              </div>
            </div>

            {paragraphResult ? (
              <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/20">
                <p className="text-sm font-bold text-slate-900 tabular-nums dark:text-slate-100">
                  {isBn
                    ? `${paragraphResult.totalSentences}টির মধ্যে ${paragraphResult.matchedSentences}টি বাক্য সরাসরি মিলেছে (${paragraphResult.scorePercent}%)`
                    : `${paragraphResult.matchedSentences} of ${paragraphResult.totalSentences} sentences matched (${paragraphResult.scorePercent}%)`}
                </p>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                  {isBn
                    ? 'নিচের বাক্য-ভিত্তিক বিশ্লেষণ দেখে আপনার লেখা মিলিয়ে নিন।'
                    : 'Compare your paragraph sentence-by-sentence with the model breakdown below.'}
                </p>
              </div>
            ) : null}

            {paragraphResult || showParagraphAnswer ? (
              <div className="mt-5 space-y-4 border-t border-slate-200 pt-5 dark:border-slate-800">
                <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-900/50">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      {isBn ? 'আদর্শ ইংরেজি অনুচ্ছেদ' : 'Best Model English Paragraph'}
                    </p>
                    <PronunciationButton word={activeParagraph.englishParagraph} label={isBn ? 'শুনুন' : 'Listen'} />
                  </div>
                  <p className="font-reading-en mt-2 text-sm leading-relaxed text-slate-900 dark:text-slate-100">
                    {activeParagraph.englishParagraph}
                  </p>
                  <p className="font-reading-bn mt-2 text-xs text-slate-600 dark:text-slate-300">
                    {activeParagraph.explanationBn}
                  </p>
                </div>

                {/* Sentence-by-sentence breakdown */}
                <div className="space-y-2.5">
                  <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    {isBn ? 'বাক্য ধরে ধরে বিশ্লেষণ' : 'Sentence-by-Sentence Breakdown'}
                  </h3>
                  {activeParagraph.sentences.map((sent, idx) => (
                    <div
                      key={sent.en}
                      className="rounded-lg border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-[#111821]"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-1">
                          <p className="font-reading-bn text-xs font-semibold text-slate-700 dark:text-slate-300">
                            {idx + 1}. {sent.bn}
                          </p>
                          <p className="font-reading-en text-sm font-semibold text-emerald-800 dark:text-emerald-300">
                            {sent.en}
                          </p>
                          <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                            {sent.structure}
                          </p>
                          <p className="font-reading-bn text-xs text-slate-600 dark:text-slate-300">
                            {sent.noteBn}
                          </p>
                        </div>
                        <PronunciationButton word={sent.en} compact />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </section>
      </div>
    );
  }

  // Conversation Building Tab
  const activeConversation =
    CONVERSATION_EXERCISES.find((c) => c.id === selectedConversationId) ??
    CONVERSATION_EXERCISES[0]!;

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      <aside className="space-y-2 lg:col-span-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#111821]">
          <h2 className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
            {isBn
              ? `কথোপকথন গঠন (${CONVERSATION_EXERCISES.length}টি)`
              : `Conversation Building (${CONVERSATION_EXERCISES.length})`}
          </h2>
          <div className="mt-3 space-y-1.5">
            {CONVERSATION_EXERCISES.map((conv) => {
              const isSelected = conv.id === activeConversation.id;
              return (
                <button
                  key={conv.id}
                  type="button"
                  onClick={() => {
                    setSelectedConversationId(conv.id);
                    setTurnDrafts({});
                    setTurnChecks({});
                  }}
                  className={`w-full rounded-lg border px-3 py-2.5 text-left transition-colors ${
                    isSelected
                      ? 'border-emerald-600 bg-emerald-50/70 dark:border-emerald-500 dark:bg-emerald-950/30'
                      : 'border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-900/50'
                  }`}
                >
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {isBn ? conv.titleBn : conv.titleEn}
                  </p>
                  <p className="mt-0.5 text-[11px] capitalize text-slate-500 dark:text-slate-400">
                    {conv.difficulty.replace('_', ' ')} · {conv.turns.length}{' '}
                    {isBn ? 'টি সংলাপ' : 'turns'}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </aside>

      <section className="space-y-4 lg:col-span-8">
        <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111821]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
                {isBn ? activeConversation.titleBn : activeConversation.titleEn}
              </h2>
              <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                {isBn ? activeConversation.situationBn : activeConversation.situationEn}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setTurnDrafts({});
                setTurnChecks({});
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isBn ? 'নতুন করে লিখুন' : 'Reset Dialogue'}</span>
            </button>
          </div>

          <div className="mt-5 space-y-4">
            {activeConversation.turns.map((turn, idx) => {
              const draftVal = turnDrafts[idx] ?? '';
              const checkState = turnChecks[idx];
              return (
                <div
                  key={`${activeConversation.id}_turn_${idx}`}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/50"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-emerald-700 dark:text-emerald-400">
                      {isBn ? turn.speakerLabelBn : turn.speakerLabelEn} ({turn.speaker})
                    </span>
                    <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                      {turn.structure}
                    </span>
                  </div>

                  <p className="font-reading-bn mt-1.5 text-base font-bold text-slate-900 dark:text-slate-100">
                    {turn.bangla}
                  </p>

                  <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
                    <input
                      type="text"
                      value={draftVal}
                      onChange={(e) =>
                        setTurnDrafts((prev) => ({ ...prev, [idx]: e.target.value }))
                      }
                      placeholder={
                        isBn
                          ? 'এই সংলাপটি ইংরেজিতে লিখুন...'
                          : 'Write this dialogue turn in English...'
                      }
                      className="font-reading-en flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-[#111821] dark:text-slate-100"
                    />
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={!draftVal.trim()}
                        onClick={() => {
                          const res = evaluateConversationTurn(turn, draftVal);
                          setTurnChecks((prev) => ({
                            ...prev,
                            [idx]: { isExactMatch: res.isExactMatch, revealed: false },
                          }));
                        }}
                        className="inline-flex h-9 items-center rounded-lg bg-emerald-700 px-3 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-50 dark:bg-emerald-600"
                      >
                        {isBn ? 'যাচাই' : 'Check'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setTurnChecks((prev) => ({
                            ...prev,
                            [idx]: { isExactMatch: false, revealed: true },
                          }))
                        }
                        className="inline-flex h-9 items-center rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#111821] dark:text-slate-200"
                      >
                        {isBn ? 'উত্তর দেখুন' : 'Reveal'}
                      </button>
                    </div>
                  </div>

                  {checkState ? (
                    <div className="mt-3 flex items-start justify-between gap-3 rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-[#111821]">
                      <div className="space-y-1">
                        {!checkState.revealed ? (
                          <p
                            className={`text-xs font-bold ${
                              checkState.isExactMatch
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : 'text-amber-700 dark:text-amber-400'
                            }`}
                          >
                            {checkState.isExactMatch
                              ? isBn
                                ? 'সঠিক সংলাপ!'
                                : 'Exact Match!'
                              : isBn
                                ? 'আদর্শ উত্তরের সাথে মিলিয়ে দেখুন:'
                                : 'Compare with model response:'}
                          </p>
                        ) : null}
                        <p className="font-reading-en text-sm font-semibold text-emerald-800 dark:text-emerald-300">
                          {turn.english}
                        </p>
                        <p className="font-reading-bn text-xs text-slate-600 dark:text-slate-300">
                          {turn.noteBn}
                        </p>
                      </div>
                      <PronunciationButton word={turn.english} compact />
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
