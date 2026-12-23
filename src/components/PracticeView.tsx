import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Filter,
  Keyboard,
  X,
} from 'lucide-react';
import {
  AI_VERIFIED_COUNT,
  CHOICES,
  SECTION_TYPE_LABELS,
  SECTION_TYPE_ORDER,
  SECTIONS,
  TOTAL_QUESTIONS,
  TRAP_QUESTIONS_COUNT,
  UNITS,
  formatPageRange,
  isPassageType,
} from '../data/dataset';
import type {
  ChoiceKey,
  ProgressMap,
  QuestionItem,
  SectionItem,
  SectionType,
  StatusFilter,
  UnitName,
} from '../types';
import { QuestionCard } from './QuestionCard';
import { PassageView } from './RichText';

interface PracticeViewProps {
  progress: ProgressMap;
  initialStatusFilter?: StatusFilter;
  onStatusFilterConsumed?: () => void;
  onAnswer: (questionId: string, choice: ChoiceKey, isCorrect: boolean) => void;
  onToggleStar: (questionId: string) => void;
  onClearSelection: (questionId: string) => void;
}

export const PracticeView: React.FC<PracticeViewProps> = ({
  progress,
  initialStatusFilter,
  onStatusFilterConsumed,
  onAnswer,
  onToggleStar,
  onClearSelection,
}) => {
  const [unitFilter, setUnitFilter] = useState<UnitName | 'all'>('all');
  const [typeFilter, setTypeFilter] = useState<SectionType | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [selectedSectionId, setSelectedSectionId] = useState<string>(SECTIONS[0]?.id ?? '');
  const [activeQuestionId, setActiveQuestionId] = useState<string>('');
  const [mobilePassageOpen, setMobilePassageOpen] = useState(false);

  // Allow external trigger (e.g. "Luyện 82 câu hay nhầm" from Mistake Drill)
  useEffect(() => {
    if (initialStatusFilter) {
      setUnitFilter('all');
      setTypeFilter('all');
      setStatusFilter(initialStatusFilter);
      setSelectedSectionId('ALL_MATCHING');
      onStatusFilterConsumed?.();
    }
  }, [initialStatusFilter, onStatusFilterConsumed]);

  const matchesStatus = (q: QuestionItem, status: StatusFilter): boolean => {
    const p = progress[q.id];
    switch (status) {
      case 'all':
        return true;
      case 'unanswered':
        return !p?.selected;
      case 'wrong':
        return Boolean(p?.selected && p.selected !== q.correct);
      case 'starred':
        return Boolean(p?.starred);
      case 'trap':
        return q.pencilMismatch;
      case 'ai_verified':
        return q.answerSource === 'ai_verified';
    }
  };

  // Sections matching Unit + Type + having at least 1 question matching Status
  const filteredSections = useMemo(() => {
    return SECTIONS.filter((sec) => {
      if (unitFilter !== 'all' && sec.unit !== unitFilter) return false;
      if (typeFilter !== 'all' && sec.type !== typeFilter) return false;
      if (statusFilter !== 'all') {
        return sec.questions.some((q) => matchesStatus(q, statusFilter));
      }
      return true;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unitFilter, typeFilter, statusFilter, progress]);

  // Keep selectedSectionId valid when filters change
  useEffect(() => {
    if (selectedSectionId === 'ALL_MATCHING') {
      if (statusFilter === 'all' && filteredSections.length > 0) {
        setSelectedSectionId(filteredSections[0].id);
      }
      return;
    }
    if (!filteredSections.some((s) => s.id === selectedSectionId)) {
      if (statusFilter !== 'all') {
        setSelectedSectionId('ALL_MATCHING');
      } else {
        setSelectedSectionId(filteredSections[0]?.id ?? '');
      }
    }
  }, [filteredSections, selectedSectionId, statusFilter]);

  const currentSection: SectionItem | null = useMemo(() => {
    if (selectedSectionId === 'ALL_MATCHING') return null;
    return filteredSections.find((s) => s.id === selectedSectionId) ?? null;
  }, [filteredSections, selectedSectionId]);

  const visibleQuestions: QuestionItem[] = useMemo(() => {
    if (selectedSectionId === 'ALL_MATCHING') {
      return filteredSections.flatMap((s) =>
        s.questions.filter((q) => matchesStatus(q, statusFilter))
      );
    }
    if (!currentSection) return [];
    return currentSection.questions.filter((q) => matchesStatus(q, statusFilter));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedSectionId, filteredSections, currentSection, statusFilter, progress]);

  // Keep activeQuestionId inside visibleQuestions
  useEffect(() => {
    if (visibleQuestions.length === 0) {
      setActiveQuestionId('');
      return;
    }
    if (!visibleQuestions.some((q) => q.id === activeQuestionId)) {
      setActiveQuestionId(visibleQuestions[0].id);
    }
  }, [visibleQuestions, activeQuestionId]);

  // Close mobile passage drawer when changing sections
  useEffect(() => {
    setMobilePassageOpen(false);
  }, [selectedSectionId]);

  // Keyboard shortcuts: A/B/C/D or 1/2/3/4 for active question, J/K for next/prev
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (!activeQuestionId || visibleQuestions.length === 0) return;

      const key = e.key.toUpperCase();
      let choice: ChoiceKey | null = null;
      if (key === 'A' || key === '1') choice = 'A';
      else if (key === 'B' || key === '2') choice = 'B';
      else if (key === 'C' || key === '3') choice = 'C';
      else if (key === 'D' || key === '4') choice = 'D';

      if (choice) {
        const q = visibleQuestions.find((item) => item.id === activeQuestionId);
        if (q) {
          e.preventDefault();
          onAnswer(q.id, choice, choice === q.correct);
        }
        return;
      }

      if (key === 'J' || e.key === 'ArrowDown') {
        const idx = visibleQuestions.findIndex((item) => item.id === activeQuestionId);
        if (idx >= 0 && idx < visibleQuestions.length - 1) {
          const next = visibleQuestions[idx + 1];
          setActiveQuestionId(next.id);
          document
            .getElementById(`q-${next.id}`)
            ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      } else if (key === 'K' || e.key === 'ArrowUp') {
        const idx = visibleQuestions.findIndex((item) => item.id === activeQuestionId);
        if (idx > 0) {
          const prev = visibleQuestions[idx - 1];
          setActiveQuestionId(prev.id);
          document
            .getElementById(`q-${prev.id}`)
            ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeQuestionId, visibleQuestions, onAnswer]);

  const currentSectionIndex = currentSection
    ? filteredSections.findIndex((s) => s.id === currentSection.id)
    : -1;

  const showSplitPassage = Boolean(
    currentSection && isPassageType(currentSection.type) && currentSection.passage
  );

  const sectionSelections: Record<string, ChoiceKey | undefined> = useMemo(() => {
    const map: Record<string, ChoiceKey | undefined> = {};
    if (currentSection) {
      for (const q of currentSection.questions) {
        map[q.id] = progress[q.id]?.selected;
      }
    }
    return map;
  }, [currentSection, progress]);

  const handleBlankJump = (questionId: string) => {
    setActiveQuestionId(questionId);
    setMobilePassageOpen(false);
    const el = document.getElementById(`q-${questionId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const hasActiveFilters =
    unitFilter !== 'all' || typeFilter !== 'all' || statusFilter !== 'all';

  const statusOptions: Array<{ value: StatusFilter; label: string }> = [
    { value: 'all', label: 'Tất cả' },
    { value: 'unanswered', label: 'Chưa làm' },
    { value: 'wrong', label: 'Đang sai' },
    { value: 'starred', label: 'Đánh dấu sao' },
    { value: 'trap', label: `Câu hay nhầm (${TRAP_QUESTIONS_COUNT})` },
    { value: 'ai_verified', label: `Chưa có bút đỏ GV (${AI_VERIFIED_COUNT})` },
  ];

  // Group filtered sections by unit for clean <optgroup> picker
  const sectionsByUnit = useMemo(() => {
    const groups = Object.fromEntries(
      UNITS.map((u) => [u, [] as SectionItem[]])
    ) as Record<UnitName, SectionItem[]>;
    for (const s of filteredSections) {
      groups[s.unit].push(s);
    }
    return groups;
  }, [filteredSections]);

  return (
    <div className="space-y-4">
      {/* Filter Panel */}
      <section className="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-3.5 sm:p-4 space-y-3">
        {/* Unit + Section Picker Row */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Unit pills */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs font-medium text-stone-500 dark:text-stone-400 mr-1 flex items-center gap-1">
              <Filter className="w-3.5 h-3.5" />
              Unit:
            </span>
            {(['all', ...UNITS] as const).map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => setUnitFilter(u)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  unitFilter === u
                    ? 'bg-teal-700 text-white dark:bg-teal-600'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200 dark:bg-stone-800 dark:text-stone-300 dark:hover:bg-stone-700'
                }`}
              >
                {u === 'all' ? 'Tất cả' : u}
              </button>
            ))}
          </div>

          {/* Section dropdown */}
          <div className="flex items-center gap-2 flex-1 lg:max-w-lg">
            <select
              id="section-picker"
              name="section"
              aria-label="Chọn bài tập"
              value={selectedSectionId}
              onChange={(e) => setSelectedSectionId(e.target.value)}
              className="w-full rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-950 px-3 py-1.5 text-xs sm:text-sm text-stone-800 dark:text-stone-200 focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              {statusFilter !== 'all' && (
                <option value="ALL_MATCHING">
                  Tất cả bài khớp bộ lọc ({filteredSections.reduce((acc, s) => acc + s.questions.filter((q) => matchesStatus(q, statusFilter)).length, 0)} câu)
                </option>
              )}
              {UNITS.map((u) => {
                const list = sectionsByUnit[u];
                if (list.length === 0) return null;
                return (
                  <optgroup key={u} label={`${u} — ${list[0].unitTitle}`}>
                    {list.map((s) => {
                      const done = s.questions.filter((q) => progress[q.id]?.selected).length;
                      const shortTitle =
                        s.exerciseTitle.length > 52
                          ? `${s.exerciseTitle.slice(0, 50)}…`
                          : s.exerciseTitle;
                      return (
                        <option key={s.id} value={s.id}>
                          [{formatPageRange(s.pageStart, s.pageEnd)}] {shortTitle} ({done}/
                          {s.questions.length})
                        </option>
                      );
                    })}
                  </optgroup>
                );
              })}
            </select>
          </div>
        </div>

        {/* Type Pills */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-xs font-medium text-stone-500 dark:text-stone-400 mr-1">
            Dạng bài:
          </span>
          <button
            type="button"
            onClick={() => setTypeFilter('all')}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              typeFilter === 'all'
                ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900'
                : 'bg-stone-100 text-stone-700 hover:bg-stone-200 dark:bg-stone-800 dark:text-stone-300 dark:hover:bg-stone-700'
            }`}
          >
            Tất cả
          </button>
          {SECTION_TYPE_ORDER.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                typeFilter === t
                  ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900'
                  : 'bg-stone-100 text-stone-700 hover:bg-stone-200 dark:bg-stone-800 dark:text-stone-300 dark:hover:bg-stone-700'
              }`}
            >
              {SECTION_TYPE_LABELS[t]}
            </button>
          ))}
        </div>

        {/* Status Pills */}
        <div className="flex items-center justify-between gap-2 flex-wrap pt-1 border-t border-stone-100 dark:border-stone-800">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs font-medium text-stone-500 dark:text-stone-400 mr-1">
              Trạng thái:
            </span>
            {statusOptions.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  setStatusFilter(opt.value);
                  if (opt.value !== 'all') {
                    setSelectedSectionId('ALL_MATCHING');
                  }
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  statusFilter === opt.value
                    ? 'bg-amber-600 text-white dark:bg-amber-500 dark:text-stone-950'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200 dark:bg-stone-800 dark:text-stone-300 dark:hover:bg-stone-700'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                setUnitFilter('all');
                setTypeFilter('all');
                setStatusFilter('all');
                setSelectedSectionId(SECTIONS[0]?.id ?? '');
              }}
              className="inline-flex items-center gap-1 text-xs font-medium text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              Xóa bộ lọc
            </button>
          )}
        </div>
      </section>

      {/* Section Title Header */}
      {currentSection ? (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-1">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-semibold uppercase tracking-wider text-teal-700 dark:text-teal-400">
                {currentSection.unit}: {currentSection.unitTitle}
              </span>
              <span className="text-xs font-mono text-stone-500 dark:text-stone-400">
                · {formatPageRange(currentSection.pageStart, currentSection.pageEnd)}
              </span>
            </div>
            <h2 className="text-base sm:text-lg font-bold text-stone-900 dark:text-stone-100 mt-0.5">
              {currentSection.exerciseTitle}
            </h2>
          </div>

          <div className="hidden sm:flex items-center gap-1.5 text-[11px] text-stone-500 dark:text-stone-400 shrink-0">
            <Keyboard className="w-3.5 h-3.5" />
            <span>Phím tắt: {CHOICES.join('/')} hoặc 1–4</span>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between px-1">
          <h2 className="text-base font-bold text-stone-900 dark:text-stone-100">
            Danh sách câu hỏi khớp bộ lọc ({visibleQuestions.length} câu)
          </h2>
          <div className="hidden sm:flex items-center gap-1.5 text-[11px] text-stone-500 dark:text-stone-400">
            <Keyboard className="w-3.5 h-3.5" />
            <span>Phím tắt: A/B/C/D hoặc 1–4</span>
          </div>
        </div>
      )}

      {/* Empty State */}
      {visibleQuestions.length === 0 ? (
        <div className="rounded-xl border border-dashed border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 p-10 text-center">
          <p className="text-sm font-medium text-stone-700 dark:text-stone-300">
            Không có câu hỏi nào khớp với bộ lọc hiện tại.
          </p>
          <button
            type="button"
            onClick={() => {
              setUnitFilter('all');
              setTypeFilter('all');
              setStatusFilter('all');
              setSelectedSectionId(SECTIONS[0]?.id ?? '');
            }}
            className="mt-3 px-4 py-2 rounded-lg text-xs font-semibold bg-teal-700 text-white hover:bg-teal-800 cursor-pointer"
          >
            Xem lại toàn bộ {TOTAL_QUESTIONS} câu
          </button>
        </div>
      ) : showSplitPassage && currentSection ? (
        /* Split-screen Reading / Cloze Layout */
        <div className="relative">
          {/* Mobile Sticky Collapsible Passage Toggle */}
          <div className="lg:hidden sticky top-[116px] z-20 mb-3">
            <div className="rounded-xl border border-teal-200 dark:border-teal-800 bg-white/95 dark:bg-stone-900/95 backdrop-blur-md shadow-sm overflow-hidden">
              <button
                type="button"
                onClick={() => setMobilePassageOpen((v) => !v)}
                className="w-full flex items-center justify-between px-4 py-2.5 text-sm font-semibold text-teal-800 dark:text-teal-300 cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4" />
                  {mobilePassageOpen ? 'Thu gọn bài đọc' : 'Xem bài đọc'}
                  {currentSection.passageTitle ? ` — ${currentSection.passageTitle}` : ''}
                </span>
                {mobilePassageOpen ? (
                  <ChevronUp className="w-4 h-4 shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 shrink-0" />
                )}
              </button>
              {mobilePassageOpen && (
                <div className="px-4 pb-4 pt-2 border-t border-stone-200 dark:border-stone-800 max-h-[55vh] overflow-y-auto study-scroll">
                  <PassageView
                    section={currentSection}
                    selections={sectionSelections}
                    showResults
                    activeQuestionId={activeQuestionId}
                    onSelectBlank={handleBlankJump}
                  />
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Desktop Sticky Left Passage Pane */}
            <aside className="hidden lg:block lg:col-span-6 sticky top-[116px] max-h-[calc(100vh-136px)] overflow-y-auto study-scroll rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-5 sm:p-6">
              <PassageView
                section={currentSection}
                selections={sectionSelections}
                showResults
                activeQuestionId={activeQuestionId}
                onSelectBlank={handleBlankJump}
              />
            </aside>

            {/* Right Questions Pane */}
            <div className="lg:col-span-6 space-y-3.5">
              {visibleQuestions.map((q) => {
                const p = progress[q.id];
                return (
                  <QuestionCard
                    key={q.id}
                    question={q}
                    selected={p?.selected}
                    starred={p?.starred}
                    showResult
                    isActive={activeQuestionId === q.id}
                    onFocus={() => setActiveQuestionId(q.id)}
                    onSelect={(choice) => {
                      setActiveQuestionId(q.id);
                      onAnswer(q.id, choice, choice === q.correct);
                    }}
                    onToggleStar={() => onToggleStar(q.id)}
                    onRetry={() => onClearSelection(q.id)}
                  />
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        /* Standard Single-Column Centered Layout */
        <div className="max-w-3xl mx-auto space-y-3.5">
          {visibleQuestions.map((q) => {
            const p = progress[q.id];
            return (
              <QuestionCard
                key={q.id}
                question={q}
                selected={p?.selected}
                starred={p?.starred}
                showResult
                isActive={activeQuestionId === q.id}
                showInlinePassageButton={selectedSectionId === 'ALL_MATCHING'}
                onFocus={() => setActiveQuestionId(q.id)}
                onSelect={(choice) => {
                  setActiveQuestionId(q.id);
                  onAnswer(q.id, choice, choice === q.correct);
                }}
                onToggleStar={() => onToggleStar(q.id)}
                onRetry={() => onClearSelection(q.id)}
              />
            );
          })}
        </div>
      )}

      {/* Prev / Next Section Navigation */}
      {currentSection && filteredSections.length > 1 && (
        <div className="flex items-center justify-between pt-4 border-t border-stone-200 dark:border-stone-800">
          <button
            type="button"
            disabled={currentSectionIndex <= 0}
            onClick={() => {
              if (currentSectionIndex > 0) {
                setSelectedSectionId(filteredSections[currentSectionIndex - 1].id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-700 dark:text-stone-200 hover:bg-stone-50 dark:hover:bg-stone-800 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            Bài trước
          </button>

          <span className="text-xs font-mono text-stone-500 dark:text-stone-400">
            Bài {currentSectionIndex + 1} / {filteredSections.length}
          </span>

          <button
            type="button"
            disabled={currentSectionIndex >= filteredSections.length - 1}
            onClick={() => {
              if (currentSectionIndex < filteredSections.length - 1) {
                setSelectedSectionId(filteredSections[currentSectionIndex + 1].id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium bg-teal-700 text-white hover:bg-teal-800 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            Bài tiếp theo
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};
