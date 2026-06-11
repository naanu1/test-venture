import { SignUp } from '@clerk/nextjs';
import { AuthShell } from '@/lib/auth/AuthShell';
import { clerkAuthAppearance } from '@/lib/auth/clerkAppearance';

export default async function Page(props: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const searchParams = await props.searchParams;
  const redirectUrl = typeof searchParams.redirect_url === 'string' ? searchParams.redirect_url : '/';

  return (
    <AuthShell mode="sign-up">
      <SignUp
        routing="path"
        path="/sign-up"
        forceRedirectUrl={redirectUrl}
        signInUrl="/sign-in"
        appearance={clerkAuthAppearance}
      />
    </AuthShell>
  );
}
