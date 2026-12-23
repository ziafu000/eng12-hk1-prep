import rawData from './questions.json';
import type {
  ChoiceKey,
  QuestionItem,
  RawDataset,
  SectionItem,
  SectionType,
  UnitName,
} from '../types';

const dataset = rawData as RawDataset;

export const CHOICES: ChoiceKey[] = ['A', 'B', 'C', 'D'];

export const UNITS: UnitName[] = ['Unit 3', 'Unit 4', 'Unit 5', 'Reading 10×10'];

export const UNIT_TITLES: Record<UnitName, string> = {
  'Unit 3': 'The Green Movement',
  'Unit 4': 'Urbanisation',
  'Unit 5': 'The World of Work',
  'Reading 10×10': 'Đề Tổng Hợp Reading (10 bài × 10 câu)',
};

export const UNIT_SHORT_LABELS: Record<UnitName, string> = {
  'Unit 3': 'U3',
  'Unit 4': 'U4',
  'Unit 5': 'U5',
  'Reading 10×10': 'R10×10',
};

export const SECTION_TYPE_LABELS: Record<SectionType, string> = {
  mcq: 'Vocab & Grammar',
  cloze_short: 'Cloze ngắn',
  cloze_clause: 'Điền mệnh đề',
  arrangement: 'Sắp xếp câu',
  reading: 'Đọc hiểu',
  closest_meaning: 'Đồng nghĩa',
};

export const SECTION_TYPE_ORDER: SectionType[] = [
  'mcq',
  'cloze_short',
  'cloze_clause',
  'arrangement',
  'reading',
  'closest_meaning',
];

export function isPassageType(type: SectionType): boolean {
  return type === 'reading' || type === 'cloze_short' || type === 'cloze_clause';
}

export function formatPageRange(start: number, end: number): string {
  return start === end ? `Trang ${start}` : `Trang ${start}–${end}`;
}

let globalIdx = 0;

export const SECTIONS: SectionItem[] = dataset.sections.map((rawSection) => {
  const questions: QuestionItem[] = rawSection.questions.map((q) => {
    globalIdx += 1;
    return {
      ...q,
      id: `${rawSection.id}::${q.number}`,
      sectionId: rawSection.id,
      unit: rawSection.unit,
      unitTitle: rawSection.unitTitle,
      sectionType: rawSection.type,
      exerciseTitle: rawSection.exerciseTitle,
      globalIndex: globalIdx,
    };
  });
  return {
    ...rawSection,
    questions,
  };
});

export const ALL_QUESTIONS: QuestionItem[] = SECTIONS.flatMap((s) => s.questions);

export const SECTIONS_BY_ID: Record<string, SectionItem> = Object.fromEntries(
  SECTIONS.map((s) => [s.id, s])
);

export const QUESTIONS_BY_ID: Record<string, QuestionItem> = Object.fromEntries(
  ALL_QUESTIONS.map((q) => [q.id, q])
);

export const TOTAL_QUESTIONS = ALL_QUESTIONS.length;
export const TRAP_QUESTIONS_COUNT = ALL_QUESTIONS.filter((q) => q.pencilMismatch).length;
export const AI_VERIFIED_COUNT = ALL_QUESTIONS.filter(
  (q) => q.answerSource === 'ai_verified'
).length;
