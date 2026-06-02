import { ClerkProvider } from '@clerk/nextjs'
import './globals.css'

export const metadata = {
  title: 'Venture School',
  description: 'An AI-powered startup accelerator',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider
      appearance={{
        elements: {
          formButtonPrimary: 'bg-green-500 hover:bg-green-600 text-white font-bold',
          card: 'bg-white rounded-2xl shadow-xl border border-gray-100',
          headerTitle: 'text-gray-900 font-bold',
          headerSubtitle: 'text-gray-500',
          socialButtonsBlockButton: 'border border-gray-200 hover:bg-gray-50 text-gray-700 font-semibold',
          socialButtonsBlockButtonText: 'font-semibold',
          formFieldLabel: 'text-gray-900 font-semibold text-sm',
          formFieldInput: 'rounded-xl border-gray-200 focus:border-green-500 focus:ring-green-500',
          footerActionLink: 'text-green-600 hover:text-green-700 font-semibold'
        },
        layout: {
          logoImageUrl: 'https://media.base44.com/images/public/69c308cde27b1610be1d49a0/f6d1cf660_vs_logo.png',
          logoPlacement: 'inside',
          socialButtonsVariant: 'blockButton'
        }
      }}
    >
      <html lang="en">
        <body className="antialiased">
          {children}
        </body>
      </html>
    </ClerkProvider>
  )
}
