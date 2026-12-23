export type ChoiceKey = 'A' | 'B' | 'C' | 'D';

export type SectionType =
  | 'mcq'
  | 'closest_meaning'
  | 'arrangement'
  | 'cloze_short'
  | 'cloze_clause'
  | 'reading';

export type UnitName = 'Unit 3' | 'Unit 4' | 'Unit 5' | 'Reading 10×10';

export type AnswerSource = 'teacher_red_tick' | 'ai_verified';

export interface RawQuestion {
  number: number;
  page: number;
  stem: string;
  options: Record<ChoiceKey, string>;
  correct: ChoiceKey;
  answerSource: AnswerSource;
  pencilMark: ChoiceKey | null;
  pencilMismatch: boolean;
  explanationVi: string;
}

export interface RawSection {
  id: string;
  unit: UnitName;
  unitTitle: string;
  pageStart: number;
  pageEnd: number;
  exerciseTitle: string;
  type: SectionType;
  passageTitle: string | null;
  passage: string | null;
  endsOnNextBatchPage: boolean;
  questions: RawQuestion[];
}

export interface RawDataset {
  sections: RawSection[];
}

export interface QuestionItem extends RawQuestion {
  id: string; // `${sectionId}::${number}`
  sectionId: string;
  unit: UnitName;
  unitTitle: string;
  sectionType: SectionType;
  exerciseTitle: string;
  globalIndex: number; // 1-based index across all questions
}

export interface SectionItem extends Omit<RawSection, 'questions'> {
  questions: QuestionItem[];
}

export interface QuestionProgress {
  selected?: ChoiceKey;
  correctCount: number;
  wrongCount: number;
  consecutiveCorrect: number;
  inMistakeQueue: boolean;
  starred: boolean;
  lastAnsweredAt?: number;
}

export type ProgressMap = Record<string, QuestionProgress>;

export type StudyMode = 'practice' | 'mistakes' | 'mock';

export type StatusFilter =
  | 'all'
  | 'unanswered'
  | 'wrong'
  | 'starred'
  | 'trap'
  | 'ai_verified';
