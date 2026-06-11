/**
 * modules/admin/types.ts
 * TypeScript interfaces for the Admin module.
 */

export interface AdminUser {
  id: string;
  full_name: string | null;
  email: string;
  role: 'user' | 'admin' | 'faculty';
  approval_status: 'pending' | 'approved' | 'rejected';
  created_at: string;
  last_active: string | null;
  applications?: Application[];
  program_enrollments?: ProgramEnrollment[];
  ventures?: VentureProgress[];
  workbooks?: WorkbookProgress[];
}

export interface Application {
  id: string;
  idea_data: Record<string, any>;
  work_experience: Record<string, any>;
  segment: string | null;
  country: string | null;
  city: string | null;
  program_id: string | null;
  status: 'new' | 'reviewed' | 'accepted' | 'rejected';
}

export interface ProgramEnrollment {
  program_id: string;
  programs?: { name: string; type: string };
}

export interface VentureProgress {
  id: string;
  validation_score: number;
  readiness_score: number;
  ai_version: number;
}

export interface WorkbookProgress {
  id: string;
  status: 'pending' | 'completed';
  day_number: number;
}

export interface FacultyPermissions {
  can_create_workbooks: boolean;
  can_review_workbooks: boolean;
}
