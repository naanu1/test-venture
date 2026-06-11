"use server";

import { supabase } from '@/lib/db/supabase';
import { revalidatePath } from 'next/cache';
import { requireRole } from '@/modules/auth/helpers';

export interface CreateProgramInput {
  name: string;
  type: string;
  description: string;
  start_date?: string | null;
  end_date?: string | null;
  status?: 'upcoming' | 'active' | 'completed';
  max_participants?: number | null;
  syllabus_id?: string | null;
}

export async function getPublishedProgramsAction() {
  const { data: programs, error } = await supabase
    .from('programs')
    .select('id, name, type, description')
    .eq('published', true)
    .order('created_at', { ascending: false });

  if (error) {
    console.error("Error fetching programs:", error);
    return [];
  }

  return programs;
}

/**
 * Fetch all programs (Admin)
 */
export async function getProgramsAction() {
  await requireRole('admin');

  const { data, error } = await supabase
    .from('programs')
    .select('*, syllabi(id, name, badge_label, status)')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data;
}

/**
 * Create a new program
 */
export async function createProgramAction(programData: CreateProgramInput) {
  await requireRole('admin');

  const { data, error } = await supabase
    .from('programs')
    .insert({
      name: programData.name.trim(),
      type: programData.type,
      description: programData.description.trim(),
      start_date: programData.start_date || null,
      end_date: programData.end_date || null,
      status: programData.status || 'upcoming',
      max_participants: programData.max_participants || null,
      syllabus_id: programData.syllabus_id || null,
      published: false,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateProgramAction(
  id: string,
  updates: Partial<CreateProgramInput & { published: boolean }>
) {
  await requireRole('admin');

  const { data, error } = await supabase
    .from('programs')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select('*, syllabi(id, name, badge_label, status)')
    .single();

  if (error) throw error;
  return data;
}

export async function getProgramByIdAction(id: string) {
  await requireRole('admin');

  const { data, error } = await supabase
    .from('programs')
    .select('*, syllabi(id, name, subtitle, badge_label, status, description)')
    .eq('id', id)
    .single();

  if (error) throw error;
  return data;
}

/**
 * Fetch workbook templates (Days/Modules) for a program
 */
export async function getWorkbookTemplatesAction(programId: string) {
  await requireRole('admin');

  const { data, error } = await supabase
    .from('workbook_templates')
    .select('*')
    .eq('program_id', programId)
    .order('day_number', { ascending: true });

  if (error) throw error;
  return data || [];
}

/**
 * Create a new workbook template (Day)
 */
export async function createWorkbookTemplateAction(programId: string, dayNumber: number, title: string) {
  const user = await requireRole('admin');

  const { data, error } = await supabase
    .from('workbook_templates')
    .insert([
      {
        program_id: programId,
        created_by: user.id,
        title: title,
        day_number: dayNumber,
        syllabus_data: {},
        workbook_data: []
      }
    ])
    .select()
    .single();

  if (error) throw error;
  return data;
}

/**
 * Fetch a specific workbook template
 */
export async function getWorkbookTemplateByIdAction(id: string) {
  await requireRole('admin');

  const { data, error } = await supabase
    .from('workbook_templates')
    .select('*')
    .eq('id', id)
    .single();

  if (error) throw error;
  return data;
}

/**
 * Update a workbook template
 */
export async function updateWorkbookTemplateAction(id: string, updates: any) {
  await requireRole('admin');

  const { data, error } = await supabase
    .from('workbook_templates')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

/**
 * Toggle publish status of a program
 */
export async function toggleProgramPublishAction(id: string, published: boolean) {
  await requireRole('admin');

  const { data: program } = await supabase
    .from('programs')
    .select('syllabus_id')
    .eq('id', id)
    .single();

  if (published && !program?.syllabus_id) {
    throw new Error('Attach a syllabus before publishing the program.');
  }

  const { data, error } = await supabase
    .from('programs')
    .update({ published, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  revalidatePath('/user/syllabus', 'layout');
  return data;
}

export type ActionResult = { success: true } | { success: false; error: string };

export async function deleteProgramAction(id: string): Promise<ActionResult> {
  await requireRole('admin');

  const { data: enrollments } = await supabase
    .from('program_enrollments')
    .select('id')
    .eq('program_id', id)
    .limit(1);

  if (enrollments && enrollments.length > 0) {
    return { success: false, error: 'Cannot delete: students are enrolled in this program.' };
  }

  const { data: templates } = await supabase
    .from('workbook_templates')
    .select('id')
    .eq('program_id', id);

  if (templates && templates.length > 0) {
    const templateIds = templates.map(t => t.id);
    await supabase.from('workbooks').delete().in('template_id', templateIds);
    await supabase.from('workbook_templates').delete().eq('program_id', id);
  }

  await supabase.from('applications').update({ program_id: null }).eq('program_id', id);

  const { error } = await supabase.from('programs').delete().eq('id', id);
  if (error) return { success: false, error: 'Failed to delete program. Please try again.' };
  return { success: true };
}
