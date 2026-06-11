/**
 * modules/faculty/types.ts
 * TypeScript interfaces for the Faculty module.
 */

export interface Announcement {
  id: string;
  program_id: string;
  faculty_id: string;
  title: string;
  content: string | null;
  meet_link: string | null;
  scheduled_at: string | null;
  created_at: string;
  is_active: boolean;
  programs?: { name: string; type: string };
}

export interface StudentRecord {
  user_id: string;
  program_id: string;
  users: {
    id: string;
    full_name: string | null;
    email: string;
    approval_status: string;
    last_active: string | null;
  };
  programs: { name: string; type: string };
  workbooks: { id: string; status: string }[];
  venture: { validation_score: number; readiness_score: number; ai_version: number } | null;
  can_review_workbooks: boolean;
}
