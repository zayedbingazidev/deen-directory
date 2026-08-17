import type { Metadata, Viewport } from 'next';
import { ThemeProvider } from '@/components/common/ThemeProvider';
import { Toaster } from '@/components/ui/toaster';
import './globals.css';

export const runtime = 'edge';

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL || 'https://deendirectory.com.bd'
  ),
  title: {
    default: 'Deen Directory Bangladesh — Islamic Directory',
    template: '%s | Deen Directory Bangladesh',
  },
  description:
    'The most comprehensive Islamic directory in Bangladesh. Find mosques, institutes, madrasahs, Islamic centers, speakers, and classes near you.',
  keywords: [
    'Bangladesh mosque',
    'Islamic institute Bangladesh',
    'Madrasah Bangladesh',
    'Islamic speaker Bangladesh',
    'Mosque near me',
    'মসজিদ',
    'মাদ্রাসা',
    'ইসলামিক সেন্টার',
  ],
  authors: [{ name: 'Deen Directory Bangladesh' }],
  creator: 'Deen Directory Bangladesh',
  openGraph: {
    type: 'website',
    locale: 'en_BD',
    url: process.env.NEXT_PUBLIC_APP_URL,
    siteName: 'Deen Directory Bangladesh',
    title: 'Deen Directory Bangladesh — Islamic Directory',
    description:
      'The most comprehensive Islamic directory in Bangladesh. Find mosques, institutes, and speakers.',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Deen Directory Bangladesh',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Deen Directory Bangladesh',
    description: 'Find mosques, institutes, and speakers across Bangladesh',
    images: ['/og-image.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0f172a' },
  ],
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
