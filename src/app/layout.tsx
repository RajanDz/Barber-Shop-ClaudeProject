import type { Metadata, Viewport } from 'next'
import { Inter, Playfair_Display } from 'next/font/google'
import './globals.css'

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
  display: 'swap',
  weight: ['400', '500', '600'],
})

const playfair = Playfair_Display({
  variable: '--font-playfair',
  subsets: ['latin'],
  display: 'swap',
  weight: ['400', '600', '700'],
})

const SITE_NAME = 'Barber Shop — Luka & Marko'
const SITE_DESC =
  'Profesionalni barber salon u srcu grada. Precizni rezovi i moderni stilovi. Rezerviši termin online za manje od 2 minute.'

export const metadata: Metadata = {
  metadataBase: new URL('https://barber-shop.vercel.app'),
  title: {
    default: SITE_NAME,
    template: `%s | Barber Shop`,
  },
  description: SITE_DESC,
  keywords: ['barber', 'frizerski salon', 'šišanje', 'rezervacija', 'Luka', 'Marko'],
  authors: [{ name: 'Barber Shop' }],
  openGraph: {
    type: 'website',
    locale: 'sr_ME',
    url: 'https://barber-shop.vercel.app',
    siteName: SITE_NAME,
    title: SITE_NAME,
    description: SITE_DESC,
    images: [
      {
        url: 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=1200&q=80',
        width: 1200,
        height: 630,
        alt: 'Barber Shop',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_NAME,
    description: SITE_DESC,
  },
  robots: {
    index: true,
    follow: true,
  },
}

export const viewport: Viewport = {
  themeColor: '#0F0F0F',
  colorScheme: 'dark',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="sr-Latn-ME" className={`${inter.variable} ${playfair.variable} h-full`}>
      <body className="min-h-full flex flex-col bg-background text-foreground">
        {children}
      </body>
    </html>
  )
}
