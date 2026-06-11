import { redirect } from 'next/navigation';

/** Legacy route — full syllabus view lives at /view */
export default async function FacultyProgramSyllabusRedirect({
  params,
}: {
  params: Promise<{ programId: string }>;
}) {
  const { programId } = await params;
  redirect(`/faculty/programs/${programId}/view`);
}
