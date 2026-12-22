import React, { useMemo, useState } from 'react';
import { CheckCircle2, Flame, Sparkles, ArrowRight } from 'lucide-react';
import { QUESTIONS_BY_ID, TRAP_QUESTIONS_COUNT } from '../data/dataset';
import type { ChoiceKey, ProgressMap } from '../types';
import { QuestionCard } from './QuestionCard';

interface MistakeDrillViewProps {
  progress: ProgressMap;
  mistakeQuestionIds: string[];
  onAnswer: (questionId: string, choice: ChoiceKey, isCorrect: boolean) => void;
  onToggleStar: (questionId: string) => void;
  onMarkMastered: (questionId: string) => void;
  onLoadTrapQuestions: () => void;
  onGoPractice: () => void;
}

export const MistakeDrillView: React.FC<MistakeDrillViewProps> = ({
  progress,
  mistakeQuestionIds,
  onAnswer,
  onToggleStar,
  onMarkMastered,
  onLoadTrapQuestions,
  onGoPractice,
}) => {
  // Local attempt state so each drill round starts clean without showing previous wrong pick
  const [drillSelections, setDrillSelections] = useState<Record<string, ChoiceKey | undefined>>({});

  const queueQuestions = useMemo(
    () => mistakeQuestionIds.map((id) => QUESTIONS_BY_ID[id]).filter(Boolean),
    [mistakeQuestionIds]
  );

  const handleDrillSelect = (questionId: string, choice: ChoiceKey, isCorrect: boolean) => {
    setDrillSelections((prev) => ({ ...prev, [questionId]: choice }));
    onAnswer(questionId, choice, isCorrect);
  };

  const handleRetryDrill = (questionId: string) => {
    setDrillSelections((prev) => ({ ...prev, [questionId]: undefined }));
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* Header Banner */}
      <section className="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Flame className="w-5 h-5 text-rose-500" />
            <h2 className="text-lg font-bold text-stone-900 dark:text-stone-100">
              Ôn câu sai ({queueQuestions.length} câu)
            </h2>
          </div>
          <p className="text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
            Mọi câu trả lời sai sẽ tự động vào hàng đợi này. Trả lời đúng{' '}
            <strong className="text-stone-900 dark:text-stone-100">2 lần liên tiếp</strong> (hoặc
            bấm <em>Đã thuộc</em>) để gỡ khỏi danh sách ôn.
          </p>
        </div>

        <button
          type="button"
          onClick={onLoadTrapQuestions}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold bg-amber-600 text-white hover:bg-amber-700 dark:bg-amber-500 dark:text-stone-950 dark:hover:bg-amber-400 transition-colors shrink-0 cursor-pointer"
        >
          <Sparkles className="w-4 h-4" />
          Luyện {TRAP_QUESTIONS_COUNT} câu hay nhầm
        </button>
      </section>

      {/* Queue List or Empty State */}
      {queueQuestions.length === 0 ? (
        <div className="rounded-xl border border-dashed border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 p-10 text-center space-y-3">
          <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
          <h3 className="text-base font-bold text-stone-900 dark:text-stone-100">
            Hàng đợi ôn câu sai đang trống!
          </h3>
          <p className="text-sm text-stone-600 dark:text-stone-400 max-w-md mx-auto">
            Bạn chưa có câu nào bị sai hoặc đã ôn thuộc hết. Bạn có thể tiếp tục luyện tập hoặc thử
            sức ngay với {TRAP_QUESTIONS_COUNT} câu hay nhầm.
          </p>
          <div className="flex items-center justify-center gap-2.5 pt-2 flex-wrap">
            <button
              type="button"
              onClick={onGoPractice}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-teal-700 text-white hover:bg-teal-800 cursor-pointer"
            >
              Về Luyện tập
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onLoadTrapQuestions}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold border border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100 dark:hover:bg-amber-950/70 cursor-pointer"
            >
              Luyện {TRAP_QUESTIONS_COUNT} câu hay nhầm
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {queueQuestions.map((q) => {
            const p = progress[q.id];
            return (
              <QuestionCard
                key={q.id}
                question={q}
                selected={drillSelections[q.id]}
                starred={p?.starred}
                showResult
                showInlinePassageButton
                mistakeStreak={p?.consecutiveCorrect ?? 0}
                onSelect={(choice) => handleDrillSelect(q.id, choice, choice === q.correct)}
                onToggleStar={() => onToggleStar(q.id)}
                onRetry={() => handleRetryDrill(q.id)}
                onMarkMastered={() => {
                  onMarkMastered(q.id);
                  handleRetryDrill(q.id);
                }}
              />
            );
          })}
        </div>
      )}
    </div>
  );
};
