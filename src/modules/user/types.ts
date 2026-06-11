/**
 * modules/user/types.ts
 * TypeScript interfaces for the User (Student/Founder) module.
 */

export interface Venture {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  stage: string;
  lean_canvas: Record<string, any> | null;
  personas: PersonaData[] | null;
  gtm: string | null;
  business_model: string | null;
  validation_score: number;
  readiness_score: number;
  ai_version: number;
  ai_analysis_history: AnalysisSnapshot[];
  pitch_video_url: string | null;
  pitch_deck_url: string | null;
  pitch_summary: string | null;
  pitch_status: 'draft' | 'submitted' | 'reviewed';
  created_at: string;
}

export interface PersonaData {
  name: string;
  age: number;
  occupation: string;
  pain_points: string;
  goals: string;
  behavior: string;
  quote?: string;
}

export interface AnalysisSnapshot {
  version: number;
  timestamp: string;
  trigger: string;
  validation_score: number;
  readiness_score: number;
}

export type WorkbookSubmissionStatus =
  | 'draft'
  | 'submitted'
  | 'in_review'
  | 'approved'
  | 'rejected'
  | 'pending'
  | 'completed';

export interface WorkbookSubmission {
  id: string;
  user_id: string;
  venture_id: string | null;
  template_id: string;
  activity_id?: string | null;
  day_number: number;
  activity_name: string;
  sections_data: WorkbookAnswer[];
  status: WorkbookSubmissionStatus;
  submitted_at?: string | null;
  reviewed_at?: string | null;
  reviewer_notes?: string | null;
  created_at: string;
  updated_at: string;
}

export interface WorkbookAnswer {
  question_id: string;
  question: string;
  answer: string;
}
