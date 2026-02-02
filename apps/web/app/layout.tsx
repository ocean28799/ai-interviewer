import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { TRPCProvider } from './lib/TRPCProvider';
import { ThemeProvider } from './lib/ThemeProvider';
import { LanguageProvider } from './lib/LanguageProvider';
import ChatbotWidget from './components/ChatbotWidget';

const inter = Inter({ subsets: ['latin'] });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://interviewai.app';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#3b82f6',
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default:
      'InterviewAI - Free AI Mock Interview Practice | Ace Your Next Interview',
    template: '%s | InterviewAI',
  },
  description:
    'Practice mock interviews with AI for free! Get instant feedback, improve your interview skills, and land your dream job. Behavioral, technical, and case study interviews. No credit card required.',
  keywords: [
    'mock interview',
    'AI interview practice',
    'job interview preparation',
    'behavioral interview',
    'technical interview',
    'interview coaching',
    'free interview practice',
    'AI interview coach',
    'interview feedback',
    'career preparation',
    'job search',
    'interview tips',
    'STAR method',
    'coding interview',
    'case study interview',
  ],
  authors: [{ name: 'InterviewAI Team' }],
  creator: 'InterviewAI',
  publisher: 'InterviewAI',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: siteUrl,
    siteName: 'InterviewAI',
    title: 'InterviewAI - Free AI Mock Interview Practice',
    description:
      'Practice mock interviews with AI for free! Get instant feedback, improve your interview skills, and land your dream job.',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'InterviewAI - AI Mock Interview Practice',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'InterviewAI - Free AI Mock Interview Practice',
    description:
      'Practice mock interviews with AI for free! Get instant feedback and land your dream job.',
    images: ['/og-image.png'],
    creator: '@interviewai',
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
  alternates: {
    canonical: siteUrl,
  },
  category: 'Career',
};

// JSON-LD Structured Data
const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'InterviewAI',
  description: 'AI-powered mock interview practice platform',
  url: siteUrl,
  applicationCategory: 'BusinessApplication',
  operatingSystem: 'Web',
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'USD',
    description: 'Free during launch',
  },
  aggregateRating: {
    '@type': 'AggregateRating',
    ratingValue: '4.9',
    ratingCount: '10000',
    bestRating: '5',
    worstRating: '1',
  },
  featureList: [
    'AI Interview Coach',
    'Instant Feedback',
    'Behavioral Interview Practice',
    'Technical Interview Practice',
    'Case Study Practice',
    'AI CV Builder',
    'Progress Tracking',
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="manifest" href="/manifest.json" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {/* Prevent flash of wrong theme */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var theme = localStorage.getItem('theme');
                  var systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                  var isDark = theme === 'dark' || (theme === 'system' || !theme) && systemDark;
                  if (isDark) {
                    document.documentElement.classList.add('dark');
                  }
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body className={inter.className}>
        <ThemeProvider>
          <LanguageProvider>
            <TRPCProvider>
              {children}
              <ChatbotWidget />
            </TRPCProvider>
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
