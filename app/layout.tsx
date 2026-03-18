import type { Metadata } from 'next'
import { GeistSans } from 'geist/font/sans'
import { GeistMono } from 'geist/font/mono'
import './globals.css'
import AuthProvider from './Context/AuthContext'
import { Toaster } from '@/components/ui/toaster'
import ChatWidget from '@/components/ChatWidget'

// Favicon: crisp at all sizes, cache-busting, transparency-friendly.
// Use local assets in /public for best quality (see public/FAVICON-ASSETS.md).
// Bump FAVICON_VERSION (or set NEXT_PUBLIC_FAVICON_VERSION at build) when changing the icon so returning users see the update.
const FAVICON_VERSION = process.env.NEXT_PUBLIC_FAVICON_VERSION || '3'
const USE_LOCAL_FAVICON = process.env.NEXT_PUBLIC_FAVICON_USE_LOCAL === 'true' || process.env.NEXT_PUBLIC_FAVICON_USE_LOCAL === '1'
const FAVICON_BASE_EXTERNAL = 'https://i.ibb.co/wh8bd7MM/favicon-32x32-removebg-preview.png'

const icon32 = USE_LOCAL_FAVICON ? `/favicon-32x32.png?v=${FAVICON_VERSION}` : `${FAVICON_BASE_EXTERNAL}?v=${FAVICON_VERSION}`
const icon16 = USE_LOCAL_FAVICON ? `/favicon-16x16.png?v=${FAVICON_VERSION}` : `${FAVICON_BASE_EXTERNAL}?v=${FAVICON_VERSION}`
const appleIcon = USE_LOCAL_FAVICON ? `/apple-touch-icon.png?v=${FAVICON_VERSION}` : `${FAVICON_BASE_EXTERNAL}?v=${FAVICON_VERSION}`

export const metadata: Metadata = {
  title: 'Hastmelap',
  description: 'Created with lokesh',
  generator: 'Hastmelap',
  icons: {
    icon: [
      { url: icon32, type: 'image/png', sizes: '32x32' },
      { url: icon16, type: 'image/png', sizes: '16x16' },
    ],
    shortcut: { url: icon32, type: 'image/png', sizes: '32x32' },
    apple: { url: appleIcon, type: 'image/png', sizes: '180x180' },
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="icon" href={icon32} type="image/png" sizes="32x32" />
        <link rel="icon" href={icon16} type="image/png" sizes="16x16" />
        <link rel="shortcut icon" href={icon32} type="image/png" sizes="32x32" />
        <link rel="apple-touch-icon" href={appleIcon} sizes="180x180" type="image/png" />
        <meta name="theme-color" content="#ffffff" />
      </head>
      <body className={`${GeistSans.variable} ${GeistMono.variable} antialiased min-h-screen bg-background text-foreground`} suppressHydrationWarning>
        <AuthProvider>
          {children}
          <Toaster />
          <ChatWidget />
        </AuthProvider>
      </body>
    </html>
  )
}
