'use client';

import { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';

interface TourStep {
  id: string;
  title: string;
  description: string;
  target?: string; // CSS selector for highlight
  position?: 'top' | 'bottom' | 'left' | 'right' | 'center';
  action?: () => void;
}

const TOUR_STEPS: TourStep[] = [
  {
    id: 'welcome',
    title: '👋 Welcome to InterviewAI!',
    description:
      "Let's take a quick tour to help you get started with your interview preparation journey.",
    position: 'center',
  },
  {
    id: 'daily-free',
    title: '🎁 Free Daily Interview',
    description:
      'Every day, you get a FREE 15-minute interview session. No credit card needed!',
    position: 'center',
  },
  {
    id: 'interview-types',
    title: '🎯 Choose Your Interview Type',
    description:
      'Select from Behavioral, Technical, Case Study, or General interviews. Our AI tailors questions to your needs.',
    position: 'center',
  },
  {
    id: 'ai-feedback',
    title: '📊 Get Instant AI Feedback',
    description:
      "After each response, receive detailed scores and improvement tips. It's like having a personal interview coach!",
    position: 'center',
  },
  {
    id: 'voucher-codes',
    title: '🎫 Interview Codes',
    description:
      'Need more practice? Purchase interview codes - share them with friends or use them yourself. They never expire!',
    position: 'center',
  },
  {
    id: 'ready',
    title: "🚀 You're All Set!",
    description:
      'Start your first interview now and take the first step towards landing your dream job!',
    position: 'center',
  },
];

interface OnboardingTourProps {
  isOpen: boolean;
  onComplete: () => void;
  onSkip: () => void;
}

export function OnboardingTour({
  isOpen,
  onComplete,
  onSkip,
}: OnboardingTourProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleNext = useCallback(() => {
    if (currentStep < TOUR_STEPS.length - 1) {
      setCurrentStep((prev) => prev + 1);
    } else {
      onComplete();
    }
  }, [currentStep, onComplete]);

  const handlePrev = useCallback(() => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
    }
  }, [currentStep]);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Escape') onSkip();
      if (e.key === 'ArrowRight' || e.key === 'Enter') handleNext();
      if (e.key === 'ArrowLeft') handlePrev();
    },
    [handleNext, handlePrev, onSkip]
  );

  useEffect(() => {
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, handleKeyDown]);

  if (!mounted || !isOpen) return null;

  const step = TOUR_STEPS[currentStep];
  const progress = ((currentStep + 1) / TOUR_STEPS.length) * 100;

  const content = (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        onClick={onSkip}
      />

      {/* Tour card */}
      <div className="animate-fadeInUp relative mx-4 w-full max-w-lg">
        <div className="overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-slate-900 to-slate-800 shadow-2xl">
          {/* Progress bar */}
          <div className="h-1 bg-white/10">
            <div
              className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>

          {/* Content */}
          <div className="p-8">
            {/* Step indicator */}
            <div className="mb-6 flex items-center justify-between">
              <span className="text-sm text-gray-400">
                Step {currentStep + 1} of {TOUR_STEPS.length}
              </span>
              <button
                onClick={onSkip}
                className="text-sm text-gray-400 transition-colors hover:text-white"
              >
                Skip tour
              </button>
            </div>

            {/* Animated icon based on step */}
            <div className="mb-6 flex justify-center">
              <div className="relative">
                <div className="absolute inset-0 animate-pulse rounded-full bg-gradient-to-r from-blue-500 to-purple-500 opacity-50 blur-xl" />
                <div className="relative flex h-24 w-24 items-center justify-center rounded-full border border-white/20 bg-gradient-to-br from-blue-500/20 to-purple-500/20">
                  <span className="animate-bounce text-5xl">
                    {step.id === 'welcome' && '👋'}
                    {step.id === 'daily-free' && '🎁'}
                    {step.id === 'interview-types' && '🎯'}
                    {step.id === 'ai-feedback' && '📊'}
                    {step.id === 'voucher-codes' && '🎫'}
                    {step.id === 'ready' && '🚀'}
                  </span>
                </div>
              </div>
            </div>

            {/* Title & description */}
            <h2 className="mb-3 text-center text-2xl font-bold text-white">
              {step.title}
            </h2>
            <p className="mb-8 text-center leading-relaxed text-gray-300">
              {step.description}
            </p>

            {/* Step dots */}
            <div className="mb-8 flex justify-center gap-2">
              {TOUR_STEPS.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentStep(i)}
                  className={`h-2 w-2 rounded-full transition-all duration-300 ${
                    i === currentStep
                      ? 'w-8 bg-gradient-to-r from-blue-500 to-purple-500'
                      : i < currentStep
                        ? 'bg-purple-500/50'
                        : 'bg-white/20'
                  }`}
                />
              ))}
            </div>

            {/* Navigation buttons */}
            <div className="flex gap-4">
              {currentStep > 0 && (
                <button
                  onClick={handlePrev}
                  className="flex-1 rounded-xl border border-white/10 bg-white/10 px-6 py-3 font-medium text-white transition-colors hover:bg-white/20"
                >
                  ← Back
                </button>
              )}
              <button
                onClick={handleNext}
                className={`flex-1 rounded-xl bg-gradient-to-r from-blue-500 to-purple-500 px-6 py-3 font-semibold text-white transition-all hover:from-blue-600 hover:to-purple-600 ${
                  currentStep === 0 ? 'w-full' : ''
                }`}
              >
                {currentStep === TOUR_STEPS.length - 1
                  ? "Let's Start! 🚀"
                  : 'Next →'}
              </button>
            </div>
          </div>
        </div>

        {/* Keyboard hint */}
        <p className="mt-4 text-center text-sm text-gray-500">
          Use ← → arrow keys to navigate, ESC to skip
        </p>
      </div>

      <style jsx>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fadeInUp {
          animation: fadeInUp 0.3s ease-out;
        }
      `}</style>
    </div>
  );

  return createPortal(content, document.body);
}

// Welcome modal for first-time users
interface WelcomeModalProps {
  isOpen: boolean;
  userName: string;
  onStartTour: () => void;
  onSkip: () => void;
}

export function WelcomeModal({
  isOpen,
  userName,
  onStartTour,
  onSkip,
}: WelcomeModalProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || !isOpen) return null;

  const content = (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" />

      {/* Modal */}
      <div className="animate-scaleIn relative w-full max-w-md">
        {/* Confetti effect */}
        <div className="absolute -top-20 left-1/2 -translate-x-1/2 animate-bounce text-6xl">
          🎉
        </div>

        <div className="overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-slate-900 to-slate-800 shadow-2xl">
          <div className="p-8 text-center">
            {/* Avatar */}
            <div className="mb-6">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-purple-500 text-3xl font-bold text-white ring-4 ring-blue-500/20">
                {userName?.charAt(0)?.toUpperCase() || '👋'}
              </div>
            </div>

            {/* Welcome text */}
            <h2 className="mb-2 text-2xl font-bold text-white">
              Welcome{userName ? `, ${userName}` : ''}! 🎊
            </h2>
            <p className="mb-6 text-gray-300">
              You've successfully created your account! Ready to ace your next
              interview?
            </p>

            {/* Benefits */}
            <div className="mb-6 rounded-2xl bg-white/5 p-4 text-left">
              <p className="mb-3 text-sm text-gray-400">What you get:</p>
              <ul className="space-y-2">
                <li className="flex items-center gap-2 text-gray-300">
                  <span className="text-green-400">✓</span>
                  🎁 15-minute free interview daily
                </li>
                <li className="flex items-center gap-2 text-gray-300">
                  <span className="text-green-400">✓</span>
                  📊 AI-powered feedback & scoring
                </li>
                <li className="flex items-center gap-2 text-gray-300">
                  <span className="text-green-400">✓</span>
                  📝 AI CV Builder access
                </li>
              </ul>
            </div>

            {/* Buttons */}
            <div className="space-y-3">
              <button
                onClick={onStartTour}
                className="w-full rounded-xl bg-gradient-to-r from-blue-500 to-purple-500 px-6 py-3 font-semibold text-white transition-all hover:from-blue-600 hover:to-purple-600"
              >
                📖 Take a Quick Tour
              </button>
              <button
                onClick={onSkip}
                className="w-full rounded-xl border border-white/10 bg-white/10 px-6 py-3 font-medium text-white transition-colors hover:bg-white/20"
              >
                🚀 Start Practicing Now
              </button>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes scaleIn {
          from {
            opacity: 0;
            transform: scale(0.9);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        .animate-scaleIn {
          animation: scaleIn 0.3s ease-out;
        }
      `}</style>
    </div>
  );

  return createPortal(content, document.body);
}

// Hook to manage onboarding state
export function useOnboarding() {
  const [showWelcome, setShowWelcome] = useState(false);
  const [showTour, setShowTour] = useState(false);
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(true); // Default to true to prevent flash

  useEffect(() => {
    // Check if user has completed onboarding
    const completed = localStorage.getItem('onboardingCompleted');
    const isNewUser = localStorage.getItem('isNewUser');

    if (isNewUser === 'true' && !completed) {
      setHasCompletedOnboarding(false);
      setShowWelcome(true);
      // Clear the flag
      localStorage.removeItem('isNewUser');
    } else {
      setHasCompletedOnboarding(true);
    }
  }, []);

  const startTour = () => {
    setShowWelcome(false);
    setShowTour(true);
  };

  const completeTour = () => {
    setShowTour(false);
    setHasCompletedOnboarding(true);
    localStorage.setItem('onboardingCompleted', 'true');
  };

  const skipOnboarding = () => {
    setShowWelcome(false);
    setShowTour(false);
    setHasCompletedOnboarding(true);
    localStorage.setItem('onboardingCompleted', 'true');
  };

  const resetOnboarding = () => {
    localStorage.removeItem('onboardingCompleted');
    setHasCompletedOnboarding(false);
    setShowWelcome(true);
  };

  return {
    showWelcome,
    showTour,
    hasCompletedOnboarding,
    startTour,
    completeTour,
    skipOnboarding,
    resetOnboarding,
  };
}
