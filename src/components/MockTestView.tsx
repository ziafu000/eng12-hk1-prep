import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Grid3X3,
  Play,
  RefreshCw,
  Send,
  Trophy,
} from 'lucide-react';
import { SECTION_TYPE_LABELS, UNITS, isPassageType } from '../data/dataset';
import type { ChoiceKey, ProgressMap, SectionType, UnitName } from '../types';
import { generateMockExam, type MockExam } from '../utils/mockExam';
import { QuestionCard } from './QuestionCard';
import { PassageView } from './RichText';

interface MockTestViewProps {
  progress: ProgressMap;
  onRecordBatch: (
    entries: Array<{ questionId: string; choice: ChoiceKey; isCorrect: boolean }>
  ) => void;
  onToggleStar: (questionId: string) => void;
}

function formatTimer(seconds: number): string {
  const s = Math.max(0, seconds);
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const MockTestView: React.FC<MockTestViewProps> = ({
  progress,
  onRecordBatch,
  onToggleStar,
}) => {
  const [exam, setExam] = useState<MockExam | null>(null);
  const [answers, setAnswers] = useState<Record<string, ChoiceKey>>({});
  const [remainingSec, setRemainingSec] = useState(50 * 60);
  const [submitted, setSubmitted] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [reviewOnlyWrong, setReviewOnlyWrong] = useState(false);
  const [openMobilePassages, setOpenMobilePassages] = useState<Record<string, boolean>>({});

  const startNewExam = useCallback(() => {
    const nextExam = generateMockExam();
    setExam(nextExam);
    setAnswers({});
    setRemainingSec(nextExam.durationSeconds);
    setSubmitted(false);
    setPaletteOpen(false);
    setConfirmSubmit(false);
    setReviewOnlyWrong(false);
    setOpenMobilePassages({});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const finalizeExam = useCallback(() => {
    if (!exam || submitted) return;
    setSubmitted(true);
    setConfirmSubmit(false);

    const entries = exam.questions
      .filter((q) => Boolean(answers[q.id]))
      .map((q) => ({
        questionId: q.id,
        choice: answers[q.id],
        isCorrect: answers[q.id] === q.correct,
      }));
    onRecordBatch(entries);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [exam, submitted, answers, onRecordBatch]);

  // Countdown timer
  useEffect(() => {
    if (!exam || submitted) return;
    const timer = window.setInterval(() => {
      setRemainingSec((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [exam, submitted]);

  // Auto-submit when timer reaches 0
  useEffect(() => {
    if (exam && !submitted && remainingSec === 0) {
      finalizeExam();
    }
  }, [exam, submitted, remainingSec, finalizeExam]);

  const answeredCount = exam
    ? exam.questions.filter((q) => Boolean(answers[q.id])).length
    : 0;

  const summary = useMemo(() => {
    if (!exam || !submitted) return null;
    let correct = 0;
    const byUnit: Record<UnitName, { total: number; correct: number }> = {
      'Unit 3': { total: 0, correct: 0 },
      'Unit 4': { total: 0, correct: 0 },
      'Unit 5': { total: 0, correct: 0 },
    };
    const byType: Partial<Record<SectionType, { total: number; correct: number }>> = {};

    for (const q of exam.questions) {
      const ok = answers[q.id] === q.correct;
      if (ok) correct += 1;
      byUnit[q.unit].total += 1;
      if (ok) byUnit[q.unit].correct += 1;

      if (!byType[q.sectionType]) byType[q.sectionType] = { total: 0, correct: 0 };
      byType[q.sectionType]!.total += 1;
      if (ok) byType[q.sectionType]!.correct += 1;
    }

    const total = exam.questions.length;
    const score10 = ((correct / total) * 10).toFixed(2);
    const timeUsed = exam.durationSeconds - remainingSec;

    return { correct, total, score10, timeUsed, byUnit, byType };
  }, [exam, submitted, answers, remainingSec]);

  const scrollToQuestion = (questionId: string) => {
    setPaletteOpen(false);
    document
      .getElementById(`q-${questionId}`)
      ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  // Start Screen
  if (!exam) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-teal-50 text-teal-800 dark:bg-teal-950/70 dark:text-teal-300">
              <Clock className="w-3.5 h-3.5" />
              Đề chuẩn HK1 · 40 câu · 50 phút
            </span>
            <h2 className="text-xl sm:text-2xl font-bold text-stone-900 dark:text-stone-100">
              Thi thử bấm giờ Tiếng Anh 12 HK1
            </h2>
            <p className="text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
              Hệ thống tự động sinh đề ngẫu nhiên cân đối giữa <strong>Unit 3, Unit 4, Unit 5</strong>{' '}
              với đầy đủ các dạng bài: Từ vựng &amp; Ngữ pháp, Từ đồng nghĩa, Sắp xếp câu, Cloze
              ngắn, Điền mệnh đề và Đọc hiểu.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
            <div className="rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 p-3.5">
              <div className="text-xs text-stone-500 dark:text-stone-400">Số câu hỏi</div>
              <div className="text-lg font-bold font-mono text-stone-900 dark:text-stone-100 mt-0.5">
                40 câu
              </div>
            </div>
            <div className="rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 p-3.5">
              <div className="text-xs text-stone-500 dark:text-stone-400">Thời gian</div>
              <div className="text-lg font-bold font-mono text-stone-900 dark:text-stone-100 mt-0.5">
                50 phút
              </div>
            </div>
            <div className="rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 p-3.5 col-span-2 sm:col-span-1">
              <div className="text-xs text-stone-500 dark:text-stone-400">Thang điểm</div>
              <div className="text-lg font-bold font-mono text-stone-900 dark:text-stone-100 mt-0.5">
                10.0 điểm
              </div>
            </div>
          </div>

          <ul className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 space-y-1.5 list-disc pl-5">
            <li>Không hiển thị đáp án trong lúc làm bài; nộp bài để chấm điểm ngay lập tức.</li>
            <li>Các câu làm sai sẽ tự động lưu vào mục <strong>Ôn câu sai</strong> để luyện lại.</li>
            <li>Hỗ trợ bảng nhảy nhanh 1–40 và xem bài đọc song song tiện lợi.</li>
          </ul>

          <button
            type="button"
            onClick={startNewExam}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold bg-teal-700 text-white hover:bg-teal-800 transition-colors cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            Bắt đầu làm bài
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Sticky Exam Status & Timer Bar */}
      <div className="sticky top-[106px] sm:top-[100px] z-20 rounded-xl border border-stone-200 dark:border-stone-800 bg-white/95 dark:bg-stone-900/95 backdrop-blur-md p-3 shadow-xs">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-3">
            <div
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-mono text-sm font-bold ${
                submitted
                  ? 'bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-200'
                  : remainingSec <= 60
                    ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300 animate-pulse'
                    : remainingSec <= 300
                      ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                      : 'bg-teal-50 text-teal-800 dark:bg-teal-950 dark:text-teal-300'
              }`}
            >
              <Clock className="w-4 h-4" />
              {formatTimer(remainingSec)}
            </div>

            <span className="text-xs sm:text-sm text-stone-600 dark:text-stone-400">
              Đã chọn{' '}
              <strong className="font-mono text-stone-900 dark:text-stone-100">
                {answeredCount}/{exam.questions.length}
              </strong>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPaletteOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer"
            >
              <Grid3X3 className="w-4 h-4" />
              Bảng câu hỏi
            </button>

            {!submitted ? (
              <button
                type="button"
                onClick={() => {
                  if (answeredCount < exam.questions.length) {
                    setConfirmSubmit(true);
                  } else {
                    finalizeExam();
                  }
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold bg-teal-700 text-white hover:bg-teal-800 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                Nộp bài
              </button>
            ) : (
              <button
                type="button"
                onClick={startNewExam}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold bg-teal-700 text-white hover:bg-teal-800 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Đề mới
              </button>
            )}
          </div>
        </div>

        {/* Jump-to-Question Palette */}
        {paletteOpen && (
          <div className="mt-3 pt-3 border-t border-stone-200 dark:border-stone-800">
            <div className="grid grid-cols-8 sm:grid-cols-10 md:grid-cols-20 gap-1.5">
              {exam.questions.map((q, idx) => {
                const picked = answers[q.id];
                const isOk = picked === q.correct;
                let btnStyle =
                  'bg-stone-100 text-stone-700 border-stone-200 dark:bg-stone-800 dark:text-stone-300 dark:border-stone-700';
                if (submitted) {
                  btnStyle = isOk
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-rose-600 text-white border-rose-600';
                } else if (picked) {
                  btnStyle = 'bg-teal-600 text-white border-teal-600';
                }

                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => scrollToQuestion(q.id)}
                    className={`h-8 rounded-md border text-xs font-mono font-semibold transition-transform hover:scale-105 cursor-pointer ${btnStyle}`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Post-Submit Score Summary */}
      {submitted && summary && (
        <section className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-5 sm:p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-teal-50 dark:bg-teal-950/70 border border-teal-200 dark:border-teal-800 flex items-center justify-center shrink-0">
                <Trophy className="w-7 h-7 text-teal-700 dark:text-teal-400" />
              </div>
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                  Kết quả bài thi thử
                </div>
                <div className="flex items-baseline gap-2.5 mt-0.5">
                  <span className="text-3xl font-bold font-mono text-teal-700 dark:text-teal-400">
                    {summary.score10}
                  </span>
                  <span className="text-sm text-stone-500 dark:text-stone-400">/ 10.0 điểm</span>
                </div>
                <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 mt-0.5">
                  Đúng{' '}
                  <strong className="text-emerald-700 dark:text-emerald-400">
                    {summary.correct}/{summary.total}
                  </strong>{' '}
                  câu · Thời gian làm bài:{' '}
                  <strong className="font-mono">{formatTimer(summary.timeUsed)}</strong>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setReviewOnlyWrong(false)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  !reviewOnlyWrong
                    ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900'
                    : 'bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-300'
                }`}
              >
                Tất cả ({summary.total})
              </button>
              <button
                type="button"
                onClick={() => setReviewOnlyWrong(true)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  reviewOnlyWrong
                    ? 'bg-rose-600 text-white'
                    : 'bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-300'
                }`}
              >
                Chỉ câu sai ({summary.total - summary.correct})
              </button>
            </div>
          </div>

          {/* Breakdown by Unit & Type */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-stone-100 dark:border-stone-800">
            <div className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                Theo Unit
              </h3>
              <div className="flex flex-wrap gap-2">
                {UNITS.map((u) => {
                  const s = summary.byUnit[u];
                  return (
                    <div
                      key={u}
                      className="px-3 py-1.5 rounded-lg bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 text-xs"
                    >
                      <span className="font-semibold text-stone-800 dark:text-stone-200">{u}:</span>{' '}
                      <span className="font-mono text-emerald-700 dark:text-emerald-400 font-semibold">
                        {s.correct}/{s.total}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                Theo Dạng bài
              </h3>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(summary.byType) as SectionType[]).map((t) => {
                  const s = summary.byType[t]!;
                  return (
                    <div
                      key={t}
                      className="px-3 py-1.5 rounded-lg bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 text-xs"
                    >
                      <span className="text-stone-700 dark:text-stone-300">
                        {SECTION_TYPE_LABELS[t]}:
                      </span>{' '}
                      <span className="font-mono font-semibold text-stone-900 dark:text-stone-100">
                        {s.correct}/{s.total}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Exam Blocks */}
      <div className="space-y-8">
        {exam.blocks.map((block) => {
          const questionsToShow =
            submitted && reviewOnlyWrong
              ? block.questions.filter((q) => answers[q.id] !== q.correct)
              : block.questions;

          if (questionsToShow.length === 0) return null;

          const hasPassage = Boolean(isPassageType(block.section.type) && block.section.passage);
          const mobileOpen = Boolean(openMobilePassages[block.id]);

          const blockSelections: Record<string, ChoiceKey | undefined> = {};
          for (const q of block.questions) {
            blockSelections[q.id] = answers[q.id];
          }

          return (
            <section key={block.id} className="space-y-3">
              <div className="border-b border-stone-200 dark:border-stone-800 pb-2">
                <h3 className="text-base font-bold text-stone-900 dark:text-stone-100">
                  {block.section.exerciseTitle}
                </h3>
                <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                  Câu {block.startIndex} – {block.startIndex + block.questions.length - 1} ·{' '}
                  {SECTION_TYPE_LABELS[block.section.type]}
                </p>
              </div>

              {hasPassage ? (
                <div className="space-y-3">
                  {/* Mobile collapsible passage */}
                  <div className="lg:hidden rounded-xl border border-teal-200 dark:border-teal-800 bg-white dark:bg-stone-900 overflow-hidden">
                    <button
                      type="button"
                      onClick={() =>
                        setOpenMobilePassages((prev) => ({
                          ...prev,
                          [block.id]: !prev[block.id],
                        }))
                      }
                      className="w-full flex items-center justify-between px-4 py-2.5 text-sm font-semibold text-teal-800 dark:text-teal-300 cursor-pointer"
                    >
                      <span className="flex items-center gap-2">
                        <BookOpen className="w-4 h-4" />
                        {mobileOpen ? 'Thu gọn bài đọc' : 'Xem bài đọc'}
                      </span>
                      {mobileOpen ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>
                    {mobileOpen && (
                      <div className="px-4 pb-4 pt-2 border-t border-stone-200 dark:border-stone-800 max-h-[55vh] overflow-y-auto study-scroll">
                        <PassageView
                          section={block.section}
                          selections={blockSelections}
                          showResults={submitted}
                          onSelectBlank={scrollToQuestion}
                        />
                      </div>
                    )}
                  </div>

                  {/* Desktop split-screen */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                    <aside className="hidden lg:block lg:col-span-6 sticky top-[170px] max-h-[calc(100vh-190px)] overflow-y-auto study-scroll rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-5">
                      <PassageView
                        section={block.section}
                        selections={blockSelections}
                        showResults={submitted}
                        onSelectBlank={scrollToQuestion}
                      />
                    </aside>

                    <div className="lg:col-span-6 space-y-3.5">
                      {questionsToShow.map((q) => {
                        const examNumber =
                          block.startIndex + block.questions.findIndex((item) => item.id === q.id);
                        return (
                          <QuestionCard
                            key={q.id}
                            question={q}
                            displayNumber={examNumber}
                            selected={answers[q.id]}
                            starred={progress[q.id]?.starred}
                            showResult={submitted}
                            onSelect={(choice) => {
                              if (submitted) return;
                              setAnswers((prev) => ({ ...prev, [q.id]: choice }));
                            }}
                            onToggleStar={() => onToggleStar(q.id)}
                          />
                        );
                      })}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="max-w-3xl mx-auto space-y-3.5">
                  {questionsToShow.map((q) => {
                    const examNumber =
                      block.startIndex + block.questions.findIndex((item) => item.id === q.id);
                    return (
                      <QuestionCard
                        key={q.id}
                        question={q}
                        displayNumber={examNumber}
                        selected={answers[q.id]}
                        starred={progress[q.id]?.starred}
                        showResult={submitted}
                        onSelect={(choice) => {
                          if (submitted) return;
                          setAnswers((prev) => ({ ...prev, [q.id]: choice }));
                        }}
                        onToggleStar={() => onToggleStar(q.id)}
                      />
                    );
                  })}
                </div>
              )}
            </section>
          );
        })}
      </div>

      {/* Bottom Submit CTA */}
      {!submitted && (
        <div className="flex justify-center pt-4">
          <button
            type="button"
            onClick={() => {
              if (answeredCount < exam.questions.length) {
                setConfirmSubmit(true);
              } else {
                finalizeExam();
              }
            }}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold bg-teal-700 text-white hover:bg-teal-800 shadow-xs cursor-pointer"
          >
            <CheckCircle2 className="w-4.5 h-4.5" />
            Nộp bài thi ({answeredCount}/{exam.questions.length} câu)
          </button>
        </div>
      )}

      {/* Confirm Submit Modal */}
      {confirmSubmit && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl max-w-sm w-full p-5 shadow-xl">
            <h3 className="text-base font-bold text-stone-900 dark:text-stone-100">
              Vẫn còn {exam.questions.length - answeredCount} câu chưa làm
            </h3>
            <p className="mt-2 text-sm text-stone-600 dark:text-stone-400">
              Bạn có chắc chắn muốn nộp bài ngay bây giờ không?
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmSubmit(false)}
                className="px-3.5 py-2 text-sm font-medium rounded-lg text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer"
              >
                Làm tiếp
              </button>
              <button
                type="button"
                onClick={finalizeExam}
                className="px-3.5 py-2 text-sm font-semibold rounded-lg bg-teal-700 text-white hover:bg-teal-800 cursor-pointer"
              >
                Nộp bài ngay
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
