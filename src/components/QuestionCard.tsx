import React, { useState } from 'react';
import {
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Sparkles,
  Star,
  XCircle,
} from 'lucide-react';
import { CHOICES, SECTION_TYPE_LABELS, SECTIONS_BY_ID } from '../data/dataset';
import type { ChoiceKey, QuestionItem } from '../types';
import { InlineRichText, PassageView } from './RichText';

interface QuestionCardProps {
  question: QuestionItem;
  displayNumber?: number;
  selected?: ChoiceKey;
  starred?: boolean;
  showResult: boolean; // true in practice/drill after answering, or in mock review
  isActive?: boolean;
  showInlinePassageButton?: boolean;
  mistakeStreak?: number;
  onSelect: (choice: ChoiceKey) => void;
  onToggleStar?: () => void;
  onFocus?: () => void;
  onRetry?: () => void;
  onMarkMastered?: () => void;
}

function parseArrangementLines(stem: string): Array<{ label: string; text: string }> | null {
  const rawLines = stem
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
  if (rawLines.length < 2) return null;
  const parsed = rawLines.map((line) => {
    const m = line.match(/^([a-eA-E])[.)]\s*(.*)$/);
    if (m) return { label: m[1].toLowerCase(), text: m[2] };
    return { label: '', text: line };
  });
  return parsed.some((p) => p.label) ? parsed : null;
}

export const QuestionCard: React.FC<QuestionCardProps> = ({
  question,
  displayNumber,
  selected,
  starred = false,
  showResult,
  isActive = false,
  showInlinePassageButton = false,
  mistakeStreak,
  onSelect,
  onToggleStar,
  onFocus,
  onRetry,
  onMarkMastered,
}) => {
  const [passageOpen, setPassageOpen] = useState(false);
  const section = SECTIONS_BY_ID[question.sectionId];
  const hasPassage = Boolean(section?.passage);
  const revealed = showResult && Boolean(selected);
  const isCorrect = selected === question.correct;

  const arrangementLines =
    question.sectionType === 'arrangement' ? parseArrangementLines(question.stem) : null;

  return (
    <article
      id={`q-${question.id}`}
      onClick={onFocus}
      className={`rounded-xl border bg-white dark:bg-stone-900 transition-all p-4 sm:p-5 ${
        isActive
          ? 'border-teal-500/80 ring-1 ring-teal-500/30 shadow-sm'
          : 'border-stone-200 dark:border-stone-800 hover:border-stone-300 dark:hover:border-stone-700'
      }`}
    >
      {/* Card Header */}
      <div className="flex items-center justify-between gap-2 flex-wrap mb-3">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-md text-xs font-mono font-bold bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900">
            Câu {displayNumber ?? question.number}
          </span>

          <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-300">
            {question.unit} · {SECTION_TYPE_LABELS[question.sectionType]}
          </span>

          <span className="text-[11px] font-mono text-stone-500 dark:text-stone-400">
            Trang {question.page}
          </span>

          {question.answerSource === 'teacher_red_tick' ? (
            <span
              className="inline-flex items-center gap-1 text-[11px] font-medium px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200/80 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60"
              title="Đáp án đối chiếu từ bút đỏ giáo viên"
            >
              <Check className="w-3 h-3" />
              Bút đỏ GV
            </span>
          ) : (
            <span
              className="inline-flex items-center gap-1 text-[11px] font-medium px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200/80 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60"
              title="Câu không có bút đỏ GV — đã được rà soát kỹ"
            >
              <Sparkles className="w-3 h-3" />
              Đã rà soát
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {showInlinePassageButton && hasPassage && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setPassageOpen((v) => !v);
              }}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium text-teal-700 bg-teal-50 hover:bg-teal-100 dark:text-teal-300 dark:bg-teal-950/60 dark:hover:bg-teal-900/60 transition-colors cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" />
              Bài đọc
              {passageOpen ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>
          )}

          {onToggleStar && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleStar();
              }}
              aria-label={starred ? 'Bỏ đánh dấu sao' : 'Đánh dấu sao'}
              title={starred ? 'Bỏ đánh dấu sao' : 'Đánh dấu sao để xem lại'}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                starred
                  ? 'text-amber-500 bg-amber-50 dark:bg-amber-950/50'
                  : 'text-stone-400 hover:text-amber-500 hover:bg-stone-100 dark:hover:bg-stone-800'
              }`}
            >
              <Star className={`w-4 h-4 ${starred ? 'fill-current' : ''}`} />
            </button>
          )}
        </div>
      </div>

      {/* Collapsible inline passage (for Mistake Drill or cross-section filtered list) */}
      {showInlinePassageButton && hasPassage && passageOpen && section && (
        <div className="mb-4 p-3.5 rounded-lg bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 max-h-72 overflow-y-auto study-scroll">
          <PassageView
            section={section}
            selections={{ [question.id]: selected }}
            showResults={showResult}
            activeQuestionId={question.id}
            compact
          />
        </div>
      )}

      {/* Question Stem */}
      {arrangementLines ? (
        <div className="mb-4 space-y-2 rounded-lg bg-stone-50 dark:bg-stone-950/70 border border-stone-200/80 dark:border-stone-800 p-3.5">
          {arrangementLines.map((line, idx) => (
            <div key={idx} className="flex items-start gap-2.5 text-[15px] leading-relaxed">
              {line.label && (
                <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 font-mono text-xs font-bold text-teal-700 dark:text-teal-400 shrink-0 mt-0.5">
                  {line.label}.
                </span>
              )}
              <span className="text-stone-800 dark:text-stone-200">
                <InlineRichText text={line.text} />
              </span>
            </div>
          ))}
        </div>
      ) : (
        <p className="mb-4 text-[15px] sm:text-base leading-relaxed text-stone-900 dark:text-stone-100 font-medium">
          <InlineRichText text={question.stem} />
        </p>
      )}

      {/* Options A / B / C / D */}
      <div className="grid grid-cols-1 gap-2">
        {CHOICES.map((choice, idx) => {
          const isSelected = selected === choice;
          const isAnswer = question.correct === choice;

          let optionStyle =
            'border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 hover:border-teal-400 dark:hover:border-teal-600 hover:bg-stone-50 dark:hover:bg-stone-800/60 text-stone-800 dark:text-stone-200';
          let badgeStyle =
            'bg-stone-100 text-stone-700 border-stone-200 dark:bg-stone-800 dark:text-stone-300 dark:border-stone-700';

          if (revealed) {
            if (isAnswer) {
              optionStyle =
                'border-emerald-500 bg-emerald-50/90 dark:bg-emerald-950/40 dark:border-emerald-600 text-emerald-950 dark:text-emerald-100';
              badgeStyle =
                'bg-emerald-600 text-white border-emerald-600 dark:bg-emerald-500 dark:text-stone-950 dark:border-emerald-500';
            } else if (isSelected && !isAnswer) {
              optionStyle =
                'border-rose-500 bg-rose-50/90 dark:bg-rose-950/40 dark:border-rose-600 text-rose-950 dark:text-rose-100';
              badgeStyle = 'bg-rose-600 text-white border-rose-600';
            } else {
              optionStyle =
                'border-stone-200/70 dark:border-stone-800/70 bg-white/60 dark:bg-stone-900/50 text-stone-500 dark:text-stone-400 opacity-75';
            }
          } else if (isSelected) {
            optionStyle =
              'border-teal-600 bg-teal-50/80 dark:bg-teal-950/40 dark:border-teal-500 text-teal-950 dark:text-teal-100';
            badgeStyle = 'bg-teal-600 text-white border-teal-600';
          }

          return (
            <button
              key={choice}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelect(choice);
              }}
              className={`w-full text-left flex items-start gap-3 px-3.5 py-2.5 rounded-lg border transition-all cursor-pointer ${optionStyle}`}
            >
              <span
                className={`inline-flex items-center justify-center w-6 h-6 rounded-md border text-xs font-mono font-bold shrink-0 mt-0.5 transition-colors ${badgeStyle}`}
              >
                {choice}
              </span>
              <span className="flex-1 text-sm sm:text-[15px] leading-snug pt-0.5">
                <InlineRichText text={question.options[choice]} />
              </span>
              {revealed && isAnswer && (
                <CheckCircle2 className="w-4.5 h-4.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              )}
              {revealed && isSelected && !isAnswer && (
                <XCircle className="w-4.5 h-4.5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
              )}
              {!revealed && isActive && (
                <span className="hidden sm:inline text-[10px] font-mono text-stone-400 dark:text-stone-500 self-center">
                  {idx + 1}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Feedback & Vietnamese Explanation */}
      {revealed && (
        <div
          className={`mt-3.5 rounded-lg p-3.5 text-sm border ${
            isCorrect
              ? 'bg-emerald-50/70 border-emerald-200 dark:bg-emerald-950/30 dark:border-emerald-900/70'
              : 'bg-rose-50/70 border-rose-200 dark:bg-rose-950/30 dark:border-rose-900/70'
          }`}
        >
          <div className="flex items-center justify-between gap-2 mb-1">
            <span
              className={`font-semibold text-xs uppercase tracking-wide ${
                isCorrect
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-rose-700 dark:text-rose-400'
              }`}
            >
              {isCorrect ? 'Chính xác' : `Chưa đúng · Đáp án đúng: ${question.correct}`}
            </span>

            {onRetry && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onRetry();
                }}
                className="inline-flex items-center gap-1 text-xs font-medium text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-200 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                Làm lại
              </button>
            )}
          </div>
          <p className="text-stone-700 dark:text-stone-300 leading-relaxed">
            {question.explanationVi}
          </p>
        </div>
      )}

      {/* Mistake Drill Streak & Manual Mastered Bar */}
      {typeof mistakeStreak === 'number' && onMarkMastered && (
        <div className="mt-3 pt-3 border-t border-stone-100 dark:border-stone-800 flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 text-stone-500 dark:text-stone-400">
            <span>Chuỗi đúng liên tiếp:</span>
            <div className="flex items-center gap-1">
              {[0, 1].map((dot) => (
                <span
                  key={dot}
                  className={`w-2.5 h-2.5 rounded-full ${
                    dot < mistakeStreak
                      ? 'bg-emerald-500'
                      : 'bg-stone-200 dark:bg-stone-700'
                  }`}
                />
              ))}
            </div>
            <span className="font-mono font-semibold text-stone-700 dark:text-stone-300">
              {mistakeStreak}/2
            </span>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onMarkMastered();
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 dark:text-emerald-300 dark:bg-emerald-950/60 dark:hover:bg-emerald-900/60 transition-colors cursor-pointer"
          >
            <Check className="w-3.5 h-3.5" />
            Đã thuộc
          </button>
        </div>
      )}
    </article>
  );
};
