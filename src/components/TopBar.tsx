import React, { useState } from 'react';
import {
  BookOpen,
  ClipboardCheck,
  Moon,
  RotateCcw,
  Sun,
  AlertTriangle,
  GraduationCap,
} from 'lucide-react';
import { UNIT_SHORT_LABELS } from '../data/dataset';
import type { StudyMode, UnitName } from '../types';

interface TopBarProps {
  mode: StudyMode;
  onModeChange: (mode: StudyMode) => void;
  stats: {
    total: number;
    answered: number;
    accuracy: number;
    mistakeCount: number;
    unitStats: Record<UnitName, { total: number; answered: number; correct: number }>;
    units: UnitName[];
  };
  dark: boolean;
  onToggleTheme: () => void;
  onResetProgress: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  mode,
  onModeChange,
  stats,
  dark,
  onToggleTheme,
  onResetProgress,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);
  const progressPct = Math.round((stats.answered / stats.total) * 100);

  return (
    <>
      <header className="sticky top-0 z-30 bg-white/90 dark:bg-stone-900/90 backdrop-blur-md border-b border-stone-200 dark:border-stone-800">
        <div className="max-w-7xl mx-auto px-3 sm:px-6">
          {/* Row 1: Brand + Stats + Utility actions */}
          <div className="flex items-center justify-between gap-3 py-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-teal-700 dark:bg-teal-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                <GraduationCap className="w-4.5 h-4.5" />
              </div>
              <div className="min-w-0">
                <h1 className="text-sm sm:text-base font-bold text-stone-900 dark:text-stone-100 truncate leading-tight">
                  Tiếng Anh 12 HK1
                </h1>
                <p className="text-[11px] text-stone-500 dark:text-stone-400 truncate">
                  Units 3–5 &amp; Reading 10×10 · {stats.total} câu trắc nghiệm
                </p>
              </div>
            </div>

            {/* Progress & Unit breakdown (desktop) */}
            <div className="hidden md:flex items-center gap-4 text-xs">
              <div className="flex items-center gap-2">
                <span className="font-mono font-semibold text-stone-800 dark:text-stone-200">
                  {stats.answered}/{stats.total}
                </span>
                <div className="w-20 h-1.5 rounded-full bg-stone-200 dark:bg-stone-800 overflow-hidden">
                  <div
                    className="h-full bg-teal-600 dark:bg-teal-500 transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                <span className="text-stone-500 dark:text-stone-400">
                  Đúng{' '}
                  <strong className="text-emerald-700 dark:text-emerald-400 font-mono">
                    {stats.accuracy}%
                  </strong>
                </span>
              </div>

              <div className="h-4 w-px bg-stone-200 dark:bg-stone-800" />

              <div className="flex items-center gap-2">
                {stats.units.map((u) => {
                  const uStat = stats.unitStats[u];
                  return (
                    <span
                      key={u}
                      className="px-2 py-0.5 rounded-md bg-stone-100 dark:bg-stone-800/90 text-stone-600 dark:text-stone-300 font-mono text-[11px]"
                      title={`${u}: Đã làm ${uStat.answered}/${uStat.total}, đúng ${uStat.correct}`}
                    >
                      {UNIT_SHORT_LABELS[u]}:{' '}
                      <strong className="text-stone-900 dark:text-stone-100">
                        {uStat.answered}
                      </strong>
                      /{uStat.total}
                    </span>
                  );
                })}
              </div>
            </div>

            {/* Right controls */}
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={dark ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
                title={dark ? 'Giao diện sáng' : 'Giao diện tối'}
                className="p-2 rounded-lg text-stone-600 hover:text-stone-900 hover:bg-stone-100 dark:text-stone-400 dark:hover:text-stone-100 dark:hover:bg-stone-800 transition-colors cursor-pointer"
              >
                {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                aria-label="Xóa tiến độ"
                title="Đặt lại tiến độ học"
                className="p-2 rounded-lg text-stone-500 hover:text-rose-600 hover:bg-rose-50 dark:text-stone-400 dark:hover:text-rose-400 dark:hover:bg-rose-950/50 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Mobile compact progress strip */}
          <div className="flex md:hidden items-center justify-between gap-2 pb-2 text-[11px] text-stone-600 dark:text-stone-400">
            <div className="flex items-center gap-2">
              <span className="font-mono font-semibold text-stone-800 dark:text-stone-200">
                {stats.answered}/{stats.total}
              </span>
              <span>·</span>
              <span>
                Đúng{' '}
                <strong className="text-emerald-700 dark:text-emerald-400 font-mono">
                  {stats.accuracy}%
                </strong>
              </span>
            </div>
            <div className="flex items-center gap-1.5 font-mono">
              {stats.units.map((u) => {
                const uStat = stats.unitStats[u];
                return (
                  <span
                    key={u}
                    className="px-1.5 py-0.5 rounded bg-stone-100 dark:bg-stone-800 text-[10px]"
                  >
                    {UNIT_SHORT_LABELS[u]}:{uStat.answered}/{uStat.total}
                  </span>
                );
              })}
            </div>
          </div>

          {/* Row 2: Mode Navigation Tabs */}
          <nav className="flex items-center gap-1 -mb-px overflow-x-auto">
            <button
              type="button"
              onClick={() => onModeChange('practice')}
              className={`flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                mode === 'practice'
                  ? 'border-teal-600 text-teal-700 dark:border-teal-400 dark:text-teal-300'
                  : 'border-transparent text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-200'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              Luyện tập
            </button>

            <button
              type="button"
              onClick={() => onModeChange('mistakes')}
              className={`flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                mode === 'mistakes'
                  ? 'border-teal-600 text-teal-700 dark:border-teal-400 dark:text-teal-300'
                  : 'border-transparent text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-200'
              }`}
            >
              <AlertTriangle className="w-4 h-4" />
              Ôn câu sai
              {stats.mistakeCount > 0 && (
                <span className="ml-0.5 px-1.5 py-0.2 rounded-full text-[11px] font-mono font-semibold bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300">
                  {stats.mistakeCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => onModeChange('mock')}
              className={`flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                mode === 'mock'
                  ? 'border-teal-600 text-teal-700 dark:border-teal-400 dark:text-teal-300'
                  : 'border-transparent text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-200'
              }`}
            >
              <ClipboardCheck className="w-4 h-4" />
              Thi thử (40 câu)
            </button>
          </nav>
        </div>
      </header>

      {/* Reset Progress Confirmation Modal */}
      {confirmReset && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl max-w-sm w-full p-5 shadow-xl">
            <h2 className="text-base font-bold text-stone-900 dark:text-stone-100">
              Đặt lại toàn bộ tiến độ?
            </h2>
            <p className="mt-2 text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
              Thao tác này sẽ xóa toàn bộ câu đã làm, danh sách ôn câu sai và các câu đã đánh dấu
              sao trên trình duyệt này.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3.5 py-2 text-sm font-medium rounded-lg text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                }}
                className="px-3.5 py-2 text-sm font-semibold rounded-lg bg-rose-600 text-white hover:bg-rose-700 cursor-pointer"
              >
                Xóa tiến độ
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
