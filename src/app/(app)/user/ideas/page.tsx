import { redirect } from 'next/navigation';

/** Legacy route → Idea Analysis */
export default function IdeasRedirectPage() {
  redirect('/user/idea-analysis');
}
