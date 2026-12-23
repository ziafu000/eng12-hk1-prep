import { useCallback, useState } from 'react';
import { MistakeDrillView } from './components/MistakeDrillView';
import { MockTestView } from './components/MockTestView';
import { PracticeView } from './components/PracticeView';
import { TopBar } from './components/TopBar';
import { TOTAL_QUESTIONS } from './data/dataset';
import { useProgress, useTheme } from './hooks/useProgress';
import type { StatusFilter, StudyMode } from './types';

export default function App() {
  const [mode, setMode] = useState<StudyMode>('practice');
  const [pendingPracticeFilter, setPendingPracticeFilter] = useState<StatusFilter | undefined>(
    undefined
  );

  const { dark, toggleTheme } = useTheme();
  const {
    progress,
    stats,
    mistakeQuestionIds,
    recordAnswer,
    recordBatchAnswers,
    toggleStar,
    markMastered,
    clearSelection,
    resetProgress,
  } = useProgress();

  const handleLoadTrapQuestions = useCallback(() => {
    setPendingPracticeFilter('trap');
    setMode('practice');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleConsumeFilter = useCallback(() => {
    setPendingPracticeFilter(undefined);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-stone-50 dark:bg-stone-950 text-stone-900 dark:text-stone-100">
      <TopBar
        mode={mode}
        onModeChange={(next) => {
          setMode(next);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        stats={stats}
        dark={dark}
        onToggleTheme={toggleTheme}
        onResetProgress={resetProgress}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-5 sm:py-6">
        {mode === 'practice' && (
          <PracticeView
            progress={progress}
            initialStatusFilter={pendingPracticeFilter}
            onStatusFilterConsumed={handleConsumeFilter}
            onAnswer={recordAnswer}
            onToggleStar={toggleStar}
            onClearSelection={clearSelection}
          />
        )}

        {mode === 'mistakes' && (
          <MistakeDrillView
            progress={progress}
            mistakeQuestionIds={mistakeQuestionIds}
            onAnswer={recordAnswer}
            onToggleStar={toggleStar}
            onMarkMastered={markMastered}
            onLoadTrapQuestions={handleLoadTrapQuestions}
            onGoPractice={() => setMode('practice')}
          />
        )}

        {mode === 'mock' && (
          <MockTestView
            progress={progress}
            onRecordBatch={recordBatchAnswers}
            onToggleStar={toggleStar}
          />
        )}
      </main>

      <footer className="border-t border-stone-200 dark:border-stone-800 py-4 text-center text-xs text-stone-500 dark:text-stone-400">
        Tiếng Anh 12 HK1 (Units 3–5 &amp; Reading 10×10) · {TOTAL_QUESTIONS} câu trắc nghiệm · Tiến
        độ lưu tự động trên trình duyệt
      </footer>
    </div>
  );
}
