'use client';

import { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Script from 'next/script';
import {
  AnimatedSection,
  AnimatedCounter,
  FloatingCard,
  GradientOrbs,
  DemoPreview,
  CompanyMarquee,
  FeatureCard,
  PulsingBadge,
} from './components/AnimatedComponents';
import { SettingsDropdown } from './components/SettingsDropdown';
import { useLanguage } from './lib/LanguageProvider';

// FAQ Schema for SEO
const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'Is InterviewAI really free?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Yes! During our launch period, all features are 100% free with no limits. No credit card required. Practice as many mock interviews as you want.',
      },
    },
    {
      '@type': 'Question',
      name: 'What types of interviews can I practice?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'We offer four types: Behavioral (STAR method, soft skills), Technical (coding, system design), Case Study (business analysis), and General (comprehensive mix). Each is tailored to help you prepare for specific interview scenarios.',
      },
    },
    {
      '@type': 'Question',
      name: 'How does the AI feedback work?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Our AI analyzes your answers in real-time, evaluating relevance, structure, depth, and communication. After each response, you receive instant feedback with specific tips. At the end of your session, you get a comprehensive report with scores and improvement suggestions.',
      },
    },
    {
      '@type': 'Question',
      name: 'Can I practice for a specific company?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: "Absolutely! When starting an interview, you can specify your target company and role. Our AI will customize questions based on that company's known interview style and the position you're applying for.",
      },
    },
    {
      '@type': 'Question',
      name: 'Do I need to create an account?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'No! You can start practicing immediately without creating an account. We automatically create a guest session for you so you can jump straight into practicing. You can optionally create an account later to save your progress.',
      },
    },
    {
      '@type': 'Question',
      name: 'How long are the interview sessions?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Currently, we offer 15-minute quick practice sessions. Longer sessions (30, 45, and 60 minutes) are coming soon! 15 minutes is enough to practice 3-4 questions with detailed feedback.',
      },
    },
  ],
};

// Animated counter hook
function useCountUp(end: number, duration: number = 2000) {
  const [count, setCount] = useState(0);
  const [hasStarted, setHasStarted] = useState(false);

  useEffect(() => {
    if (!hasStarted) return;
    let startTime: number;
    const animate = (currentTime: number) => {
      if (!startTime) startTime = currentTime;
      const progress = Math.min((currentTime - startTime) / duration, 1);
      setCount(Math.floor(progress * end));
      if (progress < 1) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  }, [end, duration, hasStarted]);

  return { count, start: () => setHasStarted(true) };
}

// Typewriter effect
function TypewriterText({
  texts,
  className,
}: {
  texts: string[];
  className?: string;
}) {
  const [displayText, setDisplayText] = useState('');
  const [textIndex, setTextIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const currentText = texts[textIndex];
    const timeout = setTimeout(
      () => {
        if (!isDeleting) {
          if (charIndex < currentText.length) {
            setDisplayText(currentText.slice(0, charIndex + 1));
            setCharIndex((prev) => prev + 1);
          } else {
            setTimeout(() => setIsDeleting(true), 2000);
          }
        } else {
          if (charIndex > 0) {
            setDisplayText(currentText.slice(0, charIndex - 1));
            setCharIndex((prev) => prev - 1);
          } else {
            setIsDeleting(false);
            setTextIndex((prev) => (prev + 1) % texts.length);
          }
        }
      },
      isDeleting ? 50 : 100
    );
    return () => clearTimeout(timeout);
  }, [charIndex, isDeleting, textIndex, texts]);

  return (
    <span className={className}>
      {displayText}
      <span className="animate-pulse">|</span>
    </span>
  );
}

// Floating animation component
function FloatingElement({
  children,
  delay = 0,
}: {
  children: React.ReactNode;
  delay?: number;
}) {
  return (
    <div className="animate-float" style={{ animationDelay: `${delay}s` }}>
      {children}
    </div>
  );
}

export default function HomePage() {
  const router = useRouter();
  const { t, language } = useLanguage();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userName, setUserName] = useState('');
  const [isVisible, setIsVisible] = useState(false);
  const statsRef = useRef<HTMLDivElement>(null);

  const interviews = useCountUp(50000, 2500);
  const users = useCountUp(10000, 2500);
  const improvement = useCountUp(85, 2000);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const userId = localStorage.getItem('userId');
    const name = localStorage.getItem('userName');
    if (userId) {
      setIsLoggedIn(true);
      setUserName(name || 'User');
    }

    // Trigger entrance animation
    setTimeout(() => setIsVisible(true), 100);

    // Intersection observer for stats
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          interviews.start();
          users.start();
          improvement.start();
        }
      },
      { threshold: 0.5 }
    );
    if (statsRef.current) observer.observe(statsRef.current);
    return () => observer.disconnect();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('userId');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('userName');
    setIsLoggedIn(false);
    setUserName('');
    setMobileMenuOpen(false);
  };

  return (
    <>
      {/* FAQ Schema for SEO */}
      <Script
        id="faq-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <div className="min-h-screen overflow-hidden bg-gradient-to-br from-slate-50 via-white to-blue-50 transition-colors duration-300 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
        {/* Animated background */}
        <div className="pointer-events-none fixed inset-0 overflow-hidden">
          <div className="animate-blob absolute -right-40 -top-40 h-80 w-80 rounded-full bg-blue-200 opacity-30 mix-blend-multiply blur-3xl filter dark:bg-blue-900 dark:opacity-20 sm:h-96 sm:w-96" />
          <div className="animate-blob animation-delay-2000 absolute -bottom-40 -left-40 h-80 w-80 rounded-full bg-purple-200 opacity-30 mix-blend-multiply blur-3xl filter dark:bg-purple-900 dark:opacity-20 sm:h-96 sm:w-96" />
          <div className="animate-blob animation-delay-4000 absolute left-1/2 top-1/2 h-80 w-80 rounded-full bg-pink-200 opacity-30 mix-blend-multiply blur-3xl filter dark:bg-pink-900 dark:opacity-20 sm:h-96 sm:w-96" />
        </div>

        {/* Modern Header */}
        <header className="sticky top-0 z-50">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex h-16 items-center justify-between sm:h-20">
              {/* Logo */}
              <Link href="/" className="group flex items-center gap-2 sm:gap-3">
                <div className="relative">
                  <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-blue-500 to-purple-500 opacity-0 blur-lg transition-opacity duration-300 group-hover:opacity-40" />
                  <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 shadow-lg shadow-blue-500/25 sm:h-11 sm:w-11">
                    <span className="text-xl sm:text-2xl">🎯</span>
                  </div>
                </div>
                <span className="text-xl font-bold text-gray-900 dark:text-white sm:text-2xl">
                  Interview
                  <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    AI
                  </span>
                </span>
              </Link>

              {/* Desktop Navigation */}
              <nav className="hidden items-center lg:flex">
                <div className="flex items-center gap-1 rounded-full border border-gray-100 bg-white/80 px-2 py-2 shadow-lg shadow-gray-200/50 backdrop-blur-xl dark:border-gray-700 dark:bg-gray-800/80 dark:shadow-gray-900/50">
                  {/* Practice Dropdown */}
                  <div className="group relative">
                    <button className="flex items-center gap-1 rounded-full px-4 py-2 text-sm font-medium text-gray-600 transition-all duration-200 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-700 dark:hover:text-white">
                      {t('nav.practice')}
                      <svg
                        className="h-4 w-4 transition-transform group-hover:rotate-180"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 9l-7 7-7-7"
                        />
                      </svg>
                    </button>
                    {/* Dropdown Menu */}
                    <div className="invisible absolute left-0 top-full z-50 mt-2 w-64 rounded-2xl border border-gray-100 bg-white opacity-0 shadow-xl transition-all duration-200 group-hover:visible group-hover:opacity-100 dark:border-gray-700 dark:bg-gray-800">
                      <div className="p-2">
                        <Link
                          href="/mock-interview"
                          className="flex items-center gap-3 rounded-xl px-4 py-3 transition-colors hover:bg-gray-50 dark:hover:bg-gray-700"
                        >
                          <span className="text-xl">🎯</span>
                          <div>
                            <p className="font-medium text-gray-900 dark:text-white">
                              {t('practice.fullInterview')}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              {t('practice.fullInterviewDesc')}
                            </p>
                          </div>
                        </Link>
                        <Link
                          href="/quick-practice"
                          className="flex items-center gap-3 rounded-xl px-4 py-3 transition-colors hover:bg-gray-50 dark:hover:bg-gray-700"
                        >
                          <span className="text-xl">⚡</span>
                          <div>
                            <p className="font-medium text-gray-900 dark:text-white">
                              {t('practice.quickPractice')}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              {t('practice.quickPracticeDesc')}
                            </p>
                          </div>
                        </Link>
                        <Link
                          href="/industry-templates"
                          className="flex items-center gap-3 rounded-xl px-4 py-3 transition-colors hover:bg-gray-50 dark:hover:bg-gray-700"
                        >
                          <span className="text-xl">🏢</span>
                          <div>
                            <p className="font-medium text-gray-900 dark:text-white">
                              {t('practice.industryTemplates')}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              {t('practice.industryTemplatesDesc')}
                            </p>
                          </div>
                        </Link>
                      </div>
                    </div>
                  </div>
                  <Link
                    href="/leaderboard"
                    className="rounded-full px-4 py-2 text-sm font-medium text-gray-600 transition-all duration-200 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-700 dark:hover:text-white"
                  >
                    {t('nav.leaderboard')}
                  </Link>
                  <Link
                    href="/resume"
                    className="rounded-full px-4 py-2 text-sm font-medium text-gray-600 transition-all duration-200 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-700 dark:hover:text-white"
                  >
                    {t('nav.cvBuilder')}
                  </Link>
                  <Link
                    href="/getting-started"
                    className="rounded-full px-4 py-2 text-sm font-medium text-gray-600 transition-all duration-200 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-700 dark:hover:text-white"
                  >
                    {t('nav.guide')}
                  </Link>
                  {isLoggedIn && (
                    <Link
                      href="/profile"
                      className="rounded-full px-4 py-2 text-sm font-medium text-gray-600 transition-all duration-200 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-700 dark:hover:text-white"
                    >
                      {t('nav.profile')}
                    </Link>
                  )}
                </div>
              </nav>

              {/* Desktop Auth Buttons */}
              <div className="hidden items-center gap-3 lg:flex">
                {isLoggedIn ? (
                  <>
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      {t('nav.hi')}, {userName}
                    </span>
                    <button
                      onClick={handleLogout}
                      className="px-4 py-2 text-sm font-medium text-gray-600 transition-colors hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
                    >
                      {t('nav.signOut')}
                    </button>
                    <Link
                      href="/mock-interview"
                      className="group relative inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/25 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-blue-500/30"
                    >
                      {t('nav.dashboard')}
                      <svg
                        className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M13 7l5 5m0 0l-5 5m5-5H6"
                        />
                      </svg>
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      href="/auth/login"
                      className="px-4 py-2 text-sm font-medium text-gray-600 transition-colors hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
                    >
                      {t('nav.signIn')}
                    </Link>
                    <Link
                      href="/auth/register"
                      className="group relative inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/25 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-blue-500/30"
                    >
                      {t('nav.startFree')}
                      <svg
                        className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M13 7l5 5m0 0l-5 5m5-5H6"
                        />
                      </svg>
                    </Link>
                  </>
                )}
              </div>

              {/* Settings Dropdown - Always visible */}
              <div className="hidden lg:block">
                <SettingsDropdown />
              </div>

              {/* Mobile Menu Button */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="relative z-50 rounded-xl border border-gray-100 bg-white/80 p-2 shadow-lg shadow-gray-200/50 backdrop-blur-xl dark:border-gray-700 dark:bg-gray-800/80 dark:shadow-gray-900/50 lg:hidden"
              >
                <div className="flex h-5 w-6 flex-col justify-between">
                  <span
                    className={`block h-0.5 w-6 transform bg-gray-600 transition-all duration-300 dark:bg-gray-400 ${mobileMenuOpen ? 'translate-y-2 rotate-45' : ''}`}
                  />
                  <span
                    className={`block h-0.5 w-6 bg-gray-600 transition-all duration-300 dark:bg-gray-400 ${mobileMenuOpen ? 'opacity-0' : ''}`}
                  />
                  <span
                    className={`block h-0.5 w-6 transform bg-gray-600 transition-all duration-300 dark:bg-gray-400 ${mobileMenuOpen ? '-translate-y-2 -rotate-45' : ''}`}
                  />
                </div>
              </button>
            </div>
          </div>

          {/* Mobile Menu */}
          <div
            className={`fixed inset-0 z-40 transition-all duration-300 lg:hidden ${mobileMenuOpen ? 'visible' : 'invisible'}`}
          >
            {/* Backdrop */}
            <div
              className={`absolute inset-0 bg-black/20 backdrop-blur-sm transition-opacity duration-300 ${mobileMenuOpen ? 'opacity-100' : 'opacity-0'}`}
              onClick={() => setMobileMenuOpen(false)}
            />

            {/* Menu Panel */}
            <div
              className={`absolute right-0 top-0 h-full w-full max-w-sm transform bg-white shadow-2xl transition-transform duration-300 ease-out dark:bg-gray-900 ${mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'}`}
            >
              <div className="flex h-full flex-col overflow-y-auto px-6 pb-6 pt-20">
                {/* Practice Modes Section */}
                <div className="mb-4">
                  <p className="px-4 py-2 text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">
                    {t('practice.title')}
                  </p>
                  <Link
                    href="/mock-interview"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 rounded-xl px-4 py-3 text-gray-700 transition-colors hover:bg-blue-50 dark:text-gray-200 dark:hover:bg-blue-900/30"
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-purple-500 text-lg">
                      🎯
                    </span>
                    <div>
                      <span className="block font-medium">{t('practice.fullInterview')}</span>
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {t('practice.fullInterviewDesc')}
                      </span>
                    </div>
                  </Link>
                  <Link
                    href="/quick-practice"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 rounded-xl px-4 py-3 text-gray-700 transition-colors hover:bg-amber-50 dark:text-gray-200 dark:hover:bg-amber-900/30"
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 text-lg">
                      ⚡
                    </span>
                    <div>
                      <span className="block font-medium">{t('practice.quickPractice')}</span>
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {t('practice.quickPracticeDesc')}
                      </span>
                    </div>
                  </Link>
                  <Link
                    href="/industry-templates"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 rounded-xl px-4 py-3 text-gray-700 transition-colors hover:bg-indigo-50 dark:text-gray-200 dark:hover:bg-indigo-900/30"
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 text-lg">
                      🏢
                    </span>
                    <div>
                      <span className="block font-medium">
                        {t('practice.industryTemplates')}
                      </span>
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {t('practice.industryTemplatesDesc')}
                      </span>
                    </div>
                  </Link>
                </div>

                {/* Gamification Section */}
                <div className="mb-4">
                  <p className="px-4 py-2 text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">
                    {t('practice.progress')}
                  </p>
                  <Link
                    href="/leaderboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 rounded-xl px-4 py-3 text-gray-700 transition-colors hover:bg-emerald-50 dark:text-gray-200 dark:hover:bg-emerald-900/30"
                  >
                    <span className="text-xl">🏆</span>
                    <span className="font-medium">{t('nav.leaderboard')}</span>
                  </Link>
                  <Link
                    href="/achievements"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 rounded-xl px-4 py-3 text-gray-700 transition-colors hover:bg-amber-50 dark:text-gray-200 dark:hover:bg-amber-900/30"
                  >
                    <span className="text-xl">🎖️</span>
                    <span className="font-medium">{t('practice.achievements')}</span>
                  </Link>
                </div>

                {/* Tools Section */}
                <div className="mb-4">
                  <p className="px-4 py-2 text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">
                    {t('practice.tools')}
                  </p>
                  <Link
                    href="/resume"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 rounded-xl px-4 py-3 text-gray-700 transition-colors hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800"
                  >
                    <span className="text-xl">📄</span>
                    <span className="font-medium">{t('nav.cvBuilder')}</span>
                  </Link>
                  <Link
                    href="/getting-started"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 rounded-xl px-4 py-3 text-gray-700 transition-colors hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800"
                  >
                    <span className="text-xl">📖</span>
                    <span className="font-medium">{t('nav.guide')}</span>
                  </Link>
                  {isLoggedIn && (
                    <Link
                      href="/profile"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-3 rounded-xl px-4 py-3 text-gray-700 transition-colors hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800"
                    >
                      <span className="text-xl">👤</span>
                      <span className="font-medium">{t('nav.profile')}</span>
                    </Link>
                  )}
                </div>

                {/* Mobile Settings Section */}
                <div className="border-t border-gray-200 pt-4 dark:border-gray-700">
                  <p className="px-4 py-2 text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500">
                    {t('settings.title')}
                  </p>
                  <div className="px-4 py-2">
                    <SettingsDropdown />
                  </div>
                </div>

                {/* Mobile Auth Section */}
                <div className="mt-auto space-y-3 border-t border-gray-200 pt-6 dark:border-gray-700">
                  {isLoggedIn ? (
                    <>
                      <p className="px-4 text-sm text-gray-500 dark:text-gray-400">
                        {t('nav.hi')} {userName}
                      </p>
                      <Link
                        href="/mock-interview"
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-5 py-3 font-semibold text-white shadow-lg"
                      >
                        {t('nav.dashboard')}
                        <svg
                          className="h-4 w-4"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M13 7l5 5m0 0l-5 5m5-5H6"
                          />
                        </svg>
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="w-full rounded-xl border border-gray-200 px-5 py-3 font-medium text-gray-600 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
                      >
                        {t('nav.signOut')}
                      </button>
                    </>
                  ) : (
                    <>
                      <Link
                        href="/auth/register"
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-5 py-3 font-semibold text-white shadow-lg"
                      >
                        {t('nav.startFree')}
                        <svg
                          className="h-4 w-4"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M13 7l5 5m0 0l-5 5m5-5H6"
                          />
                        </svg>
                      </Link>
                      <Link
                        href="/auth/login"
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex w-full items-center justify-center rounded-xl border border-gray-200 px-5 py-3 font-medium text-gray-600 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
                      >
                        {t('nav.signIn')}
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Hero Section */}
        <section className="relative flex min-h-[85vh] items-center justify-center px-4 py-12 sm:min-h-[90vh] sm:px-6 sm:py-20">
          <div
            className={`mx-auto max-w-6xl text-center transition-all duration-1000 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}
          >
            {/* Badge */}
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-green-200 bg-green-50 px-3 py-2 dark:border-green-800 dark:bg-green-950 sm:mb-8 sm:px-4">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-green-500" />
              </span>
              <span className="text-xs font-medium text-green-700 dark:text-green-400 sm:text-sm">
                {t('home.badge')}
              </span>
            </div>

            {/* Main headline */}
            <h1 className="mb-4 text-4xl font-bold leading-tight text-gray-900 dark:text-white sm:mb-6 sm:text-5xl md:text-6xl lg:text-7xl">
              {t('home.hero.title1')}
              <br />
              <TypewriterText
                texts={[
                  'Google',
                  'Microsoft',
                  'Amazon',
                  'Meta',
                  'Apple',
                  language === 'vi' ? 'Công ty mơ ước' : 'Your Dream Company',
                ]}
                className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent"
              />
            </h1>

            <p className="mx-auto mb-8 max-w-2xl px-4 text-base leading-relaxed text-gray-600 dark:text-gray-300 sm:mb-10 sm:text-lg md:text-xl">
              {t('home.hero.subtitle')}
              <span className="font-medium text-gray-900 dark:text-white">
                {' '}
                {t('home.hero.subtitleBold')}
              </span>
            </p>

            {/* CTA Buttons - Always go directly to mock interview (no login required) */}
            <div className="mb-8 flex flex-col justify-center gap-3 px-4 sm:mb-12 sm:flex-row sm:gap-4">
              <Link
                href="/mock-interview"
                className="group rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-3.5 text-base font-semibold text-white transition-all hover:-translate-y-1 hover:shadow-2xl hover:shadow-blue-500/25 sm:rounded-2xl sm:px-8 sm:py-4 sm:text-lg"
              >
                <span className="flex items-center justify-center gap-2">
                  {t('home.hero.startFree')}
                  <svg
                    className="h-5 w-5 transition-transform group-hover:translate-x-1"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M13 7l5 5m0 0l-5 5m5-5H6"
                    />
                  </svg>
                </span>
              </Link>
              <Link
                href="#how-it-works"
                className="rounded-xl border-2 border-gray-200 bg-white px-6 py-3.5 text-base font-semibold text-gray-700 transition-all hover:border-gray-300 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:border-gray-600 dark:hover:bg-gray-700 sm:rounded-2xl sm:px-8 sm:py-4 sm:text-lg"
              >
                <span className="flex items-center justify-center gap-2">
                  {t('home.hero.howItWorks')}
                </span>
              </Link>
            </div>

            {/* Trust indicators */}
            <div className="flex flex-wrap justify-center gap-2 px-2 text-xs text-gray-500 dark:text-gray-400 sm:gap-4 sm:text-sm md:gap-6">
              <div className="flex items-center gap-1.5 rounded-full border border-gray-100 bg-white px-3 py-1.5 shadow-sm dark:border-gray-700 dark:bg-gray-800 sm:gap-2 sm:px-4 sm:py-2">
                <span className="text-green-500">✓</span>
                <span>{t('home.hero.noAccount')}</span>
              </div>
              <div className="flex items-center gap-1.5 rounded-full border border-gray-100 bg-white px-3 py-1.5 shadow-sm dark:border-gray-700 dark:bg-gray-800 sm:gap-2 sm:px-4 sm:py-2">
                <span className="text-green-500">✓</span>
                <span>{t('home.hero.free')}</span>
              </div>
              <div className="flex items-center gap-1.5 rounded-full border border-gray-100 bg-white px-3 py-1.5 shadow-sm dark:border-gray-700 dark:bg-gray-800 sm:gap-2 sm:px-4 sm:py-2">
                <span className="text-green-500">✓</span>
                <span>{t('home.hero.aiFeedback')}</span>
              </div>
            </div>
          </div>

          {/* Floating decorations */}
          <div className="absolute left-10 top-20 hidden lg:block">
            <FloatingElement delay={0}>
              <div className="rounded-2xl border border-gray-200 bg-white/80 p-4 shadow-lg backdrop-blur-xl dark:border-gray-700 dark:bg-gray-800/80">
                <span className="text-3xl">💼</span>
              </div>
            </FloatingElement>
          </div>
          <div className="absolute right-20 top-40 hidden lg:block">
            <FloatingElement delay={0.5}>
              <div className="rounded-2xl border border-gray-200 bg-white/80 p-4 shadow-lg backdrop-blur-xl dark:border-gray-700 dark:bg-gray-800/80">
                <span className="text-3xl">🎤</span>
              </div>
            </FloatingElement>
          </div>
          <div className="absolute bottom-40 left-20 hidden lg:block">
            <FloatingElement delay={1}>
              <div className="rounded-2xl border border-gray-200 bg-white/80 p-4 shadow-lg backdrop-blur-xl dark:border-gray-700 dark:bg-gray-800/80">
                <span className="text-3xl">📊</span>
              </div>
            </FloatingElement>
          </div>
          <div className="absolute bottom-20 right-10 hidden lg:block">
            <FloatingElement delay={1.5}>
              <div className="rounded-2xl border border-gray-200 bg-white/80 p-4 shadow-lg backdrop-blur-xl dark:border-gray-700 dark:bg-gray-800/80">
                <span className="text-3xl">🏆</span>
              </div>
            </FloatingElement>
          </div>
        </section>

        {/* Stats Section */}
        <section
          ref={statsRef}
          className="relative border-y border-gray-200 bg-white/60 py-12 backdrop-blur-xl dark:border-gray-700 dark:bg-gray-900/60 sm:py-16"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="grid grid-cols-1 gap-6 text-center sm:grid-cols-3 sm:gap-8">
              <div className="p-4 sm:p-6">
                <div className="mb-2 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-4xl font-bold text-transparent sm:text-5xl">
                  {interviews.count.toLocaleString()}+
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 sm:text-base">
                  {t('home.stats.interviews')}
                </p>
              </div>
              <div className="p-4 sm:p-6">
                <div className="mb-2 bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-4xl font-bold text-transparent sm:text-5xl">
                  {users.count.toLocaleString()}+
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 sm:text-base">
                  {t('home.stats.users')}
                </p>
              </div>
              <div className="p-4 sm:p-6">
                <div className="mb-2 bg-gradient-to-r from-green-600 to-teal-600 bg-clip-text text-4xl font-bold text-transparent sm:text-5xl">
                  {improvement.count}%
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 sm:text-base">
                  {t('home.stats.improvement')}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Company Marquee - Social Proof */}
        <section className="overflow-hidden bg-gradient-to-r from-slate-50 via-white to-slate-50 py-8 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
          <div className="mb-6 text-center">
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
              {t('home.stats.trusted')}
            </p>
          </div>
          <CompanyMarquee />
        </section>

        {/* Interactive Demo Preview */}
        <AnimatedSection className="bg-white px-4 py-16 dark:bg-gray-900">
          <div className="mx-auto max-w-6xl">
            <div className="grid items-center gap-12 lg:grid-cols-2">
              <div>
                <AnimatedSection delay={100}>
                  <span className="text-sm font-medium uppercase tracking-wider text-blue-600 dark:text-blue-400">
                    {t('home.demo.badge')}
                  </span>
                  <h2 className="mb-4 mt-3 text-3xl font-bold text-gray-900 dark:text-white md:text-4xl">
                    {t('home.demo.title')}
                  </h2>
                  <p className="mb-6 text-lg text-gray-600 dark:text-gray-300">
                    {t('home.demo.subtitle')}
                  </p>
                  <ul className="space-y-3">
                    {[
                      {
                        icon: '🎯',
                        text: t('home.demo.feature1'),
                      },
                      {
                        icon: '💬',
                        text: t('home.demo.feature2'),
                      },
                      {
                        icon: '⚡',
                        text: t('home.demo.feature3'),
                      },
                      { icon: '📈', text: t('home.demo.feature4') },
                    ].map((item, i) => (
                      <li
                        key={i}
                        className="flex items-center gap-3 text-gray-700 dark:text-gray-300"
                      >
                        <span className="text-xl">{item.icon}</span>
                        {item.text}
                      </li>
                    ))}
                  </ul>
                </AnimatedSection>
              </div>
              <AnimatedSection delay={200} direction="right">
                <FloatingCard className="relative">
                  <DemoPreview />
                  {/* Decorative elements */}
                  <div className="absolute -right-4 -top-4 h-24 w-24 rounded-full bg-blue-100 opacity-60 blur-2xl" />
                  <div className="absolute -bottom-4 -left-4 h-20 w-20 rounded-full bg-purple-100 opacity-60 blur-2xl" />
                </FloatingCard>
              </AnimatedSection>
            </div>
          </div>
        </AnimatedSection>

        {/* How It Works */}
        <section
          id="how-it-works"
          className="relative px-4 py-16 sm:px-6 sm:py-24"
        >
          <div className="mx-auto max-w-6xl">
            <AnimatedSection className="mb-12 text-center sm:mb-16">
              <span className="text-xs font-medium uppercase tracking-wider text-blue-600 dark:text-blue-400 sm:text-sm">
                {t('home.howItWorks.badge')}
              </span>
              <h2 className="mb-4 mt-3 text-3xl font-bold text-gray-900 dark:text-white sm:text-4xl md:text-5xl">
                {t('home.howItWorks.title')}
              </h2>
              <p className="mx-auto max-w-xl text-base text-gray-600 dark:text-gray-400 sm:text-lg">
                {t('home.howItWorks.subtitle')}
              </p>
            </AnimatedSection>

            <div className="grid gap-6 sm:grid-cols-2 sm:gap-8 md:grid-cols-3">
              {[
                {
                  step: '01',
                  icon: '👤',
                  title: t('home.howItWorks.step1.title'),
                  description: t('home.howItWorks.step1.desc'),
                  color: 'from-blue-500 to-cyan-500',
                },
                {
                  step: '02',
                  icon: '🎯',
                  title: t('home.howItWorks.step2.title'),
                  description: t('home.howItWorks.step2.desc'),
                  color: 'from-purple-500 to-pink-500',
                },
                {
                  step: '03',
                  icon: '🚀',
                  title: t('home.howItWorks.step3.title'),
                  description: t('home.howItWorks.step3.desc'),
                  color: 'from-orange-500 to-red-500',
                },
              ].map((item, i) => (
                <AnimatedSection
                  key={i}
                  delay={i * 150}
                  className="group relative"
                >
                  <div
                    className="absolute inset-0 rounded-3xl bg-gradient-to-r opacity-0 transition-opacity duration-500 group-hover:opacity-10"
                    style={{
                      backgroundImage: `linear-gradient(to right, var(--tw-gradient-stops))`,
                    }}
                  />
                  <div className="relative rounded-3xl border border-gray-200 bg-white p-8 shadow-sm transition-all duration-300 hover:-translate-y-2 hover:border-gray-300 hover:shadow-xl dark:border-gray-700 dark:bg-gray-800 dark:hover:border-gray-600">
                    <div
                      className={`inline-block bg-gradient-to-r px-3 py-1 ${item.color} mb-4 animate-pulse rounded-full text-xs font-bold text-white`}
                    >
                      STEP {item.step}
                    </div>
                    <div className="mb-4 text-5xl transition-transform duration-300 group-hover:scale-110">
                      {item.icon}
                    </div>
                    <h3 className="mb-3 text-xl font-semibold text-gray-900 dark:text-white">
                      {item.title}
                    </h3>
                    <p className="leading-relaxed text-gray-600 dark:text-gray-400">
                      {item.description}
                    </p>
                  </div>
                </AnimatedSection>
              ))}
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section className="relative bg-gradient-to-b from-white to-blue-50 px-4 py-24 dark:from-gray-900 dark:to-gray-800">
          <div className="mx-auto max-w-6xl">
            <AnimatedSection className="mb-16 text-center">
              <span className="text-sm font-medium uppercase tracking-wider text-purple-600 dark:text-purple-400">
                {t('home.features.badge')}
              </span>
              <h2 className="mb-4 mt-3 text-4xl font-bold text-gray-900 dark:text-white md:text-5xl">
                {t('home.features.title')}
              </h2>
              <p className="mx-auto max-w-xl text-lg text-gray-600 dark:text-gray-400">
                {t('home.features.subtitle')}
              </p>
            </AnimatedSection>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  icon: '🤖',
                  title: t('home.features.aiInterviewer'),
                  desc: t('home.features.aiInterviewerDesc'),
                  gradient: 'from-blue-50 to-cyan-50',
                  border: 'border-blue-200',
                },
                {
                  icon: '📊',
                  title: t('home.features.instantFeedback'),
                  desc: t('home.features.instantFeedbackDesc'),
                  gradient: 'from-purple-50 to-pink-50',
                  border: 'border-purple-200',
                },
                {
                  icon: '📝',
                  title: t('home.features.cvBuilder'),
                  desc: t('home.features.cvBuilderDesc'),
                  gradient: 'from-orange-50 to-red-50',
                  border: 'border-orange-200',
                },
                {
                  icon: '🎤',
                  title: t('home.features.voicePractice'),
                  desc: t('home.features.voicePracticeDesc'),
                  gradient: 'from-green-50 to-emerald-50',
                  border: 'border-green-200',
                },
                {
                  icon: '🎯',
                  title: t('home.features.roleSpecific'),
                  desc: t('home.features.roleSpecificDesc'),
                  gradient: 'from-blue-50 to-purple-50',
                  border: 'border-blue-200',
                },
                {
                  icon: '📈',
                  title: t('home.features.progressTracking'),
                  desc: t('home.features.progressTrackingDesc'),
                  gradient: 'from-pink-50 to-rose-50',
                  border: 'border-pink-200',
                },
                {
                  icon: '💡',
                  title: t('home.features.answerTips'),
                  desc: t('home.features.answerTipsDesc'),
                  gradient: 'from-amber-50 to-orange-50',
                  border: 'border-amber-200',
                },
                {
                  icon: '🎁',
                  title: t('home.features.freeForever'),
                  desc: t('home.features.freeForeverDesc'),
                  gradient: 'from-cyan-50 to-teal-50',
                  border: 'border-cyan-200',
                },
              ].map((feature, i) => (
                <FeatureCard
                  key={i}
                  icon={feature.icon}
                  title={feature.title}
                  description={feature.desc}
                  gradient={feature.gradient}
                  border={feature.border}
                  delay={i * 100}
                />
              ))}
            </div>
          </div>
        </section>

        {/* Practice Modes Section - NEW */}
        <section className="relative bg-gradient-to-b from-white to-purple-50 px-4 py-16 dark:from-gray-900 dark:to-gray-800 sm:px-6 sm:py-24">
          <div className="mx-auto max-w-6xl">
            <AnimatedSection className="mb-12 text-center sm:mb-16">
              <span className="text-xs font-medium uppercase tracking-wider text-purple-600 dark:text-purple-400 sm:text-sm">
                {t('home.practiceModes.badge')}
              </span>
              <h2 className="mb-4 mt-3 text-3xl font-bold text-gray-900 dark:text-white sm:text-4xl md:text-5xl">
                {t('home.practiceModes.title')}
              </h2>
              <p className="mx-auto max-w-xl text-base text-gray-600 dark:text-gray-400 sm:text-lg">
                {t('home.practiceModes.subtitle')}
              </p>
            </AnimatedSection>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  icon: '⚡',
                  title: t('home.practiceModes.quickPractice'),
                  description: t('home.practiceModes.quickPracticeDesc'),
                  link: '/quick-practice',
                  gradient: 'from-amber-500 to-orange-500',
                  bgColor: 'from-amber-50 to-orange-50',
                  badge: 'Popular',
                },
                {
                  icon: '🎯',
                  title: t('home.practiceModes.fullInterview'),
                  description: t('home.practiceModes.fullInterviewDesc'),
                  link: '/mock-interview',
                  gradient: 'from-blue-500 to-purple-500',
                  bgColor: 'from-blue-50 to-purple-50',
                  badge: null,
                },
                {
                  icon: '🏢',
                  title: t('home.practiceModes.industrySpecific'),
                  description: t('home.practiceModes.industrySpecificDesc'),
                  link: '/industry-templates',
                  gradient: 'from-indigo-500 to-violet-500',
                  bgColor: 'from-indigo-50 to-violet-50',
                  badge: 'New',
                },
                {
                  icon: '🏆',
                  title: t('nav.leaderboard'),
                  description: language === 'vi' ? 'Cạnh tranh với người khác, kiếm XP và leo hạng!' : 'Compete with others, earn XP, and climb the rankings!',
                  link: '/leaderboard',
                  gradient: 'from-emerald-500 to-green-500',
                  bgColor: 'from-emerald-50 to-green-50',
                  badge: 'New',
                },
              ].map((mode, i) => (
                <AnimatedSection key={i} delay={i * 100}>
                  <Link
                    href={mode.link}
                    className="group relative block h-full rounded-2xl border-2 border-gray-200 bg-white p-6 transition-all hover:-translate-y-2 hover:border-transparent hover:shadow-xl"
                  >
                    {mode.badge && (
                      <div
                        className={`absolute -top-3 right-4 bg-gradient-to-r px-3 py-1 ${mode.gradient} rounded-full text-xs font-semibold text-white shadow-lg`}
                      >
                        {mode.badge}
                      </div>
                    )}
                    <div
                      className={`h-14 w-14 rounded-xl bg-gradient-to-br ${mode.bgColor} mb-4 flex items-center justify-center text-2xl transition-transform group-hover:scale-110`}
                    >
                      {mode.icon}
                    </div>
                    <h3 className="mb-2 text-lg font-semibold text-gray-900 transition-colors group-hover:text-purple-600">
                      {mode.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400">
                      {mode.description}
                    </p>
                    <div className="mt-4 flex items-center text-sm font-medium text-purple-600 opacity-0 transition-opacity dark:text-purple-400 group-hover:opacity-100">
                      {t('home.practiceModes.tryNow')}
                      <svg
                        className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M13 7l5 5m0 0l-5 5m5-5H6"
                        />
                      </svg>
                    </div>
                  </Link>
                </AnimatedSection>
              ))}
            </div>

            {/* Gamification CTA */}
            <AnimatedSection delay={400} className="mt-12 text-center">
              <div className="inline-flex flex-col items-center gap-4 rounded-2xl border border-purple-200 bg-gradient-to-r from-purple-100 to-pink-100 p-6 dark:border-purple-800 dark:from-purple-950 dark:to-pink-950 sm:flex-row">
                <div className="flex items-center gap-3">
                  <span className="text-4xl">🎮</span>
                  <div className="text-left">
                    <p className="font-semibold text-gray-900 dark:text-white">
                      {t('home.practiceModes.gamified')}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {t('home.practiceModes.gamifiedDesc')}
                    </p>
                  </div>
                </div>
                <Link
                  href="/achievements"
                  className="whitespace-nowrap rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 px-6 py-2.5 font-medium text-white transition-all hover:shadow-lg"
                >
                  {t('home.practiceModes.viewAchievements')}
                </Link>
              </div>
            </AnimatedSection>
          </div>
        </section>

        {/* Free During Launch Section */}
        <section className="relative px-4 py-24">
          <div className="mx-auto max-w-5xl">
            <div className="mb-16 text-center">
              <span className="text-sm font-medium uppercase tracking-wider text-green-600 dark:text-green-400">
                {t('home.launch.badge')}
              </span>
              <h2 className="mb-4 mt-3 text-4xl font-bold text-gray-900 dark:text-white md:text-5xl">
                {t('home.launch.title')}
              </h2>
              <p className="mx-auto max-w-xl text-lg text-gray-600 dark:text-gray-400">
                {t('home.launch.subtitle')}
              </p>
            </div>

            <div className="mx-auto max-w-2xl">
              {/* Free Tier */}
              <div className="relative rounded-3xl border-2 border-green-300 bg-gradient-to-br from-green-50 to-emerald-50 p-8 shadow-lg dark:border-green-700 dark:from-green-950 dark:to-emerald-950">
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-green-500 to-emerald-500 px-4 py-1 text-sm font-medium text-white">
                  🎉 {t('home.launch.badge')}
                </div>
                <div className="mb-6 flex items-center gap-3">
                  <div className="rounded-xl bg-green-100 p-3 dark:bg-green-900">
                    <span className="text-3xl">🎁</span>
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                      {t('home.launch.planTitle')}
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {t('home.launch.planSubtitle')}
                    </p>
                  </div>
                </div>
                <div className="mb-6">
                  <span className="text-5xl font-bold text-gray-900 dark:text-white">$0</span>
                  <span className="ml-2 text-gray-500 dark:text-gray-400">
                    {language === 'vi' ? 'mãi mãi trong thời gian ra mắt' : 'forever during launch'}
                  </span>
                </div>
                <ul className="mb-8 space-y-4">
                  {[
                    t('home.launch.feature1'),
                    t('home.launch.feature2'),
                    t('home.launch.feature3'),
                    t('home.launch.feature4'),
                    t('home.launch.feature5'),
                    t('home.launch.feature6'),
                  ].map((item, i) => (
                    <li
                      key={i}
                      className="flex items-center gap-3 text-gray-700 dark:text-gray-300"
                    >
                      <span className="text-lg text-green-500">✓</span>
                      {item}
                    </li>
                  ))}
                </ul>
                <Link
                  href="/mock-interview"
                  className="block w-full rounded-xl bg-gradient-to-r from-green-500 to-emerald-500 py-4 text-center font-semibold text-white shadow-lg transition-colors hover:from-green-600 hover:to-emerald-600"
                >
                  {t('home.launch.cta')}
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section className="relative bg-gradient-to-b from-blue-50 to-white px-4 py-24 dark:from-gray-800 dark:to-gray-900">
          <div className="mx-auto max-w-6xl">
            <div className="mb-16 text-center">
              <span className="text-sm font-medium uppercase tracking-wider text-pink-600 dark:text-pink-400">
                {t('home.testimonials.badge')}
              </span>
              <h2 className="mb-4 mt-3 text-4xl font-bold text-gray-900 dark:text-white md:text-5xl">
                {t('home.testimonials.title')}
              </h2>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {[
                {
                  name: 'Sarah Chen',
                  role: 'Software Engineer @ Google',
                  image: '👩‍💻',
                  text: 'InterviewAI helped me prepare for my Google interview. The AI feedback was incredibly detailed and helped me improve my communication.',
                  rating: 5,
                },
                {
                  name: 'Michael Park',
                  role: 'Product Manager @ Meta',
                  image: '👨‍💼',
                  text: 'I practiced every day with the free interview for 2 weeks. The behavioral questions were spot-on for my PM interview!',
                  rating: 5,
                },
                {
                  name: 'Emily Johnson',
                  role: 'Data Scientist @ Amazon',
                  image: '👩‍🔬',
                  text: 'The instant feedback feature is amazing. I could see exactly where I needed to improve and track my progress over time.',
                  rating: 5,
                },
              ].map((testimonial, i) => (
                <div
                  key={i}
                  className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition-all hover:shadow-lg dark:border-gray-700 dark:bg-gray-800"
                >
                  <div className="mb-4 flex items-center gap-1">
                    {[...Array(testimonial.rating)].map((_, j) => (
                      <span key={j} className="text-yellow-400">
                        ⭐
                      </span>
                    ))}
                  </div>
                  <p className="mb-6 leading-relaxed text-gray-600 dark:text-gray-300">
                    "{testimonial.text}"
                  </p>
                  <div className="flex items-center gap-3">
                    <div className="text-3xl">{testimonial.image}</div>
                    <div>
                      <div className="font-semibold text-gray-900 dark:text-white">
                        {testimonial.name}
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        {testimonial.role}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ Section - Great for SEO */}
        <section className="relative bg-white px-4 py-24 dark:bg-gray-900">
          <div className="mx-auto max-w-4xl">
            <div className="mb-16 text-center">
              <span className="text-sm font-medium uppercase tracking-wider text-blue-600 dark:text-blue-400">
                {t('home.faq.badge')}
              </span>
              <h2 className="mb-4 mt-3 text-4xl font-bold text-gray-900 dark:text-white md:text-5xl">
                {t('home.faq.title')}
              </h2>
              <p className="mx-auto max-w-xl text-lg text-gray-600 dark:text-gray-400">
                {t('home.faq.subtitle')}
              </p>
            </div>

            <div className="space-y-4">
              {[
                {
                  question: t('home.faq.q1'),
                  answer: t('home.faq.a1'),
                },
                {
                  question: t('home.faq.q2'),
                  answer: t('home.faq.a2'),
                },
                {
                  question: t('home.faq.q3'),
                  answer: t('home.faq.a3'),
                },
                {
                  question: t('home.faq.q4'),
                  answer: t('home.faq.a4'),
                },
                {
                  question: t('home.faq.q5'),
                  answer: t('home.faq.a5'),
                },
                {
                  question: t('home.faq.q6'),
                  answer: t('home.faq.a6'),
                },
                {
                  question: t('home.faq.q7'),
                  answer: t('home.faq.a7'),
                },
                {
                  question: t('home.faq.q8'),
                  answer: t('home.faq.a8'),
                },
              ].map((faq, i) => (
                <details
                  key={i}
                  className="group overflow-hidden rounded-2xl border border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-800"
                >
                  <summary className="flex cursor-pointer items-center justify-between p-6 text-lg font-medium text-gray-900 transition-colors hover:bg-gray-100 dark:text-white dark:hover:bg-gray-700">
                    {faq.question}
                    <span className="ml-4 text-gray-400 transition-transform group-open:rotate-180">
                      <svg
                        className="h-5 w-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 9l-7 7-7-7"
                        />
                      </svg>
                    </span>
                  </summary>
                  <div className="px-6 pb-6 leading-relaxed text-gray-600 dark:text-gray-400">
                    {faq.answer}
                  </div>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Social Sharing / Share the Love Section */}
        <section className="relative bg-gradient-to-r from-blue-50 to-purple-50 px-4 py-16 dark:from-blue-950 dark:to-purple-950">
          <div className="mx-auto max-w-4xl text-center">
            <h2 className="mb-4 text-2xl font-bold text-gray-900 dark:text-white md:text-3xl">
              {t('home.share.title')}
            </h2>
            <p className="mb-8 text-gray-600 dark:text-gray-400">
              {t('home.share.subtitle')}
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <a
                href="https://twitter.com/intent/tweet?text=I%20found%20an%20amazing%20free%20AI%20interview%20practice%20tool!%20It%20gives%20instant%20feedback%20and%20really%20helps%20prepare%20for%20interviews.%20Check%20it%20out:%20https://interviewai.app"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 rounded-xl bg-[#1DA1F2] px-6 py-3 font-medium text-white transition-colors hover:bg-[#1a8cd8]"
              >
                <svg
                  className="h-5 w-5"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z" />
                </svg>
                {t('home.share.twitter')}
              </a>
              <a
                href="https://www.linkedin.com/sharing/share-offsite/?url=https://interviewai.app"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 rounded-xl bg-[#0077B5] px-6 py-3 font-medium text-white transition-colors hover:bg-[#006399]"
              >
                <svg
                  className="h-5 w-5"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                </svg>
                {t('home.share.linkedin')}
              </a>
              <a
                href="https://wa.me/?text=I%20found%20an%20amazing%20free%20AI%20interview%20practice%20tool!%20Check%20it%20out:%20https://interviewai.app"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 rounded-xl bg-[#25D366] px-6 py-3 font-medium text-white transition-colors hover:bg-[#20bd5a]"
              >
                <svg
                  className="h-5 w-5"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                </svg>
                {t('home.share.whatsapp')}
              </a>
              <button
                onClick={() => {
                  navigator.clipboard.writeText('https://interviewai.app');
                  alert('Link copied to clipboard!');
                }}
                className="flex items-center gap-2 rounded-xl bg-gray-800 px-6 py-3 font-medium text-white transition-colors hover:bg-gray-700"
              >
                <svg
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                  />
                </svg>
                {t('home.share.copy')}
              </button>
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="relative px-4 py-24">
          <div className="mx-auto max-w-4xl text-center">
            <div className="relative">
              <div className="absolute inset-0 rounded-3xl bg-gradient-to-r from-blue-400 to-purple-400 opacity-20 blur-3xl" />
              <div className="relative rounded-3xl border border-gray-200 bg-gradient-to-br from-white to-blue-50 p-12 shadow-xl dark:border-gray-700 dark:from-gray-800 dark:to-gray-900">
                <h2 className="mb-4 text-4xl font-bold text-gray-900 dark:text-white md:text-5xl">
                  {t('home.cta.title')}
                </h2>
                <p className="mx-auto mb-8 max-w-xl text-xl text-gray-600 dark:text-gray-400">
                  {t('home.cta.subtitle')}
                </p>
                {isLoggedIn ? (
                  <Link
                    href="/mock-interview"
                    className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 px-8 py-4 text-lg font-semibold text-white transition-all hover:-translate-y-1 hover:shadow-2xl hover:shadow-blue-500/25"
                  >
                    {t('home.cta.startPracticing')}
                  </Link>
                ) : (
                  <Link
                    href="/auth/register"
                    className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 px-8 py-4 text-lg font-semibold text-white transition-all hover:-translate-y-1 hover:shadow-2xl hover:shadow-blue-500/25"
                  >
                    {t('home.cta.createAccount')}
                  </Link>
                )}
                <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">
                  {t('home.cta.note')}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="relative border-t border-gray-200 bg-white py-12 dark:border-gray-700 dark:bg-gray-900">
          <div className="mx-auto max-w-6xl px-4">
            <div className="mb-8 grid grid-cols-2 gap-8 md:grid-cols-4">
              {/* Brand */}
              <div className="col-span-2 md:col-span-1">
                <div className="mb-4 flex items-center gap-2">
                  <span className="text-2xl">🎯</span>
                  <span className="text-xl font-bold text-gray-900 dark:text-white">
                    InterviewAI
                  </span>
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {t('footer.description')}
                </p>
              </div>

              {/* Practice */}
              <div>
                <h4 className="mb-3 font-semibold text-gray-900 dark:text-white">{t('footer.practice')}</h4>
                <div className="space-y-2">
                  <Link
                    href="/mock-interview"
                    className="block text-sm text-gray-600 transition-colors hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
                  >
                    {t('practice.fullInterview')}
                  </Link>
                  <Link
                    href="/quick-practice"
                    className="block text-sm text-gray-600 transition-colors hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
                  >
                    {t('practice.quickPractice')}
                  </Link>
                  <Link
                    href="/industry-templates"
                    className="block text-sm text-gray-600 transition-colors hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
                  >
                    {t('practice.industryTemplates')}
                  </Link>
                </div>
              </div>

              {/* Progress */}
              <div>
                <h4 className="mb-3 font-semibold text-gray-900 dark:text-white">{t('footer.progress')}</h4>
                <div className="space-y-2">
                  <Link
                    href="/leaderboard"
                    className="block text-sm text-gray-600 transition-colors hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
                  >
                    {t('nav.leaderboard')}
                  </Link>
                  <Link
                    href="/achievements"
                    className="block text-sm text-gray-600 transition-colors hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
                  >
                    {t('practice.achievements')}
                  </Link>
                  <Link
                    href="/share-results"
                    className="block text-sm text-gray-600 transition-colors hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
                  >
                    {t('footer.shareResults')}
                  </Link>
                </div>
              </div>

              {/* Resources */}
              <div>
                <h4 className="mb-3 font-semibold text-gray-900 dark:text-white">{t('footer.resources')}</h4>
                <div className="space-y-2">
                  <Link
                    href="/resume"
                    className="block text-sm text-gray-600 transition-colors hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
                  >
                    {t('nav.cvBuilder')}
                  </Link>
                  <Link
                    href="/getting-started"
                    className="block text-sm text-gray-600 transition-colors hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
                  >
                    {t('footer.gettingStarted')}
                  </Link>
                  <Link
                    href="/about"
                    className="block text-sm text-gray-600 transition-colors hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
                  >
                    {t('footer.aboutUs')}
                  </Link>
                </div>
              </div>
            </div>

            <div className="flex flex-col items-center justify-between gap-4 border-t border-gray-200 pt-8 dark:border-gray-700 md:flex-row">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {t('footer.rights')}
              </p>
              <div className="flex items-center gap-4">
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  {t('footer.freeLaunch')}
                </span>
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-green-500" />
                </span>
              </div>
            </div>
          </div>
        </footer>

        {/* CSS for animations */}
        <style jsx>{`
          @keyframes blob {
            0%,
            100% {
              transform: translate(0, 0) scale(1);
            }
            25% {
              transform: translate(20px, -30px) scale(1.1);
            }
            50% {
              transform: translate(-20px, 20px) scale(0.9);
            }
            75% {
              transform: translate(30px, 10px) scale(1.05);
            }
          }
          @keyframes float {
            0%,
            100% {
              transform: translateY(0px);
            }
            50% {
              transform: translateY(-20px);
            }
          }
          .animate-blob {
            animation: blob 7s infinite;
          }
          .animate-float {
            animation: float 6s ease-in-out infinite;
          }
          .animation-delay-2000 {
            animation-delay: 2s;
          }
          .animation-delay-4000 {
            animation-delay: 4s;
          }
        `}</style>
      </div>
    </>
  );
}
