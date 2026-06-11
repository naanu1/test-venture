"use server";

import { supabase } from '@/lib/db/supabase';
import { revalidatePath } from 'next/cache';
import { requireRole } from '@/modules/auth/helpers';
import { FIVE_DAY_SPRINT_TEMPLATE } from '../constants/fiveDaySprintTemplate';
import type {
  Syllabus, SyllabusDay, SyllabusActivity, WorkbookSection, DayColorTheme,
  MaterialItem, LessonContent, SyllabusStructureType,
} from '../types/syllabus';
import { normalizeMaterials, parseLessonContent } from '../types/syllabus';

function uid() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

async function fetchSyllabusTree(syllabusId: string): Promise<Syllabus> {
  const { data: syllabus, error } = await supabase
    .from('syllabi')
    .select('*')
    .eq('id', syllabusId)
    .single();
  if (error || !syllabus) throw new Error('Syllabus not found');

  const { data: days } = await supabase
    .from('syllabus_days')
    .select('*')
    .eq('syllabus_id', syllabusId)
    .order('week_number', { ascending: true })
    .order('day_number', { ascending: true });

  const dayIds = (days || []).map(d => d.id);
  let activities: SyllabusActivity[] = [];

  if (dayIds.length > 0) {
    const { data: acts } = await supabase
      .from('syllabus_activities')
      .select('*')
      .in('day_id', dayIds)
      .order('activity_number', { ascending: true });
    activities = (acts || []).map(a => ({
      ...a,
      materials: normalizeMaterials(a.materials),
      lesson_content: parseLessonContent(a.lesson_content),
      workbook_sections: (a.workbook_sections || []).map((s: WorkbookSection) => ({
        ...s,
        id: s.id || uid(),
      })),
    })) as SyllabusActivity[];
  }

  const daysWithActivities = (days || []).map(day => ({
    ...day,
    week_number: day.week_number ?? 1,
    learning_objectives: day.learning_objectives || [],
    key_content: day.key_content || [],
    activities: activities.filter(a => a.day_id === day.id),
  }));

  return {
    ...syllabus,
    structure_type: syllabus.structure_type || 'daily',
    total_weeks: syllabus.total_weeks ?? 1,
    outcomes: syllabus.outcomes || [],
    days: daysWithActivities,
  } as Syllabus;
}

// ─── SYLLABUS CRUD ───────────────────────────────────────

export async function getSyllabiAction() {
  await requireRole('admin');
  const { data, error } = await supabase
    .from('syllabi')
    .select('*, syllabus_days(id, day_number, title, week_number)')
    .order('updated_at', { ascending: false });
  if (error) throw new Error('Failed to fetch syllabi');
  return data || [];
}

export async function getSyllabusByIdAction(syllabusId: string) {
  await requireRole('admin');
  return fetchSyllabusTree(syllabusId);
}

export async function createSyllabusFromTemplateAction(
  useTemplate = true,
  options?: { structure_type?: SyllabusStructureType; total_weeks?: number }
) {
  const admin = await requireRole('admin');
  const tpl = FIVE_DAY_SPRINT_TEMPLATE;
  const structureType = options?.structure_type || (useTemplate ? 'daily' : 'daily');
  const totalWeeks = options?.total_weeks ?? (structureType === 'weekly' ? 10 : 1);

  const { data: syllabus, error } = await supabase
    .from('syllabi')
    .insert({
      name: useTemplate ? tpl.name : 'New Syllabus',
      subtitle: useTemplate ? tpl.subtitle : '',
      description: useTemplate ? tpl.description : '',
      badge_label: useTemplate ? tpl.badge_label : 'CUSTOM',
      outcomes: useTemplate ? tpl.outcomes : [],
      status: 'draft',
      structure_type: structureType,
      total_weeks: totalWeeks,
      created_by: admin.id,
    })
    .select()
    .single();
  if (error || !syllabus) throw new Error('Failed to create syllabus');

  if (useTemplate) {
    const dayRows = tpl.days.map(dayTpl => ({
      syllabus_id: syllabus.id,
      day_number: dayTpl.day_number,
      week_number: 1,
      title: dayTpl.title,
      subtitle: dayTpl.subtitle,
      color_theme: dayTpl.color_theme,
      duration_hours: dayTpl.duration_hours,
      learning_objectives: dayTpl.learning_objectives,
      key_content: dayTpl.key_content,
    }));

    const { data: insertedDays, error: dayErr } = await supabase
      .from('syllabus_days')
      .insert(dayRows)
      .select('id, day_number');
    if (dayErr) throw new Error('Failed to create template days');

    const activityRows: Record<string, unknown>[] = [];
    for (const dayTpl of tpl.days) {
      const dayRecord = insertedDays?.find(d => d.day_number === dayTpl.day_number);
      if (!dayRecord) continue;
      for (const actTpl of dayTpl.activities) {
        activityRows.push({
          day_id: dayRecord.id,
          activity_number: actTpl.activity_number,
          title: actTpl.title,
          duration_minutes: actTpl.duration_minutes,
          description: actTpl.description,
          materials: actTpl.materials.map(m => ({ name: m, url: '' })),
          outcome: actTpl.outcome,
          workbook_sections: actTpl.workbook_sections.map(s => ({
            id: uid(),
            number: s.number,
            title: s.title,
            placeholder: s.placeholder,
          })),
        });
      }
    }
    if (activityRows.length > 0) {
      const { error: actErr } = await supabase.from('syllabus_activities').insert(activityRows);
      if (actErr) throw new Error('Failed to create template activities');
    }
  }

  return { ...syllabus, structure_type: structureType, total_weeks: totalWeeks, syllabus_days: [] };
}

export async function createBlankSyllabusAction(options?: {
  structure_type?: SyllabusStructureType;
  total_weeks?: number;
}) {
  return createSyllabusFromTemplateAction(false, options);
}

export async function updateSyllabusAction(
  syllabusId: string,
  updates: Partial<Pick<Syllabus, 'name' | 'subtitle' | 'description' | 'badge_label' | 'outcomes' | 'status' | 'structure_type' | 'total_weeks'>>
) {
  await requireRole('admin');
  const { error } = await supabase
    .from('syllabi')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', syllabusId);
  if (error) throw new Error('Failed to update syllabus');
  return { success: true };
}

export async function deleteSyllabusAction(syllabusId: string): Promise<{ success: true } | { success: false; error: string }> {
  await requireRole('admin');
  const { data: linked } = await supabase
    .from('programs')
    .select('id')
    .eq('syllabus_id', syllabusId)
    .limit(1);
  if (linked && linked.length > 0) {
    return { success: false, error: 'Cannot delete: syllabus is attached to a program. Detach it first.' };
  }
  const { error } = await supabase.from('syllabi').delete().eq('id', syllabusId);
  if (error) return { success: false, error: 'Failed to delete syllabus. Please try again.' };
  return { success: true };
}

// ─── DAY CRUD ───────────────────────────────────────────

export async function addSyllabusDayAction(syllabusId: string, weekNumber = 1) {
  await requireRole('admin');

  let query = supabase
    .from('syllabus_days')
    .select('day_number')
    .eq('syllabus_id', syllabusId)
    .order('day_number', { ascending: false })
    .limit(1);

  if (weekNumber > 1) {
    query = supabase
      .from('syllabus_days')
      .select('day_number')
      .eq('syllabus_id', syllabusId)
      .eq('week_number', weekNumber)
      .order('day_number', { ascending: false })
      .limit(1);
  }

  const { data: existing } = await query;
  const nextDay = (existing?.[0]?.day_number || 0) + 1;
  const themes: DayColorTheme[] = ['blue', 'purple', 'green', 'orange', 'red'];
  const theme = themes[(nextDay - 1) % themes.length];

  const { data, error } = await supabase
    .from('syllabus_days')
    .insert({
      syllabus_id: syllabusId,
      day_number: nextDay,
      week_number: weekNumber,
      title: `Day ${nextDay}`,
      subtitle: '',
      color_theme: theme,
      duration_hours: 6,
      learning_objectives: [],
      key_content: [],
    })
    .select()
    .single();
  if (error) throw new Error('Failed to add day');
  return { ...data, week_number: weekNumber, activities: [] };
}

export async function updateSyllabusDayAction(
  dayId: string,
  updates: Partial<Pick<SyllabusDay, 'title' | 'subtitle' | 'color_theme' | 'duration_hours' | 'learning_objectives' | 'key_content' | 'week_number'>>
) {
  await requireRole('admin');
  const { error } = await supabase.from('syllabus_days').update(updates).eq('id', dayId);
  if (error) throw new Error('Failed to update day');
  return { success: true };
}

export async function deleteSyllabusDayAction(dayId: string) {
  await requireRole('admin');
  const { error } = await supabase.from('syllabus_days').delete().eq('id', dayId);
  if (error) throw new Error('Failed to delete day');
  return { success: true };
}

// ─── ACTIVITY CRUD ──────────────────────────────────────

export async function addSyllabusActivityAction(dayId: string) {
  await requireRole('admin');
  const { data: existing } = await supabase
    .from('syllabus_activities')
    .select('activity_number')
    .eq('day_id', dayId)
    .order('activity_number', { ascending: false })
    .limit(1);
  const nextNum = (existing?.[0]?.activity_number || 0) + 1;

  const { data, error } = await supabase
    .from('syllabus_activities')
    .insert({
      day_id: dayId,
      activity_number: nextNum,
      title: `Activity ${nextNum}`,
      duration_minutes: 60,
      description: '',
      materials: [],
      outcome: '',
      workbook_sections: [],
      lesson_content: null,
    })
    .select()
    .single();
  if (error) throw new Error('Failed to add activity');
  return { ...data, materials: [], workbook_sections: [] };
}

export async function updateSyllabusActivityAction(
  activityId: string,
  updates: Partial<Pick<SyllabusActivity, 'title' | 'duration_minutes' | 'description' | 'materials' | 'outcome' | 'workbook_sections' | 'lesson_content'>>
) {
  await requireRole('admin');
  const { error } = await supabase
    .from('syllabus_activities')
    .update(updates)
    .eq('id', activityId);
  if (error) {
    if (error.message?.includes('lesson_content')) {
      throw new Error(
        'Could not save course content. Run the Phase 2 section of database_migration_admin_programs.sql in Supabase (lesson_content column).'
      );
    }
    throw new Error(error.message || 'Failed to update activity');
  }
  return { success: true };
}

export async function deleteSyllabusActivityAction(activityId: string) {
  await requireRole('admin');
  const { error } = await supabase.from('syllabus_activities').delete().eq('id', activityId);
  if (error) throw new Error('Failed to delete activity');
  return { success: true };
}

// ─── SYNC SYLLABUS → PROGRAM (workbook_templates) ───────

export async function syncSyllabusToProgramAction(programId: string, syllabusId: string) {
  const admin = await requireRole('admin');
  const syllabus = await fetchSyllabusTree(syllabusId);

  if (!syllabus.days || syllabus.days.length === 0) {
    throw new Error('Syllabus has no days. Add at least one day before attaching.');
  }

  await supabase
    .from('programs')
    .update({ syllabus_id: syllabusId, updated_at: new Date().toISOString() })
    .eq('id', programId);

  const { data: oldTemplates } = await supabase
    .from('workbook_templates')
    .select('id')
    .eq('program_id', programId);

  if (oldTemplates && oldTemplates.length > 0) {
    const ids = oldTemplates.map(t => t.id);
    await supabase.from('workbooks').delete().in('template_id', ids);
    await supabase.from('workbook_templates').delete().eq('program_id', programId);
  }

  const templateRows = syllabus.days.map(day => {
    const activities = day.activities || [];
    const syllabusData = {
      subtitle: day.subtitle,
      badge_label: syllabus.badge_label,
      syllabus_name: syllabus.name,
      syllabus_description: syllabus.description,
      outcomes: syllabus.outcomes,
      structure_type: syllabus.structure_type,
      week_number: day.week_number,
      learning_objectives: day.learning_objectives,
      key_content: day.key_content,
      color_theme: day.color_theme,
      duration_hours: day.duration_hours,
      activities: activities.map(a => ({
        id: a.id,
        activity_number: a.activity_number,
        title: a.title,
        duration_minutes: a.duration_minutes,
        description: a.description,
        materials: a.materials,
        outcome: a.outcome,
        lesson_content: a.lesson_content,
        workbook_sections: a.workbook_sections,
      })),
      text: day.subtitle || '',
      videoUrl: '',
      resources: [],
    };

    const workbookData: {
      id: string; type: string; question: string;
      activity_id: string; section_number: number; placeholder: string; example?: string;
    }[] = [];

    for (const act of activities) {
      for (const section of act.workbook_sections || []) {
        workbookData.push({
          id: section.id || uid(),
          type: 'long_answer',
          question: section.title,
          activity_id: act.id,
          section_number: section.number,
          placeholder: section.placeholder,
          example: section.example,
        });
      }
    }

    return {
      program_id: programId,
      created_by: admin.id,
      title: day.title,
      day_number: day.day_number,
      syllabus_data: syllabusData,
      workbook_data: workbookData,
    };
  });

  const { error: insertErr } = await supabase.from('workbook_templates').insert(templateRows);
  if (insertErr) throw new Error('Failed to sync workbook templates');

  revalidatePath('/user/syllabus', 'layout');
  return {
    success: true,
    daysSynced: syllabus.days.length,
    syllabus: {
      id: syllabus.id,
      name: syllabus.name,
      badge_label: syllabus.badge_label,
      status: syllabus.status,
      subtitle: syllabus.subtitle,
      description: syllabus.description,
    },
  };
}

export async function detachSyllabusFromProgramAction(programId: string) {
  await requireRole('admin');
  await supabase
    .from('programs')
    .update({ syllabus_id: null, updated_at: new Date().toISOString() })
    .eq('id', programId);
  return { success: true };
}
