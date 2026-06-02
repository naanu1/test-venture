import { SignIn } from "@clerk/nextjs";

export default async function Page(props: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const searchParams = await props.searchParams;
  const redirectUrl = typeof searchParams.redirect_url === 'string' ? searchParams.redirect_url : '/';

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50/50 py-12 px-4 sm:px-6 lg:px-8">
      <SignIn 
        routing="path" 
        path="/sign-in" 
        forceRedirectUrl={redirectUrl}
        signUpUrl="/sign-up"
        appearance={{
          layout: {
            socialButtonsPlacement: 'top',
            logoPlacement: 'inside',
            logoImageUrl: 'https://media.base44.com/images/public/69c308cde27b1610be1d49a0/f6d1cf660_vs_logo.png'
          },
          elements: {
            card: "shadow-lg border border-gray-100 rounded-3xl bg-white w-full max-w-md p-6",
            headerTitle: "text-2xl font-bold text-gray-900",
            headerSubtitle: "text-sm text-gray-500",
            socialButtonsBlockButton: "border border-gray-200 hover:bg-gray-50 rounded-xl h-11 shadow-sm text-sm font-medium",
            formButtonPrimary: "bg-gray-900 hover:bg-black text-white rounded-xl h-11 font-semibold",
            formFieldInput: "rounded-xl border-gray-200 bg-gray-50 h-11 focus:ring-gray-900 focus:border-gray-900",
            formFieldLabel: "text-xs font-semibold text-gray-700",
            footerActionText: "text-gray-500 text-xs",
            footerActionLink: "text-gray-900 font-semibold text-xs hover:text-black",
            dividerText: "text-xs text-gray-400"
          }
        }}
      />
    </div>
  );
}
