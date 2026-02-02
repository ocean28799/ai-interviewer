'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { trpc } from '../lib/trpc';
import {
  AnimatedSection,
  GradientOrbs,
} from '../components/AnimatedComponents';

const INDUSTRY_TEMPLATES = [
  {
    id: 'FAANG',
    name: 'FAANG / Big Tech',
    icon: '🏢',
    description: 'Prepare for Facebook, Amazon, Apple, Netflix, Google',
    companies: ['Meta', 'Amazon', 'Apple', 'Netflix', 'Google', 'Microsoft'],
    color: 'from-blue-600 to-indigo-600',
    bgColor: 'bg-blue-50',
    borderColor: 'border-blue-200',
    focus: [
      'System Design',
      'Data Structures',
      'Algorithms',
      'Behavioral - Leadership',
    ],
    difficulty: 'ADVANCED',
  },
  {
    id: 'STARTUP',
    name: 'Startups & Scale-ups',
    icon: '🚀',
    description: 'Fast-paced, culture-fit focused interviews',
    companies: ['Series A-C startups', 'YC Companies', 'Unicorns'],
    color: 'from-purple-600 to-pink-600',
    bgColor: 'bg-purple-50',
    borderColor: 'border-purple-200',
    focus: ['Culture Fit', 'Problem Solving', 'Adaptability', 'Initiative'],
    difficulty: 'INTERMEDIATE',
  },
  {
    id: 'FINANCE',
    name: 'Finance & Banking',
    icon: '💰',
    description: 'Investment banks, hedge funds, fintech',
    companies: ['Goldman Sachs', 'JP Morgan', 'Citadel', 'Stripe'],
    color: 'from-emerald-600 to-green-600',
    bgColor: 'bg-emerald-50',
    borderColor: 'border-emerald-200',
    focus: [
      'Market Knowledge',
      'Quantitative Skills',
      'Stress Management',
      'Attention to Detail',
    ],
    difficulty: 'ADVANCED',
  },
  {
    id: 'CONSULTING',
    name: 'Consulting Firms',
    icon: '📊',
    description: 'McKinsey, BCG, Bain style case interviews',
    companies: ['McKinsey', 'BCG', 'Bain', 'Deloitte', 'Accenture'],
    color: 'from-amber-600 to-orange-600',
    bgColor: 'bg-amber-50',
    borderColor: 'border-amber-200',
    focus: [
      'Case Studies',
      'Frameworks',
      'Client Communication',
      'Structured Thinking',
    ],
    difficulty: 'ADVANCED',
  },
  {
    id: 'HEALTHCARE',
    name: 'Healthcare & Biotech',
    icon: '🏥',
    description: 'Healthcare tech, pharma, medical devices',
    companies: ['Epic', 'Cerner', 'Pfizer', 'Moderna', 'Abbott'],
    color: 'from-rose-600 to-red-600',
    bgColor: 'bg-rose-50',
    borderColor: 'border-rose-200',
    focus: [
      'Regulatory Knowledge',
      'Patient Focus',
      'Compliance',
      'Cross-functional Collaboration',
    ],
    difficulty: 'INTERMEDIATE',
  },
  {
    id: 'REMOTE',
    name: 'Remote-First Companies',
    icon: '🌍',
    description: 'Distributed teams, async communication',
    companies: ['GitLab', 'Automattic', 'Zapier', 'Notion', 'Linear'],
    color: 'from-cyan-600 to-teal-600',
    bgColor: 'bg-cyan-50',
    borderColor: 'border-cyan-200',
    focus: [
      'Written Communication',
      'Self-Management',
      'Async Collaboration',
      'Documentation',
    ],
    difficulty: 'INTERMEDIATE',
  },
];

export default function IndustryTemplatesPage() {
  const router = useRouter();
  const [userId, setUserId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [targetRole, setTargetRole] = useState('');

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

  // Create session with industry template
  const createSessionMutation = trpc.interview.createFreeSession.useMutation({
    onSuccess: (session) => {
      router.push(`/mock-interview/${session.id}`);
    },
    onError: (err) => {
      alert(err.message);
    },
  });

  const handleStartInterview = () => {
    if (!userId || !selectedTemplate) return;

    const template = INDUSTRY_TEMPLATES.find((t) => t.id === selectedTemplate);
    if (!template) return;

    // Map template to interview type
    const type =
      selectedTemplate === 'CONSULTING'
        ? 'CASE_STUDY'
        : selectedTemplate === 'FAANG'
          ? 'TECHNICAL'
          : 'BEHAVIORAL';

    createSessionMutation.mutate({
      type,
      minutes: 15,
      targetRole: targetRole || `${template.name} Role`,
      targetCompany: template.companies[0],
      userId,
    });
  };

  const selectedTemplateData = INDUSTRY_TEMPLATES.find(
    (t) => t.id === selectedTemplate
  );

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
                  className="rounded-full px-3 py-1.5 text-xs font-medium text-gray-600 transition-colors hover:text-gray-900"
                >
                  ⚡ Quick
                </Link>
                <Link
                  href="/industry-templates"
                  className="rounded-full bg-white px-3 py-1.5 text-xs font-medium text-gray-900 shadow-sm"
                >
                  🏢 Industry
                </Link>
              </div>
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

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        {/* Hero */}
        <AnimatedSection className="mb-8 text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-gradient-to-r from-indigo-50 to-purple-50 px-4 py-2">
            <span className="text-2xl">🎯</span>
            <span className="font-medium text-indigo-700">
              Industry Templates
            </span>
          </div>
          <h1 className="mb-4 text-3xl font-bold text-gray-900 sm:text-4xl md:text-5xl">
            Practice for Your{' '}
            <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              Dream Company
            </span>
          </h1>
          <p className="mx-auto max-w-xl text-base text-gray-600 sm:text-lg">
            Industry-specific interview prep tailored to different company
            cultures and interview styles
          </p>
        </AnimatedSection>

        {/* Templates Grid */}
        <AnimatedSection delay={100}>
          <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {INDUSTRY_TEMPLATES.map((template, index) => (
              <button
                key={template.id}
                onClick={() => setSelectedTemplate(template.id)}
                className={`group relative transform rounded-2xl border-2 p-5 text-left transition-all hover:scale-[1.02] ${
                  selectedTemplate === template.id
                    ? `${template.borderColor} ${template.bgColor} shadow-lg`
                    : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-md'
                }`}
                style={{ animationDelay: `${index * 50}ms` }}
              >
                {/* Selection indicator */}
                {selectedTemplate === template.id && (
                  <div
                    className={`absolute right-3 top-3 h-6 w-6 rounded-full bg-gradient-to-r ${template.color} flex items-center justify-center`}
                  >
                    <span className="text-sm text-white">✓</span>
                  </div>
                )}

                <div
                  className={`h-12 w-12 rounded-xl bg-gradient-to-br ${template.color} mb-3 flex items-center justify-center text-2xl shadow-md transition-transform group-hover:scale-110`}
                >
                  {template.icon}
                </div>

                <h3 className="mb-1 text-lg font-semibold text-gray-900">
                  {template.name}
                </h3>
                <p className="mb-3 text-sm text-gray-500">
                  {template.description}
                </p>

                {/* Focus areas */}
                <div className="flex flex-wrap gap-1">
                  {template.focus.slice(0, 2).map((focus, i) => (
                    <span
                      key={i}
                      className="rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-600"
                    >
                      {focus}
                    </span>
                  ))}
                  {template.focus.length > 2 && (
                    <span className="rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-400">
                      +{template.focus.length - 2}
                    </span>
                  )}
                </div>
              </button>
            ))}
          </div>
        </AnimatedSection>

        {/* Selected Template Details */}
        {selectedTemplateData && (
          <AnimatedSection delay={200}>
            <div
              className={`rounded-2xl p-6 ${selectedTemplateData.bgColor} border-2 ${selectedTemplateData.borderColor} mb-8`}
            >
              <div className="flex flex-col gap-6 sm:flex-row">
                <div className="flex-1">
                  <h2 className="mb-4 flex items-center gap-2 text-xl font-semibold text-gray-900">
                    <span className="text-2xl">
                      {selectedTemplateData.icon}
                    </span>
                    {selectedTemplateData.name} Interview Prep
                  </h2>

                  {/* Companies */}
                  <div className="mb-4">
                    <h4 className="mb-2 text-sm font-medium text-gray-700">
                      Target Companies:
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {selectedTemplateData.companies.map((company, i) => (
                        <span
                          key={i}
                          className="rounded-full border border-gray-200 bg-white px-3 py-1 text-sm text-gray-700"
                        >
                          {company}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Focus Areas */}
                  <div className="mb-4">
                    <h4 className="mb-2 text-sm font-medium text-gray-700">
                      Key Focus Areas:
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {selectedTemplateData.focus.map((focus, i) => (
                        <span
                          key={i}
                          className={`rounded-full bg-gradient-to-r px-3 py-1 text-sm font-medium ${selectedTemplateData.color} text-white`}
                        >
                          {focus}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Difficulty */}
                  <div className="mb-4 flex items-center gap-2">
                    <span className="text-sm text-gray-600">Difficulty:</span>
                    <span
                      className={`rounded px-2 py-1 text-xs font-medium ${
                        selectedTemplateData.difficulty === 'ADVANCED'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-yellow-100 text-yellow-700'
                      }`}
                    >
                      {selectedTemplateData.difficulty}
                    </span>
                  </div>
                </div>

                {/* Start Form */}
                <div className="w-full space-y-4 sm:w-64">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700">
                      Target Role (optional)
                    </label>
                    <input
                      type="text"
                      value={targetRole}
                      onChange={(e) => setTargetRole(e.target.value)}
                      placeholder="e.g., Software Engineer"
                      className="w-full rounded-xl border border-gray-200 px-4 py-2 text-sm outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                    />
                  </div>
                  <button
                    onClick={handleStartInterview}
                    disabled={createSessionMutation.isPending}
                    className={`w-full transform rounded-xl bg-gradient-to-r px-4 py-3 font-semibold text-white shadow-lg transition-all hover:scale-[1.02] ${selectedTemplateData.color} ${
                      createSessionMutation.isPending
                        ? 'cursor-not-allowed opacity-50'
                        : ''
                    }`}
                  >
                    {createSessionMutation.isPending ? (
                      <span className="flex items-center justify-center gap-2">
                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                        Starting...
                      </span>
                    ) : (
                      <span className="flex items-center justify-center gap-2">
                        🚀 Start Interview
                      </span>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </AnimatedSection>
        )}

        {/* Quick Tips */}
        <AnimatedSection delay={300}>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
              <span className="mb-2 block text-2xl">📝</span>
              <h4 className="mb-1 font-medium text-gray-900">Research First</h4>
              <p className="text-sm text-gray-500">
                Learn about the company culture and values before your interview
              </p>
            </div>
            <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
              <span className="mb-2 block text-2xl">🗣️</span>
              <h4 className="mb-1 font-medium text-gray-900">
                Use STAR Method
              </h4>
              <p className="text-sm text-gray-500">
                Structure your behavioral answers with Situation, Task, Action,
                Result
              </p>
            </div>
            <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
              <span className="mb-2 block text-2xl">🔄</span>
              <h4 className="mb-1 font-medium text-gray-900">Practice Daily</h4>
              <p className="text-sm text-gray-500">
                Consistent practice builds confidence and improves your
                responses
              </p>
            </div>
          </div>
        </AnimatedSection>

        {/* CTA */}
        <AnimatedSection delay={400} className="mt-8 text-center">
          <p className="mb-4 text-gray-600">Not sure which to choose?</p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              href="/mock-interview"
              className="inline-flex items-center gap-2 rounded-xl border-2 border-gray-200 bg-white px-6 py-3 font-medium text-gray-700 transition-all hover:border-gray-300"
            >
              🎯 Custom Interview
            </Link>
            <Link
              href="/quick-practice"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-6 py-3 font-medium text-white transition-all hover:shadow-lg"
            >
              ⚡ Quick Practice
            </Link>
          </div>
        </AnimatedSection>
      </main>
    </div>
  );
}
