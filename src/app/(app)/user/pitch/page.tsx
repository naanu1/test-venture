import { redirect } from 'next/navigation';

export default function PitchPageRedirect() {
  redirect('/user/venture?tab=pitch');
}
