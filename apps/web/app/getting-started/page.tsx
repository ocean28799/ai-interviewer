'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

const GUIDE_SECTIONS = [
  {
    id: 'getting-started',
    title: '🚀 Getting Started',
    icon: '🚀',
    content: [
      {
        title: 'Create Your Free Account',
        description:
          "Sign up with just your email - no credit card required. You'll immediately get access to your daily free interview.",
        action: { label: 'Create Account', href: '/auth/register' },
      },
      {
        title: 'Start Your First Interview',
        description:
          'Head to the Mock Interview page and select your interview type. Our AI will guide you through the process.',
        action: { label: 'Start Interview', href: '/mock-interview' },
      },
    ],
  },
  {
    id: 'interview-types',
    title: '🎯 Interview Types',
    icon: '🎯',
    content: [
      {
        title: 'Behavioral Interview',
        description:
          'Practice answering questions about your past experiences, teamwork, leadership, and problem-solving using the STAR method (Situation, Task, Action, Result).',
        tips: [
          'Use specific examples',
          'Quantify your achievements',
          'Show self-awareness',
        ],
      },
      {
        title: 'Technical Interview',
        description:
          'Test your technical knowledge with coding challenges, system design questions, and problem-solving scenarios tailored to your target role.',
        tips: [
          'Think out loud',
          'Ask clarifying questions',
          'Consider edge cases',
        ],
      },
      {
        title: 'Case Study Interview',
        description:
          'Practice business analysis and strategic thinking with real-world case scenarios commonly used by consulting firms and tech companies.',
        tips: [
          'Structure your approach',
          'Make reasonable assumptions',
          'Communicate your thought process',
        ],
      },
      {
        title: 'General Interview',
        description:
          'A comprehensive mix of all question types to simulate a real interview experience. Great for overall preparation.',
        tips: ['Stay flexible', 'Be concise', 'Show enthusiasm'],
      },
    ],
  },
  {
    id: 'daily-free',
    title: '🎁 Free During Launch',
    icon: '🎁',
    content: [
      {
        title: 'Everything is Free!',
        description:
          'During our launch period, all features are completely free! Practice as much as you want with no limits.',
      },
      {
        title: 'What You Get Free',
        description: 'Enjoy unlimited access to all our premium features:',
        tips: [
          'Unlimited interview sessions',
          'Up to 60 minutes per session',
          'AI feedback & scoring',
          'Progress tracking',
          'AI CV Builder',
        ],
      },
    ],
  },
  {
    id: 'tips-for-success',
    title: '💡 Tips for Success',
    icon: '💡',
    content: [
      {
        title: 'Practice Regularly',
        description:
          'Consistency is key to improvement. Try to practice at least a few times per week to build confidence and refine your answers.',
      },
      {
        title: 'Review Your Feedback',
        description:
          'After each session, carefully review the AI feedback and scoring. Focus on improving the areas where you scored lowest.',
        tips: [
          'Take notes on recurring feedback themes',
          'Practice addressing your weak points',
          'Track your progress over time',
        ],
      },
      {
        title: 'Simulate Real Conditions',
        description:
          'Practice in a quiet environment, dress professionally, and treat each session like a real interview for the best results.',
        action: { label: 'Start Practicing', href: '/mock-interview' },
      },
    ],
  },
  {
    id: 'ai-feedback',
    title: '📊 AI Feedback & Scoring',
    icon: '📊',
    content: [
      {
        title: 'Real-Time Evaluation',
        description:
          'After each answer, our AI provides instant feedback on your response, including a score and suggestions for improvement.',
      },
      {
        title: 'What Gets Scored',
        description: 'Our AI evaluates multiple aspects of your answers:',
        criteria: [
          {
            name: 'Relevance',
            description: 'How well your answer addresses the question',
          },
          {
            name: 'Structure',
            description: 'Organization and clarity of your response',
          },
          {
            name: 'Depth',
            description: 'Level of detail and examples provided',
          },
          {
            name: 'Communication',
            description: 'How clearly you express your thoughts',
          },
        ],
      },
      {
        title: 'End-of-Session Report',
        description:
          'At the end of each session, receive a comprehensive report with your overall score, strengths, areas for improvement, and specific tips.',
      },
    ],
  },
  {
    id: 'cv-builder',
    title: '📝 AI CV Builder',
    icon: '📝',
    content: [
      {
        title: 'Create Professional CVs',
        description:
          'Our AI CV Builder helps you create tailored, professional resumes that highlight your strengths for your target role.',
        action: { label: 'Try CV Builder', href: '/resume' },
      },
      {
        title: 'Features',
        description: 'Get the most out of your CV:',
        tips: [
          'Upload existing resume or start fresh',
          'AI suggestions for improvement',
          'Multiple professional templates',
          'Export to PDF or Word',
          'Tailored for your target role',
        ],
      },
    ],
  },
  {
    id: 'tips',
    title: '💡 Pro Tips',
    icon: '💡',
    content: [
      {
        title: 'Before the Interview',
        tips: [
          'Research the company thoroughly',
          'Prepare your STAR stories',
          'Practice in a quiet environment',
          'Have water nearby',
          'Test your microphone if using voice',
        ],
      },
      {
        title: 'During the Interview',
        tips: [
          'Take a breath before answering',
          "It's okay to ask for clarification",
          'Be concise but thorough',
          'Show enthusiasm and interest',
          'Use specific examples from your experience',
        ],
      },
      {
        title: 'After the Interview',
        tips: [
          'Review your feedback carefully',
          'Note areas for improvement',
          'Practice weak areas in your next session',
          'Track your progress over time',
          'Celebrate your improvements!',
        ],
      },
    ],
  },
];

export default function GettingStartedPage() {
  const router = useRouter();
  const [activeSection, setActiveSection] = useState('getting-started');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  useEffect(() => {
    const userId = localStorage.getItem('userId');
    setIsLoggedIn(!!userId);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50">
      {/* Animated background */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="animate-blob absolute -right-40 -top-40 h-80 w-80 rounded-full bg-blue-200 opacity-30 mix-blend-multiply blur-3xl filter sm:h-96 sm:w-96" />
        <div className="animate-blob animation-delay-2000 absolute -bottom-40 -left-40 h-80 w-80 rounded-full bg-purple-200 opacity-30 mix-blend-multiply blur-3xl filter sm:h-96 sm:w-96" />
      </div>

      {/* Modern Header */}
      <header className="sticky top-0 z-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between sm:h-20">
            {/* Logo */}
            <Link href="/" className="group flex items-center gap-2 sm:gap-3">
              <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 shadow-lg shadow-blue-500/25 sm:h-11 sm:w-11">
                <span className="text-xl sm:text-2xl">🎯</span>
              </div>
              <span className="text-xl font-bold text-gray-900 sm:text-2xl">
                Interview
                <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  AI
                </span>
              </span>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden items-center md:flex">
              <div className="flex items-center gap-1 rounded-full border border-gray-100 bg-white/80 px-2 py-2 shadow-lg shadow-gray-200/50 backdrop-blur-xl">
                <Link
                  href="/"
                  className="rounded-full px-4 py-2 text-sm font-medium text-gray-600 transition-all hover:bg-gray-100 hover:text-gray-900"
                >
                  Home
                </Link>
                <Link
                  href="/resume"
                  className="rounded-full px-4 py-2 text-sm font-medium text-gray-600 transition-all hover:bg-gray-100 hover:text-gray-900"
                >
                  CV Builder
                </Link>
              </div>
            </nav>

            {/* Desktop CTA */}
            <div className="hidden items-center gap-3 md:flex">
              {isLoggedIn ? (
                <Link
                  href="/mock-interview"
                  className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/25 transition-all hover:shadow-xl"
                >
                  Dashboard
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
              ) : (
                <Link
                  href="/auth/register"
                  className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/25 transition-all hover:shadow-xl"
                >
                  Start Free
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
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="rounded-xl border border-gray-100 bg-white/80 p-2 shadow-lg shadow-gray-200/50 backdrop-blur-xl md:hidden"
            >
              <div className="flex h-5 w-6 flex-col justify-between">
                <span
                  className={`block h-0.5 w-6 transform bg-gray-600 transition-all ${mobileMenuOpen ? 'translate-y-2 rotate-45' : ''}`}
                />
                <span
                  className={`block h-0.5 w-6 bg-gray-600 transition-all ${mobileMenuOpen ? 'opacity-0' : ''}`}
                />
                <span
                  className={`block h-0.5 w-6 transform bg-gray-600 transition-all ${mobileMenuOpen ? '-translate-y-2 -rotate-45' : ''}`}
                />
              </div>
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        <div
          className={`fixed inset-0 z-40 transition-all duration-300 md:hidden ${mobileMenuOpen ? 'visible' : 'invisible'}`}
        >
          <div
            className={`absolute inset-0 bg-black/20 backdrop-blur-sm transition-opacity ${mobileMenuOpen ? 'opacity-100' : 'opacity-0'}`}
            onClick={() => setMobileMenuOpen(false)}
          />
          <div
            className={`absolute right-0 top-0 h-full w-full max-w-sm transform bg-white shadow-2xl transition-transform ${mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'}`}
          >
            <div className="flex h-full flex-col px-6 pb-6 pt-20">
              <nav className="flex-1 space-y-2">
                <Link
                  href="/"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 rounded-xl px-4 py-3 text-gray-700 hover:bg-gray-100"
                >
                  <span className="text-xl">🏠</span>
                  <span className="font-medium">Home</span>
                </Link>
                <Link
                  href="/resume"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 rounded-xl px-4 py-3 text-gray-700 hover:bg-gray-100"
                >
                  <span className="text-xl">📄</span>
                  <span className="font-medium">CV Builder</span>
                </Link>
              </nav>
              <div className="border-t pt-6">
                <Link
                  href={isLoggedIn ? '/mock-interview' : '/auth/register'}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-5 py-3 font-semibold text-white"
                >
                  {isLoggedIn ? 'Go to Dashboard' : 'Start Free'}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
        {/* Page Header */}
        <div className="mb-8 text-center sm:mb-12">
          <span className="text-xs font-medium uppercase tracking-wider text-blue-600 sm:text-sm">
            Documentation
          </span>
          <h1 className="mb-4 mt-3 text-3xl font-bold text-gray-900 sm:text-4xl md:text-5xl">
            Getting Started Guide
          </h1>
          <p className="mx-auto max-w-2xl px-4 text-base text-gray-600 sm:text-lg">
            Everything you need to know to ace your interviews with InterviewAI
          </p>
        </div>

        {/* Mobile Sidebar Toggle */}
        <div className="mb-6 lg:hidden">
          <button
            onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
            className="flex w-full items-center justify-between rounded-xl border border-gray-200 bg-white px-4 py-3 shadow-sm"
          >
            <span className="font-medium text-gray-700">Navigation</span>
            <svg
              className={`h-5 w-5 text-gray-500 transition-transform ${mobileSidebarOpen ? 'rotate-180' : ''}`}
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

          {/* Mobile Sidebar */}
          <div
            className={`mt-2 overflow-hidden transition-all duration-300 ${mobileSidebarOpen ? 'max-h-96' : 'max-h-0'}`}
          >
            <div className="rounded-xl border border-gray-200 bg-white p-4">
              <nav className="space-y-1">
                {GUIDE_SECTIONS.map((section) => (
                  <button
                    key={section.id}
                    onClick={() => {
                      setActiveSection(section.id);
                      setMobileSidebarOpen(false);
                      document
                        .getElementById(section.id)
                        ?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left transition-all ${
                      activeSection === section.id
                        ? 'border border-purple-200 bg-gradient-to-r from-blue-50 to-purple-50 text-gray-900'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <span className="text-xl">{section.icon}</span>
                    <span className="text-sm font-medium">
                      {section.title.replace(/^[^\s]+\s/, '')}
                    </span>
                  </button>
                ))}
              </nav>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-8 lg:flex-row">
          {/* Desktop Sidebar Navigation */}
          <aside className="hidden flex-shrink-0 lg:block lg:w-64">
            <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm lg:sticky lg:top-24">
              <nav className="space-y-1">
                {GUIDE_SECTIONS.map((section) => (
                  <button
                    key={section.id}
                    onClick={() => {
                      setActiveSection(section.id);
                      document
                        .getElementById(section.id)
                        ?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left transition-all ${
                      activeSection === section.id
                        ? 'border border-purple-200 bg-gradient-to-r from-blue-50 to-purple-50 text-gray-900'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                  >
                    <span className="text-xl">{section.icon}</span>
                    <span className="text-sm font-medium">
                      {section.title.replace(/^[^\s]+\s/, '')}
                    </span>
                  </button>
                ))}
              </nav>

              {/* Quick Start CTA */}
              <div className="mt-6 rounded-xl border border-green-200 bg-gradient-to-br from-green-50 to-emerald-50 p-4">
                <p className="mb-2 text-sm font-medium text-green-700">
                  Ready to start?
                </p>
                <Link
                  href={isLoggedIn ? '/mock-interview' : '/auth/register'}
                  className="block w-full rounded-lg bg-green-500 py-2 text-center text-sm font-medium text-white transition-colors hover:bg-green-600"
                >
                  {isLoggedIn ? 'Start Interview' : 'Create Free Account'}
                </Link>
              </div>
            </div>
          </aside>

          {/* Main Content */}
          <div className="flex-1 space-y-12">
            {GUIDE_SECTIONS.map((section) => (
              <section
                key={section.id}
                id={section.id}
                className="scroll-mt-24"
              >
                <h2 className="mb-6 flex items-center gap-3 text-2xl font-bold text-gray-900">
                  <span className="text-3xl">{section.icon}</span>
                  {section.title.replace(/^[^\s]+\s/, '')}
                </h2>

                <div className="space-y-6">
                  {section.content.map((item, i) => (
                    <div
                      key={i}
                      className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition-all hover:border-gray-300 hover:shadow-md"
                    >
                      <h3 className="mb-3 text-xl font-semibold text-gray-900">
                        {item.title}
                      </h3>
                      {'description' in item && (
                        <p className="mb-4 leading-relaxed text-gray-600">
                          {item.description}
                        </p>
                      )}

                      {/* Tips list */}
                      {'tips' in item && item.tips && (
                        <ul className="mb-4 space-y-2">
                          {(item.tips as string[]).map(
                            (tip: string, j: number) => (
                              <li
                                key={j}
                                className="flex items-start gap-2 text-gray-600"
                              >
                                <span className="mt-0.5 text-green-500">✓</span>
                                {tip}
                              </li>
                            )
                          )}
                        </ul>
                      )}

                      {/* Criteria list */}
                      {'criteria' in item && item.criteria && (
                        <div className="mb-4 grid gap-3 sm:grid-cols-2">
                          {item.criteria.map(
                            (
                              criterion: { name: string; description: string },
                              j: number
                            ) => (
                              <div
                                key={j}
                                className="rounded-lg border border-gray-100 bg-gray-50 p-3"
                              >
                                <div className="mb-1 font-medium text-gray-900">
                                  {criterion.name}
                                </div>
                                <div className="text-sm text-gray-500">
                                  {criterion.description}
                                </div>
                              </div>
                            )
                          )}
                        </div>
                      )}

                      {/* Action button */}
                      {'action' in item && item.action && (
                        <Link
                          href={item.action.href}
                          className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 px-4 py-2 text-sm font-medium text-white transition-all hover:from-blue-700 hover:to-purple-700"
                        >
                          {item.action.label}
                          <svg
                            className="h-4 w-4"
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
                        </Link>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            ))}

            {/* Final CTA */}
            <div className="rounded-2xl border border-purple-200 bg-gradient-to-br from-blue-50 to-purple-50 p-8 text-center">
              <h2 className="mb-4 text-2xl font-bold text-gray-900">
                Ready to Ace Your Next Interview?
              </h2>
              <p className="mx-auto mb-6 max-w-lg text-gray-600">
                Start practicing today with your free daily interview. No credit
                card required!
              </p>
              <Link
                href={isLoggedIn ? '/mock-interview' : '/auth/register'}
                className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 px-8 py-4 font-semibold text-white shadow-lg transition-all hover:from-blue-700 hover:to-purple-700"
              >
                {isLoggedIn ? '🚀 Start Practicing' : '🎁 Create Free Account'}
              </Link>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative mt-12 border-t border-gray-200 bg-white py-8">
        <div className="mx-auto max-w-7xl px-4 text-center text-sm text-gray-500">
          © 2026 InterviewAI. All rights reserved.
        </div>
      </footer>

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
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
      `}</style>
    </div>
  );
}
