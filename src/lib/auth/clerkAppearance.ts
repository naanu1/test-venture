/** Shared Clerk appearance — UI only; auth behavior unchanged */

export const VS_LOGO_URL =
  'https://media.base44.com/images/public/69c308cde27b1610be1d49a0/f6d1cf660_vs_logo.png';

export const clerkAuthAppearance = {
  variables: {
    colorPrimary: '#111827',
    colorText: '#111827',
    colorTextSecondary: '#6B7280',
    colorBackground: 'transparent',
    colorInputBackground: '#ffffff',
    colorInputText: '#111827',
    borderRadius: '0.75rem',
    fontFamily: 'inherit',
    fontSize: '0.875rem',
  },
  layout: {
    socialButtonsPlacement: 'top' as const,
    socialButtonsVariant: 'blockButton' as const,
    showOptionalFields: false,
    logoPlacement: 'none' as const,
    unsafe_disableDevelopmentModeWarnings: true,
  },
  elements: {
    /* Flatten Clerk's nested cardBox/card so AuthShell provides the single white card */
    rootBox: 'w-full mx-auto',
    cardBox: 'w-full shadow-none border-0 bg-transparent gap-0 p-0 m-0 grid-cols-1',
    card: 'shadow-none border-0 rounded-none bg-transparent w-full p-0 m-0 gap-5',
    header: 'hidden',
    headerTitle: 'hidden',
    headerSubtitle: 'hidden',
    logoBox: 'hidden',
    logoImage: 'hidden',
    main: 'gap-4',
    socialButtons: 'gap-3',
    socialButtonsBlockButton:
      'border border-gray-200 bg-white hover:bg-gray-50 rounded-xl h-12 text-sm font-medium text-gray-800 shadow-sm transition-all',
    socialButtonsBlockButtonText: 'font-medium text-gray-800',
    socialButtonsProviderIcon: 'w-5 h-5',
    dividerRow: 'my-1',
    dividerLine: 'bg-gray-200',
    dividerText: 'text-xs text-gray-400 font-medium',
    form: 'gap-4',
    formFieldRow: 'gap-1.5',
    formFieldLabel: 'text-sm font-medium text-gray-700',
    formFieldInput:
      'rounded-xl border border-gray-200 bg-white h-11 text-sm text-gray-900 placeholder:text-gray-400 focus:ring-2 focus:ring-gray-900/10 focus:border-gray-300',
    formButtonPrimary:
      'bg-gray-900 hover:bg-black text-white rounded-xl h-12 text-sm font-semibold shadow-sm transition-colors normal-case',
    formButtonReset: 'text-gray-600 hover:text-gray-900',
    /* Footer lives OUTSIDE card inside cardBox — hide all of it (AuthShell handles sign-up link) */
    footer: '!hidden hidden',
    footerPages: '!hidden hidden',
    footerAction: '!hidden hidden',
    footerActionLink: '!hidden hidden',
    footerActionText: '!hidden hidden',
    footerPageLink: '!hidden hidden',
    internal: '!hidden hidden',
    identityPreview: 'rounded-xl border border-gray-200',
    identityPreviewText: 'text-gray-900',
    identityPreviewEditButton: 'text-gray-600 hover:text-gray-900',
    formFieldInputShowPasswordButton: 'text-gray-500',
    alert: 'rounded-xl text-sm',
    alertText: 'text-sm',
    otpCodeFieldInputs: 'gap-2',
    otpCodeFieldInput: 'rounded-xl border-gray-200 h-12',
    formResendCodeLink: 'text-gray-900 font-medium',
    backLink: 'text-gray-600 hover:text-gray-900 text-sm',
    backRow: 'mb-2',
  },
};
