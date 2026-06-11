# modules/faculty/

Faculty / mentor module — monitor students, schedule sessions, view syllabus.

## Faculty CAN
- View all students enrolled in admin-assigned programmes
- Monitor workbook submissions (read-only — no approve/reject)
- View programme syllabus (read-only at `/faculty/programs/[id]/syllabus`)
- Create/hide mentor sessions (visible to students on `/user/mentors`)
- Open student detail modal (venture scores, idea, AI insights, workbook statuses)

## Faculty CANNOT
- Approve/reject workbooks or trigger AI V2 (admin-only via `/admin/workbooks`)
- Run initial AI V1 on students

## Admin setup flow
1. Faculty applies via `/apply?role=faculty`
2. Admin approves on **Manage Faculty** (`/admin/faculty`)
3. Admin **Assign Programme** — links faculty to programme + its syllabus
4. Faculty immediately sees all students in that programme

## DB requirements
Run `database_migration_phase2.sql` for:
- `program_enrollments.can_*` columns
- `announcements.is_active`

Run `database_migration_user_section.sql` for workbook status lifecycle.

## Key files
- `actions.ts` — server actions
- `components/` — dashboard, programmes, students, sessions, syllabus
