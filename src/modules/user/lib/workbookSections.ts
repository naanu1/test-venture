/** Normalize workbook sections_data (array or object) into readable Q&A pairs. */

export interface ParsedWorkbookSection {
  question: string;
  answer: string;
  type?: string;
}

function parseItem(val: unknown, fallbackQuestion: string): ParsedWorkbookSection | null {
  if (val == null || val === '') return null;

  if (typeof val === 'string') {
    const trimmed = val.trim();
    if (!trimmed) return null;
    return { question: fallbackQuestion, answer: trimmed };
  }

  if (typeof val === 'object' && !Array.isArray(val)) {
    const obj = val as Record<string, unknown>;
    const answer = obj.answer ?? obj.value ?? obj.response;
    if (answer == null || String(answer).trim() === '') return null;
    return {
      question: String(obj.question || obj.question_text || obj.label || fallbackQuestion),
      answer: String(answer),
      type: obj.type ? String(obj.type) : undefined,
    };
  }

  return { question: fallbackQuestion, answer: String(val) };
}

export function parseWorkbookSections(sectionsData: unknown): ParsedWorkbookSection[] {
  if (!sectionsData) return [];

  if (Array.isArray(sectionsData)) {
    return sectionsData
      .map((item, i) => parseItem(item, `Question ${i + 1}`))
      .filter((s): s is ParsedWorkbookSection => s !== null);
  }

  if (typeof sectionsData === 'object') {
    return Object.entries(sectionsData as Record<string, unknown>)
      .map(([key, val]) => parseItem(val, key.replace(/_/g, ' ')))
      .filter((s): s is ParsedWorkbookSection => s !== null);
  }

  return [];
}

export function countWorkbookSections(sectionsData: unknown): number {
  return parseWorkbookSections(sectionsData).length;
}
