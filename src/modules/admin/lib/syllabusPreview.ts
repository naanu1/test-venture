import type { Syllabus, SyllabusDay, SyllabusActivity } from '@/modules/admin/types/syllabus';

export function buildPreviewMeta(syllabus: Syllabus) {
  return {
    badge_label: syllabus.badge_label,
    syllabus_name: syllabus.name,
    syllabus_description: syllabus.description || undefined,
    subtitle: syllabus.subtitle || undefined,
    outcomes: syllabus.outcomes || [],
  };
}

export function buildPreviewModules(syllabus: Syllabus) {
  return (syllabus.days || [])
    .slice()
    .sort((a, b) => a.day_number - b.day_number)
    .map(day => syllabusDayToModule(day, syllabus));
}

export function syllabusDayToModule(day: SyllabusDay, syllabus: Syllabus) {
  return {
    id: day.id,
    day_number: day.day_number,
    title: day.title,
    syllabus_data: {
      subtitle: day.subtitle,
      color_theme: day.color_theme,
      duration_hours: day.duration_hours,
      learning_objectives: day.learning_objectives || [],
      key_content: day.key_content || [],
      week_number: day.week_number,
      syllabus_name: syllabus.name,
      badge_label: syllabus.badge_label,
      activities: (day.activities || []).map(activityToPreview),
    },
  };
}

function activityToPreview(a: SyllabusActivity) {
  return {
    id: a.id,
    activity_number: a.activity_number,
    title: a.title,
    duration_minutes: a.duration_minutes,
    description: a.description,
    materials: a.materials,
    outcome: a.outcome,
    lesson_content: a.lesson_content,
    workbook_sections: a.workbook_sections || [],
  };
}
