import { SignIn } from '@clerk/nextjs';
import { AuthShell } from '@/lib/auth/AuthShell';
import { clerkAuthAppearance } from '@/lib/auth/clerkAppearance';

export default async function Page(props: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const searchParams = await props.searchParams;
  const redirectUrl = typeof searchParams.redirect_url === 'string' ? searchParams.redirect_url : '/';

  return (
    <AuthShell mode="sign-in">
      <SignIn
        routing="path"
        path="/sign-in"
        forceRedirectUrl={redirectUrl}
        signUpUrl="/sign-up"
        appearance={clerkAuthAppearance}
      />
    </AuthShell>
  );
}
