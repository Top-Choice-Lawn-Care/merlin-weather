import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Top Choice Weather',
  description: 'Austin weather for people who actually work outside.',
  icons: { icon: 'https://www.topchoiceaustin.com/wp-content/uploads/cropped-TCLogo-32x32.jpg' },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-midnight text-star-white antialiased">
        {children}
      </body>
    </html>
  )
}
