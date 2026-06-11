export type SyllabusStatus = 'draft' | 'published';
export type ProgramStatus = 'upcoming' | 'active' | 'completed';
export type DayColorTheme = 'blue' | 'purple' | 'green' | 'orange' | 'red';
export type SyllabusStructureType = 'daily' | 'weekly';

export interface SyllabusOutcome {
  number: string;
  title: string;
  description: string;
}

export interface WorkbookSection {
  id: string;
  number: number;
  title: string;
  placeholder: string;
  example?: string;
}

export interface MaterialItem {
  name: string;
  url?: string;
}

export interface LessonContent {
  title?: string;
  subtitle?: string;
  body?: string;
  notes?: string;
}

/** True if any course content field has text. */
export function hasLessonContent(lc?: LessonContent | null): boolean {
  if (!lc) return false;
  return Boolean(
    lc.title?.trim() || lc.subtitle?.trim() || lc.body?.trim() || lc.notes?.trim()
  );
}

/** Parse lesson_content from DB (JSONB object or legacy string). */
export function parseLessonContent(raw: unknown): LessonContent | null {
  if (!raw) return null;
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      return hasLessonContent(parsed) ? parsed : null;
    } catch {
      return raw.trim() ? { body: raw } : null;
    }
  }
  if (typeof raw === 'object') {
    const lc = raw as LessonContent;
    return hasLessonContent(lc) ? lc : null;
  }
  return null;
}

export interface SyllabusActivity {
  id: string;
  day_id: string;
  activity_number: number;
  title: string;
  duration_minutes: number | null;
  description: string | null;
  materials: MaterialItem[];
  outcome: string | null;
  workbook_sections: WorkbookSection[];
  lesson_content?: LessonContent | null;
  created_at?: string;
}

export interface SyllabusDay {
  id: string;
  syllabus_id: string;
  day_number: number;
  week_number?: number;
  title: string;
  subtitle: string | null;
  color_theme: DayColorTheme;
  duration_hours: number | null;
  learning_objectives: string[];
  key_content: string[];
  activities?: SyllabusActivity[];
  created_at?: string;
}

export interface Syllabus {
  id: string;
  name: string;
  subtitle: string | null;
  description: string | null;
  badge_label: string;
  outcomes: SyllabusOutcome[];
  status: SyllabusStatus;
  structure_type?: SyllabusStructureType;
  total_weeks?: number;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  days?: SyllabusDay[];
}

export interface ProgramWithSyllabus {
  id: string;
  name: string;
  type: string;
  description: string | null;
  published: boolean;
  syllabus_id: string | null;
  start_date: string | null;
  end_date: string | null;
  status: ProgramStatus;
  max_participants: number | null;
  created_at: string;
  updated_at?: string;
  syllabi?: Syllabus | null;
}

export const DAY_COLOR_MAP: Record<DayColorTheme, { bg: string; border: string; text: string; icon: string }> = {
  blue: { bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-700', icon: 'bg-blue-600' },
  purple: { bg: 'bg-purple-50', border: 'border-purple-200', text: 'text-purple-700', icon: 'bg-purple-600' },
  green: { bg: 'bg-emerald-50', border: 'border-emerald-200', text: 'text-emerald-700', icon: 'bg-emerald-600' },
  orange: { bg: 'bg-orange-50', border: 'border-orange-200', text: 'text-orange-700', icon: 'bg-orange-600' },
  red: { bg: 'bg-red-50', border: 'border-red-200', text: 'text-red-700', icon: 'bg-red-600' },
};

/** Normalize legacy string materials to { name, url } objects. */
export function normalizeMaterial(m: string | MaterialItem): MaterialItem {
  if (typeof m === 'string') return { name: m, url: '' };
  return { name: m.name || '', url: m.url || '' };
}

export function normalizeMaterials(raw: unknown): MaterialItem[] {
  if (!Array.isArray(raw)) return [];
  return raw.map(normalizeMaterial);
}
