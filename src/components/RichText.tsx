import React from 'react';
import type { ChoiceKey, QuestionItem, SectionItem } from '../types';

interface InlineTextProps {
  text: string;
  blankMap?: Map<
    number,
    {
      question: QuestionItem;
      selected?: ChoiceKey;
      showResult: boolean;
      isActive: boolean;
    }
  >;
  onSelectBlank?: (num: number) => void;
}

const TOKEN_REGEX =
  /(<u>\*\*[\s\S]*?\*\*<\/u>|\*\*<u>[\s\S]*?<\/u>\*\*|\*\*[^*]+?\*\*|<u>[^<]+?<\/u>|\[(?:I|II|III|IV|V|Đoạn\s+\d+)\]|\(\d+\)\s*_{2,})/g;

export const InlineRichText: React.FC<InlineTextProps> = ({
  text,
  blankMap,
  onSelectBlank,
}) => {
  const parts = text.split(TOKEN_REGEX);

  return (
    <>
      {parts.map((part, idx) => {
        if (!part) return null;

        // <u>**...**</u> or **<u>...</u>**
        if (
          (part.startsWith('<u>**') && part.endsWith('**</u>')) ||
          (part.startsWith('**<u>') && part.endsWith('</u>**'))
        ) {
          const inner = part.slice(5, -6);
          return (
            <strong
              key={idx}
              className="font-semibold underline decoration-teal-600/80 dark:decoration-teal-400/80 decoration-2 underline-offset-3 text-stone-950 dark:text-white"
            >
              {inner}
            </strong>
          );
        }

        // **bold**
        if (part.startsWith('**') && part.endsWith('**')) {
          return (
            <strong key={idx} className="font-semibold text-stone-950 dark:text-white">
              {part.slice(2, -2)}
            </strong>
          );
        }

        // <u>underline</u>
        if (part.startsWith('<u>') && part.endsWith('</u>')) {
          return (
            <span
              key={idx}
              className="underline decoration-teal-600/80 dark:decoration-teal-400/80 decoration-2 underline-offset-3 font-medium"
            >
              {part.slice(3, -4)}
            </span>
          );
        }

        // [I], [II], [III], [IV], [V], [Đoạn N]
        if (/^\[(?:I|II|III|IV|V|Đoạn\s+\d+)\]$/.test(part)) {
          return (
            <span
              key={idx}
              className="inline-flex items-center px-1.5 py-0.5 mx-0.5 text-xs font-mono font-semibold rounded bg-amber-100 text-amber-900 border border-amber-300/80 dark:bg-amber-950/70 dark:text-amber-200 dark:border-amber-700/60 align-baseline"
            >
              {part}
            </span>
          );
        }

        // Interactive blank chip (N) _______
        const blankMatch = part.match(/^\((\d+)\)\s*_{2,}$/);
        if (blankMatch) {
          const num = Number(blankMatch[1]);
          const entry = blankMap?.get(num);

          if (!entry) {
            return (
              <span
                key={idx}
                className="inline-flex items-center px-1.5 py-0.5 mx-0.5 text-xs font-mono font-semibold rounded bg-stone-200/80 dark:bg-stone-800 text-stone-700 dark:text-stone-300"
              >
                ({num}) ____
              </span>
            );
          }

          const { question, selected, showResult, isActive } = entry;
          const isCorrect = selected === question.correct;
          const selectedText = selected ? question.options[selected] : null;
          const preview =
            selectedText && selectedText.length > 36
              ? `${selectedText.slice(0, 34)}…`
              : selectedText;

          let chipStyle =
            'bg-stone-100 text-stone-700 border-stone-300 hover:border-teal-500 hover:bg-teal-50/70 dark:bg-stone-800 dark:text-stone-200 dark:border-stone-700 dark:hover:border-teal-500';
          if (selected && showResult) {
            chipStyle = isCorrect
              ? 'bg-emerald-50 text-emerald-800 border-emerald-400 dark:bg-emerald-950/60 dark:text-emerald-200 dark:border-emerald-700'
              : 'bg-rose-50 text-rose-800 border-rose-400 dark:bg-rose-950/60 dark:text-rose-200 dark:border-rose-700';
          } else if (selected) {
            chipStyle =
              'bg-teal-50 text-teal-800 border-teal-400 dark:bg-teal-950/60 dark:text-teal-200 dark:border-teal-700';
          }

          return (
            <button
              key={idx}
              type="button"
              onClick={() => onSelectBlank?.(num)}
              title={
                selectedText
                  ? `Câu (${num}): ${selected}. ${selectedText}`
                  : `Đi tới câu (${num})`
              }
              className={`inline-flex items-center gap-1 px-2 py-0.5 mx-0.5 my-0.5 rounded-md border text-xs sm:text-[13px] font-medium transition-all cursor-pointer align-baseline ${chipStyle} ${
                isActive ? 'ring-2 ring-teal-500 ring-offset-1 dark:ring-offset-stone-900' : ''
              }`}
            >
              <span className="font-mono font-bold">({num})</span>
              {preview ? (
                <span className="font-normal">{preview}</span>
              ) : (
                <span className="opacity-50 tracking-widest">____</span>
              )}
            </button>
          );
        }

        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </>
  );
};

interface PassageViewProps {
  section: SectionItem;
  selections: Record<string, ChoiceKey | undefined>;
  showResults: boolean;
  activeQuestionId?: string;
  onSelectBlank?: (questionId: string) => void;
  compact?: boolean;
}

export const PassageView: React.FC<PassageViewProps> = ({
  section,
  selections,
  showResults,
  activeQuestionId,
  onSelectBlank,
  compact = false,
}) => {
  if (!section.passage) return null;

  const isCloze = section.type === 'cloze_short' || section.type === 'cloze_clause';
  const isReading = section.type === 'reading';

  const blankMap = new Map<
    number,
    {
      question: QuestionItem;
      selected?: ChoiceKey;
      showResult: boolean;
      isActive: boolean;
    }
  >();

  if (isCloze) {
    for (const q of section.questions) {
      blankMap.set(q.number, {
        question: q,
        selected: selections[q.id],
        showResult: showResults,
        isActive: activeQuestionId === q.id,
      });
    }
  }

  const handleBlankClick = (num: number) => {
    const found = section.questions.find((q) => q.number === num);
    if (found && onSelectBlank) {
      onSelectBlank(found.id);
    }
  };

  const paragraphs = section.passage
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  let readingParaIndex = 0;

  return (
    <div className={compact ? 'space-y-2.5 text-sm' : 'space-y-3.5 text-[15px] leading-7'}>
      {section.passageTitle && (
        <h3 className="text-base sm:text-lg font-bold text-stone-900 dark:text-stone-100 tracking-tight pb-1 border-b border-stone-200 dark:border-stone-800">
          {section.passageTitle}
        </h3>
      )}

      {paragraphs.map((para, idx) => {
        const isSourceNote = /^\[(?:Adapted from|Reference:)/i.test(para);
        if (isSourceNote) {
          return (
            <p
              key={idx}
              className="text-xs italic text-stone-500 dark:text-stone-400 text-right pt-1"
            >
              {para}
            </p>
          );
        }

        const showParaBadge = isReading && paragraphs.length > 1;
        if (showParaBadge) readingParaIndex += 1;

        const lines = para.split('\n');

        return (
          <div key={idx} className="text-stone-800 dark:text-stone-200">
            {showParaBadge && (
              <span className="inline-flex items-center px-1.5 py-0.5 mr-2 text-[11px] font-mono font-semibold rounded bg-stone-200/80 text-stone-600 dark:bg-stone-800 dark:text-stone-400 select-none align-middle">
                Đoạn {readingParaIndex}
              </span>
            )}
            {lines.map((line, lIdx) => (
              <React.Fragment key={lIdx}>
                {lIdx > 0 && <br />}
                <InlineRichText
                  text={line}
                  blankMap={isCloze ? blankMap : undefined}
                  onSelectBlank={isCloze ? handleBlankClick : undefined}
                />
              </React.Fragment>
            ))}
          </div>
        );
      })}
    </div>
  );
};
