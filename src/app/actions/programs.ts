"use server";

import { supabase } from '@/lib/db/supabase';
import { auth } from '@clerk/nextjs/server';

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
  const { userId } = await auth();
  if (!userId) throw new Error('Unauthorized');

  const { data, error } = await supabase
    .from('programs')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data;
}

/**
 * Create a new program
 */
export async function createProgramAction(programData: { name: string; type: string; description: string }) {
  const { userId } = await auth();
  if (!userId) throw new Error('Unauthorized');

  const { data: user } = await supabase
    .from('users')
    .select('role')
    .eq('clerk_id', userId)
    .single();

  if (!user || user.role !== 'admin') {
    throw new Error('Only admins can create programs');
  }

  const { data, error } = await supabase
    .from('programs')
    .insert([
      {
        name: programData.name,
        type: programData.type,
        description: programData.description,
        published: false
      }
    ])
    .select()
    .single();

  if (error) throw error;
  return data;
}

/**
 * Fetch a specific program by ID
 */
export async function getProgramByIdAction(id: string) {
  const { userId } = await auth();
  if (!userId) throw new Error('Unauthorized');

  const { data, error } = await supabase
    .from('programs')
    .select('*')
    .eq('id', id)
    .single();

  if (error) throw error;
  return data;
}

/**
 * Fetch workbook templates (Days/Modules) for a program
 */
export async function getWorkbookTemplatesAction(programId: string) {
  const { userId } = await auth();
  if (!userId) throw new Error('Unauthorized');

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
  const { userId } = await auth();
  if (!userId) throw new Error('Unauthorized');

  const { data: user } = await supabase
    .from('users')
    .select('id, role')
    .eq('clerk_id', userId)
    .single();

  if (!user || user.role !== 'admin') {
    throw new Error('Only admins can create templates');
  }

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
  const { userId } = await auth();
  if (!userId) throw new Error('Unauthorized');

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
  const { userId } = await auth();
  if (!userId) throw new Error('Unauthorized');

  const { data: user } = await supabase
    .from('users')
    .select('role')
    .eq('clerk_id', userId)
    .single();

  if (!user || user.role !== 'admin') {
    throw new Error('Only admins can update templates');
  }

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
  const { userId } = await auth();
  if (!userId) throw new Error('Unauthorized');

  const { data: user } = await supabase
    .from('users')
    .select('role')
    .eq('clerk_id', userId)
    .single();

  if (!user || user.role !== 'admin') {
    throw new Error('Only admins can update programs');
  }

  const { data, error } = await supabase
    .from('programs')
    .update({ published })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}
