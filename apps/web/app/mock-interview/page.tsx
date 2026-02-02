'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { trpc } from '../lib/trpc';
import {
  OnboardingTour,
  WelcomeModal,
  useOnboarding,
} from '../components/OnboardingTour';
import {
  AnimatedSection,
  GradientOrbs,
} from '../components/AnimatedComponents';

const INTERVIEW_TYPES = [
  {
    id: 'BEHAVIORAL',
    name: 'Behavioral',
    icon: '🤝',
    description: 'Soft skills, teamwork, leadership',
  },
  {
    id: 'TECHNICAL',
    name: 'Technical',
    icon: '💻',
    description: 'Coding, system design, problem solving',
  },
  {
    id: 'CASE_STUDY',
    name: 'Case Study',
    icon: '📊',
    description: 'Business analysis, strategic thinking',
  },
  {
    id: 'GENERAL',
    name: 'General',
    icon: '💼',
    description: 'Mixed questions, comprehensive practice',
  },
];

const DURATION_OPTIONS = [
  {
    minutes: 15,
    label: '15 min',
    description: 'Quick practice',
    available: true,
  },
  {
    minutes: 30,
    label: '30 min',
    description: 'Coming Soon',
    available: false,
  },
  {
    minutes: 45,
    label: '45 min',
    description: 'Coming Soon',
    available: false,
  },
  {
    minutes: 60,
    label: '60 min',
    description: 'Coming Soon',
    available: false,
  },
];

export default function MockInterviewPage() {
  const router = useRouter();
  const [userId, setUserId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [userName, setUserName] = useState('');

  // Onboarding
  const { showWelcome, showTour, startTour, completeTour, skipOnboarding } =
    useOnboarding();

  // Interview config
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [targetRole, setTargetRole] = useState('');
  const [targetCompany, setTargetCompany] = useState('');
  const [selectedDuration, setSelectedDuration] = useState(15); // Default to 15 minutes

  // Auto-create guest user mutation
  const createGuestMutation = trpc.user.createGuestUser.useMutation({
    onSuccess: (user) => {
      localStorage.setItem('userId', user.id);
      localStorage.setItem('userEmail', user.email);
      localStorage.setItem('userName', user.name || 'Guest');
      localStorage.setItem('isGuest', 'true');
      setUserId(user.id);
      setUserName(user.name || 'Guest');
      setIsLoading(false);
    },
    onError: (err) => {
      console.error('Failed to create guest user:', err);
      setIsLoading(false);
    },
  });

  useEffect(() => {
    const storedUserId = localStorage.getItem('userId');
    const storedName = localStorage.getItem('userName');

    if (storedUserId) {
      // User exists (either logged in or guest)
      setUserId(storedUserId);
      setUserName(storedName || 'Guest');
      setIsLoading(false);
    } else {
      // No user - create guest user automatically
      createGuestMutation.mutate();
    }
  }, []);

  const { data: user } = trpc.user.getProfile.useQuery(
    { userId: userId! },
    { enabled: !!userId }
  );

  // Create free session
  const createSessionMutation = trpc.interview.createFreeSession.useMutation({
    onSuccess: (session) => {
      router.push(`/mock-interview/${session.id}`);
    },
    onError: (err) => {
      alert(err.message);
    },
  });

  const handleStartInterview = () => {
    if (!userId || !selectedType) return;

    createSessionMutation.mutate({
      type: selectedType,
      minutes: selectedDuration,
      targetRole: targetRole || undefined,
      targetCompany: targetCompany || undefined,
      userId,
    });
  };

  if (isLoading || !userId) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" />
      </div>
    );
  }

  const isPending = createSessionMutation.isPending;

  return (
    <>
      {/* Onboarding Components */}
      <WelcomeModal
        isOpen={showWelcome}
        userName={userName}
        onStartTour={startTour}
        onSkip={skipOnboarding}
      />
      <OnboardingTour
        isOpen={showTour}
        onComplete={completeTour}
        onSkip={skipOnboarding}
      />

      <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-blue-50 via-white to-purple-50">
        {/* Animated Background */}
        <GradientOrbs />

        {/* Modern Header */}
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
                    className="rounded-full bg-white px-3 py-1.5 text-xs font-medium text-gray-900 shadow-sm"
                  >
                    🎯 Full
                  </Link>
                  <Link
                    href="/quick-practice"
                    className="rounded-full px-3 py-1.5 text-xs font-medium text-gray-600 transition-colors hover:text-gray-900"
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
                  href="/leaderboard"
                  className="hidden items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-700 transition-colors hover:bg-amber-100 sm:flex"
                >
                  🏆 Leaderboard
                </Link>
                {/* Free badge with animation */}
                <div className="flex animate-pulse items-center gap-1.5 rounded-full border border-green-200 bg-gradient-to-r from-green-50 to-emerald-50 px-2.5 py-1.5 sm:gap-2 sm:px-3">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-green-500" />
                  </span>
                  <span className="hidden text-sm font-medium text-green-800 sm:inline">
                    No Login Required
                  </span>
                  <span className="text-xs font-medium text-green-800 sm:hidden">
                    Free
                  </span>
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="relative z-10 mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
          <AnimatedSection className="mb-6 text-center sm:mb-8">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-green-200 bg-gradient-to-r from-green-50 to-emerald-50 px-4 py-2 shadow-sm">
              <span className="text-2xl">🎁</span>
              <span className="text-sm font-semibold text-green-700">
                100% FREE - No account needed!
              </span>
            </div>
            <h1 className="mb-3 text-3xl font-bold text-gray-900 sm:text-4xl md:text-5xl">
              Start Your{' '}
              <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                AI Mock Interview
              </span>
            </h1>
            <p className="mx-auto max-w-xl text-base text-gray-600 sm:text-lg">
              Configure your personalized interview session and start practicing
              instantly!
            </p>
          </AnimatedSection>

          {/* Interview Type Selection - Demo Style Cards */}
          <AnimatedSection
            delay={100}
            className="mb-4 rounded-2xl border border-gray-100 bg-white/80 p-4 shadow-lg backdrop-blur-xl sm:mb-6 sm:p-6"
          >
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 text-sm font-bold text-white">
                1
              </div>
              <h2 className="text-lg font-semibold text-gray-900 sm:text-xl">
                Choose Interview Type
              </h2>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
              {INTERVIEW_TYPES.map((type, index) => (
                <button
                  key={type.id}
                  onClick={() => setSelectedType(type.id)}
                  className={`group transform rounded-xl border-2 p-4 text-left transition-all hover:scale-[1.02] hover:shadow-lg sm:p-5 ${
                    selectedType === type.id
                      ? 'border-blue-500 bg-gradient-to-br from-blue-50 to-purple-50 shadow-md'
                      : 'border-gray-200 bg-white hover:border-blue-300'
                  }`}
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className="mb-2 flex items-center gap-3">
                    <span className="text-2xl transition-transform group-hover:scale-110 sm:text-3xl">
                      {type.icon}
                    </span>
                    <span className="text-base font-semibold text-gray-900 sm:text-lg">
                      {type.name}
                    </span>
                    {selectedType === type.id && (
                      <span className="ml-auto text-blue-500">✓</span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600">{type.description}</p>
                </button>
              ))}
            </div>
          </AnimatedSection>

          {/* Target Role/Company */}
          <AnimatedSection
            delay={200}
            className="mb-4 rounded-2xl border border-gray-100 bg-white/80 p-4 shadow-lg backdrop-blur-xl sm:mb-6 sm:p-6"
          >
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 text-sm font-bold text-white">
                2
              </div>
              <h2 className="text-lg font-semibold text-gray-900 sm:text-xl">
                Customize Your Interview{' '}
                <span className="text-sm font-normal text-gray-400">
                  (Optional)
                </span>
              </h2>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Target Role
                </label>
                <input
                  type="text"
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  placeholder="e.g. Senior Software Engineer"
                  className="w-full rounded-xl border border-gray-200 bg-white/50 px-3 py-2.5 text-sm backdrop-blur-sm focus:border-transparent focus:ring-2 focus:ring-blue-500 sm:px-4 sm:py-3 sm:text-base"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Target Company
                </label>
                <input
                  type="text"
                  value={targetCompany}
                  onChange={(e) => setTargetCompany(e.target.value)}
                  placeholder="e.g. Google, Microsoft"
                  className="w-full rounded-xl border border-gray-200 bg-white/50 px-3 py-2.5 text-sm backdrop-blur-sm focus:border-transparent focus:ring-2 focus:ring-blue-500 sm:px-4 sm:py-3 sm:text-base"
                />
              </div>
            </div>
          </AnimatedSection>

          {/* Duration Selection */}
          <AnimatedSection
            delay={300}
            className="mb-4 rounded-2xl border border-gray-100 bg-white/80 p-4 shadow-lg backdrop-blur-xl sm:mb-6 sm:p-6"
          >
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 text-sm font-bold text-white">
                3
              </div>
              <h2 className="text-lg font-semibold text-gray-900 sm:text-xl">
                Choose Duration
              </h2>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {DURATION_OPTIONS.map((option) => (
                <button
                  key={option.minutes}
                  onClick={() =>
                    option.available && setSelectedDuration(option.minutes)
                  }
                  disabled={!option.available}
                  className={`relative transform rounded-xl border-2 p-3 text-center transition-all hover:scale-[1.02] sm:p-4 ${
                    !option.available
                      ? 'cursor-not-allowed border-gray-200 bg-gray-50 opacity-60'
                      : selectedDuration === option.minutes
                        ? 'border-green-500 bg-gradient-to-br from-green-50 to-emerald-50 shadow-md'
                        : 'border-gray-200 bg-white hover:border-green-300 hover:shadow-sm'
                  }`}
                >
                  {!option.available && (
                    <div className="absolute -right-2 -top-2 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 px-2 py-0.5 text-[10px] font-semibold text-white shadow-sm">
                      SOON
                    </div>
                  )}
                  {option.available && selectedDuration === option.minutes && (
                    <div className="absolute -right-2 -top-2 rounded-full bg-green-500 px-2 py-0.5 text-[10px] font-semibold text-white">
                      ✓
                    </div>
                  )}
                  <div
                    className={`text-xl font-bold sm:text-2xl ${option.available ? 'text-gray-900' : 'text-gray-400'}`}
                  >
                    {option.label}
                  </div>
                  <p
                    className={`mt-1 text-xs ${option.available ? 'text-gray-500' : 'text-gray-400'}`}
                  >
                    {option.description}
                  </p>
                </button>
              ))}
            </div>
          </AnimatedSection>

          {/* Start Button */}
          <AnimatedSection delay={400} className="text-center">
            <button
              onClick={handleStartInterview}
              disabled={!selectedType || isPending}
              className="group transform rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 px-12 py-4 text-lg font-semibold text-white shadow-lg transition-all hover:-translate-y-1 hover:from-blue-700 hover:to-purple-700 hover:shadow-2xl hover:shadow-blue-500/25 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isPending ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24">
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                      fill="none"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  Starting your interview...
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  🚀 Start Free Interview ({selectedDuration} min)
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
              )}
            </button>

            {!selectedType && (
              <p className="mt-3 text-sm text-gray-500">
                👆 Please select an interview type to continue
              </p>
            )}

            {/* Trust badges */}
            <div className="mt-6 flex flex-wrap justify-center gap-4 text-xs text-gray-500">
              <div className="flex items-center gap-1">
                <span className="text-green-500">✓</span>
                <span>No account needed</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="text-green-500">✓</span>
                <span>100% Free</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="text-green-500">✓</span>
                <span>Instant feedback</span>
              </div>
            </div>
          </AnimatedSection>

          {/* Demo Preview - How it looks */}
          <AnimatedSection delay={500} className="mt-12">
            <div className="rounded-2xl border border-gray-100 bg-white/60 p-6 shadow-lg backdrop-blur-xl sm:p-8">
              <h3 className="mb-6 text-center text-lg font-semibold text-gray-900">
                ✨ What to Expect
              </h3>
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="p-4 text-center">
                  <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-blue-100 to-blue-200">
                    <span className="text-2xl">🤖</span>
                  </div>
                  <p className="mb-1 font-medium text-gray-900">
                    AI Asks Questions
                  </p>
                  <p className="text-sm text-gray-500">
                    Realistic interview questions tailored to your role
                  </p>
                </div>
                <div className="p-4 text-center">
                  <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-purple-100 to-purple-200">
                    <span className="text-2xl">🎤</span>
                  </div>
                  <p className="mb-1 font-medium text-gray-900">You Respond</p>
                  <p className="text-sm text-gray-500">
                    Type or speak your answers naturally
                  </p>
                </div>
                <div className="p-4 text-center">
                  <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-green-100 to-green-200">
                    <span className="text-2xl">📊</span>
                  </div>
                  <p className="mb-1 font-medium text-gray-900">
                    Get Instant Feedback
                  </p>
                  <p className="text-sm text-gray-500">
                    Detailed scoring and improvement tips
                  </p>
                </div>
              </div>
            </div>
          </AnimatedSection>

          {/* Bottom Links */}
          <div className="mt-12 flex flex-wrap justify-center gap-6 text-sm">
            <Link
              href="/"
              className="text-gray-600 transition-colors hover:text-gray-900"
            >
              🏠 Home
            </Link>
            <Link
              href="/resume"
              className="text-gray-600 transition-colors hover:text-gray-900"
            >
              📝 AI CV Builder
            </Link>
            <Link
              href="/about"
              className="text-gray-600 transition-colors hover:text-gray-900"
            >
              ℹ️ About Us
            </Link>
          </div>
        </main>
      </div>
    </>
  );
}
