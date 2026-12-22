import { useCallback, useEffect, useMemo, useState } from 'react';
import { ALL_QUESTIONS, QUESTIONS_BY_ID, UNITS } from '../data/dataset';
import type { ChoiceKey, ProgressMap, QuestionProgress, UnitName } from '../types';

const STORAGE_KEY = 'eng12_hk1_prep_v1';
const THEME_KEY = 'eng12_hk1_prep_theme';

const EMPTY_PROGRESS: QuestionProgress = {
  correctCount: 0,
  wrongCount: 0,
  consecutiveCorrect: 0,
  inMistakeQueue: false,
  starred: false,
};

function loadProgress(): ProgressMap {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      return parsed as ProgressMap;
    }
  } catch {
    // Ignore storage read/parse errors
  }
  return {};
}

export function useTheme() {
  const [dark, setDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === 'dark') return true;
      if (saved === 'light') return false;
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (dark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light');
    } catch {
      // Ignore storage write errors
    }
  }, [dark]);

  const toggleTheme = useCallback(() => setDark((prev) => !prev), []);
  return { dark, toggleTheme };
}

export function useProgress() {
  const [progress, setProgress] = useState<ProgressMap>(loadProgress);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore quota errors
    }
  }, [progress]);

  const recordAnswer = useCallback(
    (questionId: string, choice: ChoiceKey, isCorrect: boolean) => {
      setProgress((prev) => {
        const cur = prev[questionId] ?? EMPTY_PROGRESS;
        const nextConsecutive = isCorrect ? cur.consecutiveCorrect + 1 : 0;
        let nextInQueue = cur.inMistakeQueue;
        if (!isCorrect) {
          nextInQueue = true;
        } else if (cur.inMistakeQueue && nextConsecutive >= 2) {
          nextInQueue = false;
        }

        return {
          ...prev,
          [questionId]: {
            ...cur,
            selected: choice,
            correctCount: cur.correctCount + (isCorrect ? 1 : 0),
            wrongCount: cur.wrongCount + (isCorrect ? 0 : 1),
            consecutiveCorrect: nextConsecutive,
            inMistakeQueue: nextInQueue,
            lastAnsweredAt: Date.now(),
          },
        };
      });
    },
    []
  );

  const recordBatchAnswers = useCallback(
    (entries: Array<{ questionId: string; choice: ChoiceKey; isCorrect: boolean }>) => {
      if (entries.length === 0) return;
      setProgress((prev) => {
        const next = { ...prev };
        const now = Date.now();
        for (const { questionId, choice, isCorrect } of entries) {
          const cur = next[questionId] ?? EMPTY_PROGRESS;
          const nextConsecutive = isCorrect ? cur.consecutiveCorrect + 1 : 0;
          let nextInQueue = cur.inMistakeQueue;
          if (!isCorrect) {
            nextInQueue = true;
          } else if (cur.inMistakeQueue && nextConsecutive >= 2) {
            nextInQueue = false;
          }
          next[questionId] = {
            ...cur,
            selected: choice,
            correctCount: cur.correctCount + (isCorrect ? 1 : 0),
            wrongCount: cur.wrongCount + (isCorrect ? 0 : 1),
            consecutiveCorrect: nextConsecutive,
            inMistakeQueue: nextInQueue,
            lastAnsweredAt: now,
          };
        }
        return next;
      });
    },
    []
  );

  const toggleStar = useCallback((questionId: string) => {
    setProgress((prev) => {
      const cur = prev[questionId] ?? EMPTY_PROGRESS;
      return {
        ...prev,
        [questionId]: {
          ...cur,
          starred: !cur.starred,
        },
      };
    });
  }, []);

  const markMastered = useCallback((questionId: string) => {
    setProgress((prev) => {
      const cur = prev[questionId];
      if (!cur) return prev;
      return {
        ...prev,
        [questionId]: {
          ...cur,
          inMistakeQueue: false,
        },
      };
    });
  }, []);

  const clearSelection = useCallback((questionId: string) => {
    setProgress((prev) => {
      const cur = prev[questionId];
      if (!cur) return prev;
      return {
        ...prev,
        [questionId]: {
          ...cur,
          selected: undefined,
        },
      };
    });
  }, []);

  const resetProgress = useCallback(() => {
    setProgress({});
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  }, []);

  const stats = useMemo(() => {
    let answered = 0;
    let latestCorrect = 0;
    let mistakeCount = 0;
    let starredCount = 0;
    let currentlyWrongCount = 0;

    const unitStats: Record<UnitName, { total: number; answered: number; correct: number }> = {
      'Unit 3': { total: 0, answered: 0, correct: 0 },
      'Unit 4': { total: 0, answered: 0, correct: 0 },
      'Unit 5': { total: 0, answered: 0, correct: 0 },
    };

    for (const q of ALL_QUESTIONS) {
      unitStats[q.unit].total += 1;
      const p = progress[q.id];
      if (!p) continue;
      if (p.starred) starredCount += 1;
      if (p.inMistakeQueue) mistakeCount += 1;
      if (p.selected) {
        answered += 1;
        unitStats[q.unit].answered += 1;
        if (p.selected === q.correct) {
          latestCorrect += 1;
          unitStats[q.unit].correct += 1;
        } else {
          currentlyWrongCount += 1;
        }
      }
    }

    const accuracy = answered > 0 ? Math.round((latestCorrect / answered) * 100) : 0;

    return {
      total: ALL_QUESTIONS.length,
      answered,
      latestCorrect,
      accuracy,
      mistakeCount,
      starredCount,
      currentlyWrongCount,
      unitStats,
      units: UNITS,
    };
  }, [progress]);

  const mistakeQuestionIds = useMemo(() => {
    return ALL_QUESTIONS.filter((q) => progress[q.id]?.inMistakeQueue).map((q) => q.id);
  }, [progress]);

  const getQuestionProgress = useCallback(
    (questionId: string): QuestionProgress => progress[questionId] ?? EMPTY_PROGRESS,
    [progress]
  );

  const isCurrentlyWrong = useCallback(
    (questionId: string): boolean => {
      const p = progress[questionId];
      const q = QUESTIONS_BY_ID[questionId];
      return Boolean(p?.selected && q && p.selected !== q.correct);
    },
    [progress]
  );

  return {
    progress,
    stats,
    mistakeQuestionIds,
    getQuestionProgress,
    isCurrentlyWrong,
    recordAnswer,
    recordBatchAnswers,
    toggleStar,
    markMastered,
    clearSelection,
    resetProgress,
  };
}
