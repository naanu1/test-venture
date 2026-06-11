/**
 * modules/programs/types.ts
 * TypeScript interfaces for the Programs module.
 */

export interface Program {
  id: string;
  name: string;
  type: '5-day' | '10-week' | '12-week' | 'custom';
  description: string | null;
  published: boolean;
  created_at: string;
}

export interface WorkbookTemplate {
  id: string;
  program_id: string;
  created_by: string;
  title: string;
  day_number: number;
  syllabus_data: Record<string, any>;
  workbook_data: WorkbookQuestion[];
  is_published: boolean;
  created_at: string;
}

export interface WorkbookQuestion {
  id: string;
  question: string;
  type: 'text' | 'textarea' | 'radio' | 'checkbox';
  options?: string[];
  required?: boolean;
}
