import { SECTIONS, UNITS } from '../data/dataset';
import type { QuestionItem, SectionItem, UnitName } from '../types';

export interface MockExamBlock {
  id: string;
  section: SectionItem;
  questions: QuestionItem[];
  startIndex: number; // 1-based exam question number
}

export interface MockExam {
  createdAt: number;
  durationSeconds: number; // 50 minutes = 3000s
  blocks: MockExamBlock[];
  questions: QuestionItem[];
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Generates a balanced 40-question, 50-minute HK1 exam across Units 3, 4, and 5:
 * - 1 complete Cloze Short passage (~6 questions)
 * - 1 complete Cloze Clause passage (~5 questions)
 * - 1 complete Reading passage (~8–10 questions)
 *   (chosen from 3 different units so each unit contributes a passage!)
 * - 4 Arrangement questions (balanced across Units 3–5)
 * - 3 Closest Meaning questions (1 per Unit)
 * - Remaining (~12–14) Vocab & Grammar MCQ questions balanced to keep Units 3–5 proportional.
 */
export function generateMockExam(): MockExam {
  const TARGET_TOTAL = 40;
  const coreUnits: UnitName[] = ['Unit 3', 'Unit 4', 'Unit 5'];
  const unitOrder = shuffle<UnitName>([...coreUnits]);

  const clozeShortSec = shuffle(
    SECTIONS.filter((s) => s.type === 'cloze_short' && s.unit === unitOrder[0])
  )[0];
  const clozeClauseSec = shuffle(
    SECTIONS.filter((s) => s.type === 'cloze_clause' && s.unit === unitOrder[1])
  )[0];
  const readingPool = SECTIONS.filter(
    (s) => s.type === 'reading' && (s.unit === unitOrder[2] || s.unit === 'Reading 10×10')
  );
  const readingSec = shuffle(
    readingPool.length > 0 ? readingPool : SECTIONS.filter((s) => s.type === 'reading')
  )[0];

  const blocks: MockExamBlock[] = [];
  const usedIds = new Set<string>();
  const unitCounts = Object.fromEntries(
    UNITS.map((u) => [u, 0])
  ) as Record<UnitName, number>;

  const addSectionBlock = (sec: SectionItem | undefined, qs: QuestionItem[]) => {
    if (!sec || qs.length === 0) return;
    for (const q of qs) {
      usedIds.add(q.id);
      unitCounts[q.unit] += 1;
    }
    blocks.push({
      id: `${sec.id}-${blocks.length}`,
      section: sec,
      questions: qs,
      startIndex: 0,
    });
  };

  // Pick standalone questions first for ordering: MCQ -> Closest Meaning -> Arrangement -> Cloze Short -> Cloze Clause -> Reading
  const passageCount =
    (clozeShortSec?.questions.length ?? 0) +
    (clozeClauseSec?.questions.length ?? 0) +
    (readingSec?.questions.length ?? 0);

  // Reserve space for passages, arrangement (4), closest_meaning (3), and fill rest with mcq
  const arrangementTarget = 4;
  const closestTarget = 3;
  const mcqTarget = Math.max(4, TARGET_TOTAL - passageCount - arrangementTarget - closestTarget);

  // Helper to pick N standalone questions balancing units with lowest current count
  const pickBalancedQuestions = (
    type: 'mcq' | 'closest_meaning' | 'arrangement',
    count: number
  ): QuestionItem[] => {
    const poolsByUnit = Object.fromEntries(
      UNITS.map((u) => [u, [] as QuestionItem[]])
    ) as Record<UnitName, QuestionItem[]>;
    for (const sec of SECTIONS) {
      if (sec.type !== type) continue;
      for (const q of sec.questions) {
        if (!usedIds.has(q.id)) {
          poolsByUnit[q.unit].push(q);
        }
      }
    }
    for (const u of UNITS) {
      poolsByUnit[u] = shuffle(poolsByUnit[u]);
    }

    const picked: QuestionItem[] = [];
    // Account for passage units when balancing
    const projectedCounts = Object.fromEntries(
      UNITS.map((u) => [u, unitCounts[u]])
    ) as Record<UnitName, number>;
    if (clozeShortSec) projectedCounts[clozeShortSec.unit] += clozeShortSec.questions.length;
    if (clozeClauseSec) projectedCounts[clozeClauseSec.unit] += clozeClauseSec.questions.length;
    if (readingSec) projectedCounts[readingSec.unit] += readingSec.questions.length;

    while (picked.length < count) {
      const sortedUnits = [...UNITS]
        .filter((u) => poolsByUnit[u].length > 0)
        .sort((a, b) => projectedCounts[a] - projectedCounts[b]);
      if (sortedUnits.length === 0) break;
      const chosenUnit = sortedUnits[0];
      const nextQ = poolsByUnit[chosenUnit].pop();
      if (!nextQ) break;
      picked.push(nextQ);
      usedIds.add(nextQ.id);
      projectedCounts[chosenUnit] += 1;
      unitCounts[chosenUnit] += 1;
    }
    return picked;
  };

  const mcqPicked = pickBalancedQuestions('mcq', mcqTarget);
  const closestPicked = pickBalancedQuestions('closest_meaning', closestTarget);
  const arrangementPicked = pickBalancedQuestions('arrangement', arrangementTarget);

  const syntheticSection = (
    id: string,
    title: string,
    type: 'mcq' | 'closest_meaning' | 'arrangement',
    qs: QuestionItem[]
  ): SectionItem => ({
    id,
    unit: qs[0]?.unit ?? 'Unit 3',
    unitTitle: 'Tổng hợp Units 3–5',
    pageStart: 0,
    pageEnd: 0,
    exerciseTitle: title,
    type,
    passageTitle: null,
    passage: null,
    endsOnNextBatchPage: false,
    questions: qs,
  });

  if (mcqPicked.length > 0) {
    blocks.push({
      id: 'mock-mcq',
      section: syntheticSection(
        'mock-mcq',
        'Phần 1. Từ vựng & Ngữ pháp (Vocab & Grammar)',
        'mcq',
        mcqPicked
      ),
      questions: mcqPicked,
      startIndex: 0,
    });
  }

  if (closestPicked.length > 0) {
    blocks.push({
      id: 'mock-closest',
      section: syntheticSection(
        'mock-closest',
        'Phần 2. Từ đồng nghĩa (Closest in Meaning)',
        'closest_meaning',
        closestPicked
      ),
      questions: closestPicked,
      startIndex: 0,
    });
  }

  if (arrangementPicked.length > 0) {
    blocks.push({
      id: 'mock-arrangement',
      section: syntheticSection(
        'mock-arrangement',
        'Phần 3. Sắp xếp hội thoại / đoạn văn (Arrangement)',
        'arrangement',
        arrangementPicked
      ),
      questions: arrangementPicked,
      startIndex: 0,
    });
  }

  if (clozeShortSec) addSectionBlock(clozeShortSec, clozeShortSec.questions);
  if (clozeClauseSec) addSectionBlock(clozeClauseSec, clozeClauseSec.questions);
  if (readingSec) addSectionBlock(readingSec, readingSec.questions);

  // Assign 1-based exam indices and ensure exact 40 questions if reading was shorter/longer
  let flatQuestions = blocks.flatMap((b) => b.questions);
  if (flatQuestions.length < TARGET_TOTAL) {
    const extra = pickBalancedQuestions('mcq', TARGET_TOTAL - flatQuestions.length);
    if (extra.length > 0 && blocks[0]?.id === 'mock-mcq') {
      blocks[0].questions.push(...extra);
    }
  } else if (flatQuestions.length > TARGET_TOTAL && blocks[0]?.id === 'mock-mcq') {
    const excess = flatQuestions.length - TARGET_TOTAL;
    blocks[0].questions = blocks[0].questions.slice(0, Math.max(1, blocks[0].questions.length - excess));
  }

  let cursor = 1;
  for (const b of blocks) {
    b.startIndex = cursor;
    cursor += b.questions.length;
  }
  flatQuestions = blocks.flatMap((b) => b.questions);

  return {
    createdAt: Date.now(),
    durationSeconds: 50 * 60,
    blocks,
    questions: flatQuestions,
  };
}
