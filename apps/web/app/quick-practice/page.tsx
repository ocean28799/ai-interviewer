'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { trpc } from '../lib/trpc';
import {
  AnimatedSection,
  GradientOrbs,
} from '../components/AnimatedComponents';

const QUICK_PRACTICE_TYPES = [
  {
    id: 'BEHAVIORAL',
    name: 'Tell Me About Yourself',
    icon: '🎤',
    description: '5 essential self-intro questions',
    color: 'from-blue-500 to-cyan-500',
  },
  {
    id: 'STRENGTHS',
    name: 'Strengths & Weaknesses',
    icon: '💪',
    description: '5 questions about your abilities',
    color: 'from-purple-500 to-pink-500',
  },
  {
    id: 'CONFLICT',
    name: 'Conflict Resolution',
    icon: '🤝',
    description: '5 situational conflict questions',
    color: 'from-amber-500 to-orange-500',
  },
  {
    id: 'LEADERSHIP',
    name: 'Leadership & Teamwork',
    icon: '👥',
    description: '5 questions about collaboration',
    color: 'from-green-500 to-emerald-500',
  },
  {
    id: 'PROBLEM_SOLVING',
    name: 'Problem Solving',
    icon: '🧩',
    description: '5 analytical thinking questions',
    color: 'from-indigo-500 to-violet-500',
  },
  {
    id: 'CAREER_GOALS',
    name: 'Career Goals',
    icon: '🎯',
    description: '5 questions about your future',
    color: 'from-rose-500 to-red-500',
  },
];

export default function QuickPracticePage() {
  const router = useRouter();
  const [userId, setUserId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hoveredType, setHoveredType] = useState<string | null>(null);

  // Auto-create guest user mutation
  const createGuestMutation = trpc.user.createGuestUser.useMutation({
    onSuccess: (user) => {
      localStorage.setItem('userId', user.id);
      localStorage.setItem('userEmail', user.email);
      localStorage.setItem('userName', user.name || 'Guest');
      localStorage.setItem('isGuest', 'true');
      setUserId(user.id);
      setIsLoading(false);
    },
    onError: (err) => {
      console.error('Failed to create guest user:', err);
      setIsLoading(false);
    },
  });

  useEffect(() => {
    const storedUserId = localStorage.getItem('userId');

    if (storedUserId) {
      setUserId(storedUserId);
      setIsLoading(false);
    } else {
      createGuestMutation.mutate();
    }
  }, []);

  // Create quick practice session
  const createSessionMutation = trpc.interview.createFreeSession.useMutation({
    onSuccess: (session) => {
      // Store that this is a quick practice session
      sessionStorage.setItem(`quick_practice_${session.id}`, 'true');
      router.push(`/mock-interview/${session.id}?mode=quick`);
    },
    onError: (err) => {
      alert(err.message);
    },
  });

  const handleStartQuickPractice = (type: string) => {
    if (!userId) return;

    // Map topic IDs to descriptive names for the AI
    const topicNames: Record<string, string> = {
      BEHAVIORAL: 'Tell Me About Yourself',
      STRENGTHS: 'Strengths and Weaknesses',
      CONFLICT: 'Conflict Resolution',
      LEADERSHIP: 'Leadership and Teamwork',
      PROBLEM_SOLVING: 'Problem Solving',
      CAREER_GOALS: 'Career Goals',
    };

    createSessionMutation.mutate({
      type: 'BEHAVIORAL', // All quick practice is behavioral
      minutes: 15, // Changed from 10 to 15 (minimum allowed)
      targetRole: topicNames[type] || type,
      targetCompany: undefined,
      userId,
      quickPracticeTopic: type, // Pass the topic to enable QUICK mode
    });
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <div className="text-center">
          <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" />
          <p className="text-gray-500">Loading...</p>
        </div>
      </div>
    );
  }

  const isPending = createSessionMutation.isPending;

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <GradientOrbs />

      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-gray-100 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex h-16 items-center justify-between sm:h-20">
            <Link href="/" className="flex items-center gap-2 sm:gap-3">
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
            <div className="flex items-center gap-2 sm:gap-4">
              {/* Quick Links */}
              <div className="hidden items-center gap-1 rounded-full bg-gray-100 p-1 sm:flex">
                <Link
                  href="/mock-interview"
                  className="rounded-full px-3 py-1.5 text-xs font-medium text-gray-600 transition-colors hover:text-gray-900"
                >
                  🎯 Full
                </Link>
                <Link
                  href="/quick-practice"
                  className="rounded-full bg-white px-3 py-1.5 text-xs font-medium text-gray-900 shadow-sm"
                >
                  ⚡ Quick
                </Link>
                <Link
                  href="/industry-templates"
                  className="rounded-full px-3 py-1.5 text-xs font-medium text-gray-600 transition-colors hover:text-gray-900"
                >
                  🏢 Industry
                </Link>
              </div>
              <Link
                href="/achievements"
                className="hidden items-center gap-1 rounded-full border border-purple-200 bg-purple-50 px-3 py-1.5 text-xs font-medium text-purple-700 transition-colors hover:bg-purple-100 sm:flex"
              >
                🎖️ Achievements
              </Link>
              <Link
                href="/leaderboard"
                className="flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-700 transition-colors hover:bg-amber-100"
              >
                🏆 <span className="hidden sm:inline">Leaderboard</span>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        {/* Hero */}
        <AnimatedSection className="mb-8 text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50 px-4 py-2">
            <span className="text-2xl">⚡</span>
            <span className="font-medium text-amber-700">Quick Practice</span>
          </div>
          <h1 className="mb-4 text-3xl font-bold text-gray-900 sm:text-4xl md:text-5xl">
            Fast Interview{' '}
            <span className="bg-gradient-to-r from-amber-500 to-orange-500 bg-clip-text text-transparent">
              Practice
            </span>
          </h1>
          <p className="mx-auto max-w-xl text-base text-gray-600 sm:text-lg">
            Choose your practice style: Flash cards for quick learning or
            interactive Q&A for deeper practice.
          </p>
        </AnimatedSection>

        {/* Flash Card Mode - Featured */}
        <AnimatedSection delay={100} className="mb-8">
          <Link
            href="/quick-practice/flash"
            className="group block transform rounded-3xl border-2 border-green-200 bg-gradient-to-br from-green-50 via-white to-emerald-50 p-6 transition-all hover:scale-[1.02] hover:border-green-300 hover:shadow-xl"
          >
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-green-500 to-emerald-500 text-3xl shadow-lg transition-transform group-hover:scale-110">
                ⚡
              </div>
              <div className="flex-1">
                <div className="mb-1 flex items-center gap-2">
                  <h2 className="text-xl font-bold text-gray-900">
                    Flash Card Mode
                  </h2>
                  <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700">
                    FASTEST
                  </span>
                </div>
                <p className="text-gray-600">
                  See questions, think, then learn ideal answers. Perfect for
                  quick study!
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
                  <span className="rounded-full bg-green-100 px-3 py-1 text-green-700">
                    ⏱️ ~2 minutes
                  </span>
                  <span className="rounded-full bg-emerald-100 px-3 py-1 text-emerald-700">
                    🧠 Learn patterns
                  </span>
                  <span className="rounded-full bg-teal-100 px-3 py-1 text-teal-700">
                    📈 +30-80 XP
                  </span>
                </div>
              </div>
              <div className="text-2xl text-green-400 transition-transform group-hover:translate-x-1">
                →
              </div>
            </div>
          </Link>
        </AnimatedSection>

        {/* Divider */}
        <AnimatedSection delay={150} className="mb-6">
          <div className="flex items-center gap-4">
            <div className="h-px flex-1 bg-gray-200" />
            <span className="text-sm font-medium text-gray-400">
              Or practice with AI feedback
            </span>
            <div className="h-px flex-1 bg-gray-200" />
          </div>
        </AnimatedSection>

        {/* Practice Types Grid */}
        <AnimatedSection delay={200}>
          <h2 className="mb-4 flex items-center gap-2 text-xl font-semibold text-gray-900">
            <span className="text-2xl">🎤</span>
            Interactive AI Practice
            <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700">
              ~10 min
            </span>
          </h2>
          <p className="mb-4 text-sm text-gray-600">
            Speak or type your answers and get AI feedback on each response.
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            {QUICK_PRACTICE_TYPES.map((type, index) => (
              <button
                key={type.id}
                onClick={() => handleStartQuickPractice(type.id)}
                onMouseEnter={() => setHoveredType(type.id)}
                onMouseLeave={() => setHoveredType(null)}
                disabled={isPending}
                className={`group relative transform rounded-2xl border-2 p-6 text-left transition-all hover:scale-[1.02] ${
                  hoveredType === type.id
                    ? 'border-transparent shadow-xl'
                    : 'border-gray-200 bg-white hover:border-gray-300'
                } ${isPending ? 'cursor-not-allowed opacity-50' : ''}`}
                style={{
                  animationDelay: `${index * 50}ms`,
                  background:
                    hoveredType === type.id
                      ? `linear-gradient(135deg, var(--tw-gradient-from), var(--tw-gradient-to))`
                      : undefined,
                }}
              >
                {/* Background gradient on hover */}
                <div
                  className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${type.color} opacity-0 transition-opacity group-hover:opacity-10`}
                />

                <div className="relative flex items-start gap-4">
                  <div
                    className={`h-14 w-14 rounded-xl bg-gradient-to-br ${type.color} flex items-center justify-center text-2xl shadow-lg transition-transform group-hover:scale-110`}
                  >
                    {type.icon}
                  </div>
                  <div className="flex-1">
                    <h3 className="mb-1 text-lg font-semibold text-gray-900 group-hover:text-gray-900">
                      {type.name}
                    </h3>
                    <p className="text-sm text-gray-500 group-hover:text-gray-600">
                      {type.description}
                    </p>
                    <div className="mt-3 flex items-center gap-2 text-sm">
                      <span className="rounded-full bg-gray-100 px-2 py-1 text-gray-600">
                        5 questions
                      </span>
                      <span className="rounded-full bg-amber-100 px-2 py-1 text-amber-700">
                        +50 XP
                      </span>
                    </div>
                  </div>
                  <div className="opacity-0 transition-opacity group-hover:opacity-100">
                    <span className="text-xl text-gray-400">→</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </AnimatedSection>

        {/* Info Cards */}
        <AnimatedSection delay={300} className="mt-8 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-green-100 bg-gradient-to-br from-green-50 to-emerald-50 p-5">
            <h3 className="mb-2 flex items-center gap-2 font-semibold text-green-900">
              <span>⚡</span> Flash Cards (Fastest)
            </h3>
            <ul className="space-y-1 text-sm text-green-700">
              <li>• See question → think → reveal answer</li>
              <li>• Learn ideal response patterns</li>
              <li>• Self-rate your confidence</li>
              <li>• Complete in ~2 minutes</li>
            </ul>
          </div>
          <div className="rounded-xl border border-amber-100 bg-gradient-to-br from-amber-50 to-orange-50 p-5">
            <h3 className="mb-2 flex items-center gap-2 font-semibold text-amber-900">
              <span>🎤</span> AI Practice (Deeper)
            </h3>
            <ul className="space-y-1 text-sm text-amber-700">
              <li>• Speak or type your actual answers</li>
              <li>• Get personalized AI feedback</li>
              <li>• Practice articulating responses</li>
              <li>• Complete in ~10 minutes</li>
            </ul>
          </div>
        </AnimatedSection>

        {/* CTA */}
        <AnimatedSection delay={400} className="mt-8 text-center">
          <p className="mb-4 text-gray-600">
            Want a longer, more comprehensive practice?
          </p>
          <Link
            href="/mock-interview"
            className="inline-flex items-center gap-2 rounded-xl border-2 border-gray-200 bg-white px-6 py-3 font-medium text-gray-700 transition-all hover:border-gray-300 hover:shadow-md"
          >
            🎯 Try Full Interview Mode
          </Link>
        </AnimatedSection>
      </main>
    </div>
  );
}
