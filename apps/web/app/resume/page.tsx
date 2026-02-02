'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { trpc } from '../lib/trpc';
import {
  MessageSquare,
  FileText,
  User,
  Briefcase,
  GraduationCap,
  Target,
  TrendingUp,
  CheckCircle,
  AlertCircle,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Loader2,
  BookOpen,
  Award,
  Clock,
  ChevronRight,
  Download,
  RefreshCw,
  Zap,
  DollarSign,
  FileCheck,
  XCircle,
  Lightbulb,
  Star,
  Building,
  Calendar,
  Hash,
} from 'lucide-react';

// Career options
const CAREER_OPTIONS = [
  'Software Engineer',
  'Frontend Developer',
  'Backend Developer',
  'Full Stack Developer',
  'Mobile Developer',
  'DevOps Engineer',
  'Data Scientist',
  'Data Analyst',
  'Machine Learning Engineer',
  'Product Manager',
  'Project Manager',
  'UX Designer',
  'UI Designer',
  'Business Analyst',
  'QA Engineer',
  'Security Engineer',
  'Cloud Architect',
  'Solutions Architect',
  'Technical Lead',
  'Engineering Manager',
  'Marketing Manager',
  'Sales Representative',
  'Customer Success Manager',
  'HR Manager',
  'Financial Analyst',
  'Consultant',
  'Other',
];

const EXPERIENCE_LEVELS = [
  { value: 0, label: 'Entry Level (0-1 years)' },
  { value: 1, label: 'Junior (1-2 years)' },
  { value: 3, label: 'Mid-Level (3-5 years)' },
  { value: 5, label: 'Senior (5-8 years)' },
  { value: 8, label: 'Lead/Principal (8+ years)' },
  { value: 10, label: 'Director/VP (10+ years)' },
];

interface GeneratedCV {
  summary: string;
  skills: {
    current: string[];
    recommended: string[];
    highlighted: string[];
  };
  experience: Array<{
    title: string;
    company?: string;
    description: string;
    achievements: string[];
    duration: string;
    keywords?: string[];
  }>;
  education: {
    formal?: string;
    certifications: string[];
    courses: string[];
    bootcamps?: string[];
  };
  improvementRoadmap: Array<{
    skill: string;
    priority: 'high' | 'medium' | 'low';
    currentLevel?: string;
    targetLevel?: string;
    timeEstimate: string;
    resources: string[];
    milestones?: string[];
  }>;
  interviewTips: string[];
  cvSections?: {
    summaryDos: string[];
    summaryDonts: string[];
    formatTips: string[];
    lengthAdvice: string;
    atsOptimization: string[];
  } | null;
  salaryInsights?: {
    entryRange: string;
    midRange: string;
    seniorRange: string;
    negotiationTips: string[];
  } | null;
}

export default function CVBuilderPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [career, setCareer] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [experienceYears, setExperienceYears] = useState<number>(0);
  const [skills, setSkills] = useState<string[]>([]);
  const [newSkill, setNewSkill] = useState('');
  const [education, setEducation] = useState('');
  const [bio, setBio] = useState('');
  const [targetCompany, setTargetCompany] = useState('');
  const [additionalInfo, setAdditionalInfo] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedCV, setGeneratedCV] = useState<GeneratedCV | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [isGuest, setIsGuest] = useState(false);
  const [error, setError] = useState('');

  // Auto-detect existing user on mount
  useEffect(() => {
    const storedUserId = localStorage.getItem('userId');
    const storedName = localStorage.getItem('userName');
    const storedIsGuest = localStorage.getItem('isGuest');

    if (storedUserId) {
      setUserId(storedUserId);
      setName(storedName || '');
      setIsGuest(storedIsGuest === 'true');
      setStep(2); // Skip to profile step
    }
  }, []);

  // Get or create user mutation
  const getOrCreateUserMutation = trpc.user.getOrCreateUser.useMutation();

  // Create guest user mutation
  const createGuestMutation = trpc.user.createGuestUser.useMutation({
    onSuccess: (user) => {
      localStorage.setItem('userId', user.id);
      localStorage.setItem('userEmail', user.email);
      localStorage.setItem('userName', user.name || 'Guest');
      localStorage.setItem('isGuest', 'true');
      setUserId(user.id);
      setIsGuest(true);
      setStep(2);
    },
    onError: (err) => {
      setError(err.message);
    },
  });

  // Update profile mutation
  const updateProfileMutation = trpc.user.updateProfile.useMutation();

  // Generate CV mutation
  const generateCVMutation = trpc.user.generateCV.useMutation({
    onSuccess: (data) => {
      setGeneratedCV(data as GeneratedCV);
      setIsGenerating(false);
      setStep(4); // Move to results
    },
    onError: (err) => {
      setError(err.message);
      setIsGenerating(false);
    },
  });

  // Handle user creation/login
  const handleUserSetup = async () => {
    if (!email) {
      setError('Please enter your email');
      return;
    }

    try {
      const user = await getOrCreateUserMutation.mutateAsync({
        email,
        name: name || undefined,
        career: career || undefined,
        targetRole: targetRole || undefined,
        experienceYears: experienceYears || undefined,
      });
      setUserId(user.id);
      setStep(2);
    } catch (err: any) {
      setError(err.message);
    }
  };

  // Handle CV generation
  const handleGenerateCV = async () => {
    if (!userId || !targetRole) {
      setError('Please provide a target role');
      return;
    }

    setIsGenerating(true);
    setError('');

    try {
      // First update the profile with all collected data
      await updateProfileMutation.mutateAsync({
        userId,
        career: career || undefined,
        experienceYears: experienceYears || undefined,
        skills: skills.length > 0 ? skills : undefined,
        education: education || undefined,
        bio: bio || undefined,
      });

      // Then generate the CV
      generateCVMutation.mutate({
        userId,
        targetRole,
        targetCompany: targetCompany || undefined,
        additionalInfo: additionalInfo || undefined,
      });
    } catch (err: any) {
      setError(err.message);
      setIsGenerating(false);
    }
  };

  const addSkill = () => {
    if (newSkill.trim() && !skills.includes(newSkill.trim())) {
      setSkills([...skills, newSkill.trim()]);
      setNewSkill('');
    }
  };

  const removeSkill = (skillToRemove: string) => {
    setSkills(skills.filter((s) => s !== skillToRemove));
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-700 border-red-200';
      case 'medium':
        return 'bg-amber-100 text-amber-700 border-amber-200';
      case 'low':
        return 'bg-green-100 text-green-700 border-green-200';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-slate-200/60 bg-white/70 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg">
                <MessageSquare className="h-5 w-5 text-white" />
              </div>
              <span className="font-semibold text-slate-900">
                AI Interview Coach
              </span>
            </Link>
            <nav className="flex items-center gap-4">
              <Link
                href="/"
                className="text-sm font-medium text-slate-600 hover:text-indigo-600"
              >
                Home
              </Link>
              <Link
                href="/mock-interview"
                className="rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-medium text-white"
              >
                Start Interview
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-4xl px-4 py-12">
        {/* Title */}
        <div className="mb-12 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 shadow-lg">
            <FileText className="h-8 w-8 text-white" />
          </div>
          <h1 className="mt-6 text-3xl font-bold text-slate-900 sm:text-4xl">
            AI-Powered CV Builder
          </h1>
          <p className="mt-2 text-lg text-slate-600">
            Get a personalized CV optimization plan and improvement roadmap
          </p>
        </div>

        {/* Progress Steps */}
        <div className="mb-12">
          <div className="flex items-center justify-center gap-2">
            {[1, 2, 3, 4].map((s) => (
              <div key={s} className="flex items-center">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-full font-bold transition-all ${
                    step >= s
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-200 text-slate-400'
                  }`}
                >
                  {step > s ? <CheckCircle className="h-5 w-5" /> : s}
                </div>
                {s < 4 && (
                  <div
                    className={`h-1 w-12 ${
                      step > s ? 'bg-indigo-600' : 'bg-slate-200'
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
          <div className="mt-4 flex justify-center gap-8 text-sm">
            <span className={step >= 1 ? 'text-indigo-600' : 'text-slate-400'}>
              Account
            </span>
            <span className={step >= 2 ? 'text-indigo-600' : 'text-slate-400'}>
              Profile
            </span>
            <span className={step >= 3 ? 'text-indigo-600' : 'text-slate-400'}>
              Target Role
            </span>
            <span className={step >= 4 ? 'text-indigo-600' : 'text-slate-400'}>
              Results
            </span>
          </div>
        </div>

        {/* Error Message */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mb-6 flex items-center gap-2 rounded-lg bg-red-50 p-4 text-red-700"
            >
              <AlertCircle className="h-5 w-5" />
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Step 1: Account Setup */}
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="rounded-2xl bg-white p-8 shadow-xl ring-1 ring-slate-200/60"
            >
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-100">
                  <User className="h-6 w-6 text-indigo-600" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    Let's Get Started
                  </h2>
                  <p className="text-slate-600">Enter your email to continue</p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Email *
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Name (optional)
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
              </div>

              <button
                onClick={handleUserSetup}
                disabled={!email || getOrCreateUserMutation.isPending}
                className="mt-8 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 py-4 font-semibold text-white transition-all hover:shadow-lg disabled:opacity-50"
              >
                {getOrCreateUserMutation.isPending ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <>
                    Continue with Email
                    <ArrowRight className="h-5 w-5" />
                  </>
                )}
              </button>

              <div className="mt-4 flex items-center gap-4">
                <div className="flex-1 border-t border-slate-200" />
                <span className="text-sm text-slate-400">or</span>
                <div className="flex-1 border-t border-slate-200" />
              </div>

              <button
                onClick={() => createGuestMutation.mutate()}
                disabled={createGuestMutation.isPending}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border-2 border-slate-200 py-4 font-semibold text-slate-700 transition-all hover:bg-slate-50 disabled:opacity-50"
              >
                {createGuestMutation.isPending ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <>
                    <Sparkles className="h-5 w-5 text-violet-500" />
                    Continue as Guest
                  </>
                )}
              </button>
              <p className="mt-2 text-center text-xs text-slate-400">
                No email required - jump straight to building your CV!
              </p>
            </motion.div>
          )}

          {/* Step 2: Profile Setup */}
          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="rounded-2xl bg-white p-8 shadow-xl ring-1 ring-slate-200/60"
            >
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-100">
                  <Briefcase className="h-6 w-6 text-purple-600" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    Your Background
                  </h2>
                  <p className="text-slate-600">
                    Tell us about your current experience
                  </p>
                </div>
              </div>

              <div className="space-y-6">
                {/* Current Career */}
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Current Role / Career
                  </label>
                  <select
                    value={career}
                    onChange={(e) => setCareer(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                  >
                    <option value="">Select your current role</option>
                    {CAREER_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Experience */}
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Years of Experience
                  </label>
                  <select
                    value={experienceYears}
                    onChange={(e) => setExperienceYears(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                  >
                    {EXPERIENCE_LEVELS.map((level) => (
                      <option key={level.value} value={level.value}>
                        {level.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Skills */}
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Your Skills
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newSkill}
                      onChange={(e) => setNewSkill(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addSkill();
                        }
                      }}
                      placeholder="Add a skill (e.g., React, Python, Communication)"
                      className="flex-1 rounded-lg border border-slate-300 px-4 py-3 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                    />
                    <button
                      onClick={addSkill}
                      className="rounded-lg bg-slate-100 px-4 py-3 font-medium text-slate-700 hover:bg-slate-200"
                    >
                      Add
                    </button>
                  </div>
                  {skills.length === 0 && (
                    <p className="mt-2 text-xs text-slate-400">
                      💡 Tip: Include both technical skills (e.g., JavaScript,
                      AWS) and soft skills (e.g., Leadership, Problem-solving)
                    </p>
                  )}
                  {skills.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {skills.map((skill) => (
                        <span
                          key={skill}
                          className="flex items-center gap-1 rounded-full bg-indigo-100 px-3 py-1 text-sm text-indigo-700"
                        >
                          {skill}
                          <button
                            onClick={() => removeSkill(skill)}
                            className="ml-1 text-indigo-500 hover:text-indigo-700"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Education */}
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Education (optional)
                  </label>
                  <input
                    type="text"
                    value={education}
                    onChange={(e) => setEducation(e.target.value)}
                    placeholder="e.g., BS Computer Science, MIT"
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>

                {/* Bio / Professional Summary */}
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    About You (optional)
                  </label>
                  <textarea
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Tell us about your career journey, achievements, or what you're passionate about..."
                    rows={3}
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                  />
                  <p className="mt-1 text-xs text-slate-400">
                    This helps us create a more personalized CV plan
                  </p>
                </div>
              </div>

              <div className="mt-8 flex gap-4">
                <button
                  onClick={() => setStep(1)}
                  className="flex items-center gap-2 rounded-xl border border-slate-300 px-6 py-3 font-medium text-slate-700 hover:bg-slate-50"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back
                </button>
                <button
                  onClick={() => setStep(3)}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 py-3 font-semibold text-white hover:shadow-lg"
                >
                  Continue
                  <ArrowRight className="h-5 w-5" />
                </button>
              </div>
            </motion.div>
          )}

          {/* Step 3: Target Role */}
          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="rounded-2xl bg-white p-8 shadow-xl ring-1 ring-slate-200/60"
            >
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100">
                  <Target className="h-6 w-6 text-emerald-600" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    Your Target Role
                  </h2>
                  <p className="text-slate-600">
                    What position are you aiming for?
                  </p>
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Target Role *
                  </label>
                  <select
                    value={targetRole}
                    onChange={(e) => setTargetRole(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                  >
                    <option value="">Select target role</option>
                    {CAREER_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                  <p className="mt-1 text-xs text-slate-400">
                    Choose the role you're preparing for - we'll tailor
                    everything to this position
                  </p>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Target Company (optional)
                  </label>
                  <input
                    type="text"
                    value={targetCompany}
                    onChange={(e) => setTargetCompany(e.target.value)}
                    placeholder="e.g., Google, Microsoft, Amazon, or 'Startup'"
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                  />
                  <p className="mt-1 text-xs text-slate-400">
                    We'll customize recommendations based on the company culture
                    and requirements
                  </p>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Additional Information (optional)
                  </label>
                  <textarea
                    value={additionalInfo}
                    onChange={(e) => setAdditionalInfo(e.target.value)}
                    placeholder="Any specific requirements, career goals, or context you'd like to share..."
                    rows={4}
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
              </div>

              <div className="mt-8 flex gap-4">
                <button
                  onClick={() => setStep(2)}
                  className="flex items-center gap-2 rounded-xl border border-slate-300 px-6 py-3 font-medium text-slate-700 hover:bg-slate-50"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back
                </button>
                <button
                  onClick={handleGenerateCV}
                  disabled={!targetRole || isGenerating}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 py-3 font-semibold text-white hover:shadow-lg disabled:opacity-50"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Generating CV Plan...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-5 w-5" />
                      Generate CV Plan
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          )}

          {/* Loading State - While Generating */}
          {isGenerating && step === 3 && (
            <motion.div
              key="loading"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="rounded-2xl bg-gradient-to-br from-violet-50 to-purple-50 p-12 text-center shadow-xl ring-1 ring-purple-200/60"
            >
              <div className="mx-auto flex h-20 w-20 items-center justify-center">
                <Loader2 className="h-20 w-20 animate-spin text-violet-600" />
              </div>
              <h3 className="mt-6 text-2xl font-bold text-slate-900">
                Generating Your CV Plan...
              </h3>
              <p className="mt-2 text-slate-600">
                Our AI is analyzing your profile and creating a personalized
                roadmap
              </p>
              <div className="mt-8 space-y-3">
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 }}
                  className="flex items-center justify-center gap-3 text-sm text-slate-500"
                >
                  <CheckCircle className="h-5 w-5 text-emerald-500" />
                  <span>Analyzing your skills and experience</span>
                </motion.div>
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 1 }}
                  className="flex items-center justify-center gap-3 text-sm text-slate-500"
                >
                  <CheckCircle className="h-5 w-5 text-emerald-500" />
                  <span>Researching {targetRole} requirements</span>
                </motion.div>
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 1.5 }}
                  className="flex items-center justify-center gap-3 text-sm text-slate-500"
                >
                  <CheckCircle className="h-5 w-5 text-emerald-500" />
                  <span>Creating your personalized roadmap</span>
                </motion.div>
              </div>
            </motion.div>
          )}

          {/* Step 4: Results */}
          {step === 4 && generatedCV && (
            <motion.div
              key="step4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              {/* Guest Upgrade Banner */}
              {isGuest && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50 p-6"
                >
                  <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-3">
                      <div className="text-3xl">✨</div>
                      <div>
                        <h3 className="font-semibold text-amber-900">
                          Save Your CV Plan Forever!
                        </h3>
                        <p className="text-sm text-amber-700">
                          Create an account to save this plan and track your
                          progress
                        </p>
                      </div>
                    </div>
                    <Link
                      href="/auth/register"
                      className="whitespace-nowrap rounded-full bg-gradient-to-r from-amber-500 to-orange-500 px-5 py-2.5 font-medium text-white shadow-lg shadow-amber-500/25 transition-all hover:from-amber-600 hover:to-orange-600"
                    >
                      Create Free Account
                    </Link>
                  </div>
                </motion.div>
              )}

              {/* Summary */}
              <div className="rounded-2xl bg-gradient-to-br from-violet-600 to-purple-700 p-8 text-white shadow-xl">
                <div className="flex items-center gap-3">
                  <Sparkles className="h-8 w-8" />
                  <h2 className="text-2xl font-bold">Your CV Summary</h2>
                </div>
                <p className="mt-4 text-lg leading-relaxed text-violet-100">
                  {generatedCV.summary}
                </p>
              </div>

              {/* Skills Analysis */}
              <div className="rounded-2xl bg-white p-8 shadow-xl ring-1 ring-slate-200/60">
                <h3 className="flex items-center gap-2 text-xl font-bold text-slate-900">
                  <Target className="h-6 w-6 text-indigo-600" />
                  Skills Analysis
                </h3>

                <div className="mt-6 grid gap-6 sm:grid-cols-3">
                  {/* Highlighted Skills */}
                  <div>
                    <h4 className="mb-3 font-semibold text-emerald-700">
                      🌟 Highlight These
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {generatedCV.skills.highlighted.map((skill, i) => (
                        <span
                          key={i}
                          className="rounded-full bg-emerald-100 px-3 py-1 text-sm text-emerald-700"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Current Skills */}
                  <div>
                    <h4 className="mb-3 font-semibold text-blue-700">
                      ✓ Your Current Skills
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {generatedCV.skills.current.map((skill, i) => (
                        <span
                          key={i}
                          className="rounded-full bg-blue-100 px-3 py-1 text-sm text-blue-700"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Recommended Skills */}
                  <div>
                    <h4 className="mb-3 font-semibold text-amber-700">
                      📚 Learn These
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {generatedCV.skills.recommended.map((skill, i) => (
                        <span
                          key={i}
                          className="rounded-full bg-amber-100 px-3 py-1 text-sm text-amber-700"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Improvement Roadmap */}
              <div className="rounded-2xl bg-white p-8 shadow-xl ring-1 ring-slate-200/60">
                <h3 className="flex items-center gap-2 text-xl font-bold text-slate-900">
                  <TrendingUp className="h-6 w-6 text-indigo-600" />
                  6-Month Improvement Roadmap
                </h3>
                <p className="mt-2 text-sm text-slate-500">
                  Your personalized learning path with milestones and resources
                </p>
                <div className="mt-6 space-y-4">
                  {generatedCV.improvementRoadmap.map((item, i) => (
                    <div
                      key={i}
                      className="rounded-xl border border-slate-200 p-5 transition-colors hover:border-indigo-200 hover:bg-indigo-50/30"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h4 className="text-lg font-semibold text-slate-900">
                            {item.skill}
                          </h4>
                          <div className="mt-2 flex flex-wrap items-center gap-3 text-sm">
                            <span className="flex items-center gap-1 text-slate-500">
                              <Clock className="h-4 w-4" />
                              {item.timeEstimate}
                            </span>
                            {item.currentLevel && item.targetLevel && (
                              <span className="flex items-center gap-1 text-indigo-600">
                                <TrendingUp className="h-4 w-4" />
                                {item.currentLevel} → {item.targetLevel}
                              </span>
                            )}
                          </div>
                        </div>
                        <span
                          className={`rounded-full border px-3 py-1 text-xs font-medium ${getPriorityColor(item.priority)}`}
                        >
                          {item.priority} priority
                        </span>
                      </div>

                      {item.milestones && item.milestones.length > 0 && (
                        <div className="mt-4 rounded-lg bg-slate-50 p-3">
                          <p className="mb-2 text-sm font-medium text-slate-700">
                            🎯 Milestones:
                          </p>
                          <ul className="space-y-1">
                            {item.milestones.map((milestone, j) => (
                              <li
                                key={j}
                                className="flex items-center gap-2 text-sm text-slate-600"
                              >
                                <CheckCircle className="h-4 w-4 flex-shrink-0 text-emerald-500" />
                                {milestone}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {item.resources.length > 0 && (
                        <div className="mt-3">
                          <p className="mb-1 text-sm font-medium text-slate-600">
                            📚 Resources:
                          </p>
                          <ul className="grid gap-1 sm:grid-cols-2">
                            {item.resources.map((resource, j) => (
                              <li
                                key={j}
                                className="flex items-start gap-2 text-sm text-slate-500"
                              >
                                <ChevronRight className="mt-0.5 h-4 w-4 flex-shrink-0 text-indigo-400" />
                                {resource}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Experience Suggestions */}
              {generatedCV.experience.length > 0 && (
                <div className="rounded-2xl bg-white p-8 shadow-xl ring-1 ring-slate-200/60">
                  <h3 className="flex items-center gap-2 text-xl font-bold text-slate-900">
                    <Briefcase className="h-6 w-6 text-indigo-600" />
                    Experience Section Template
                  </h3>
                  <p className="mt-2 text-sm text-slate-500">
                    Here's how to present your experience for maximum impact
                  </p>
                  <div className="mt-6 space-y-6">
                    {generatedCV.experience.map((exp, i) => (
                      <div
                        key={i}
                        className="border-l-4 border-indigo-500 py-2 pl-5"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="text-lg font-bold text-slate-900">
                            {exp.title}
                          </h4>
                          {exp.company && (
                            <span className="flex items-center gap-1 text-sm text-slate-500">
                              <Building className="h-4 w-4" />
                              {exp.company}
                            </span>
                          )}
                          {exp.duration && (
                            <span className="flex items-center gap-1 text-sm text-slate-400">
                              <Calendar className="h-4 w-4" />
                              {exp.duration}
                            </span>
                          )}
                        </div>
                        {exp.description && (
                          <p className="mt-2 text-slate-600">
                            {exp.description}
                          </p>
                        )}
                        {exp.achievements.length > 0 && (
                          <div className="mt-3">
                            <p className="mb-2 text-sm font-medium text-slate-700">
                              Key Achievements:
                            </p>
                            <ul className="space-y-2">
                              {exp.achievements.map((achievement, j) => (
                                <li
                                  key={j}
                                  className="flex items-start gap-2 text-slate-600"
                                >
                                  <Star className="mt-0.5 h-4 w-4 flex-shrink-0 text-amber-500" />
                                  {achievement}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {exp.keywords && exp.keywords.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-2">
                            {exp.keywords.map((keyword, j) => (
                              <span
                                key={j}
                                className="rounded-full bg-indigo-100 px-2 py-1 text-xs text-indigo-700"
                              >
                                {keyword}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Education & Certifications */}
              <div className="rounded-2xl bg-white p-8 shadow-xl ring-1 ring-slate-200/60">
                <h3 className="flex items-center gap-2 text-xl font-bold text-slate-900">
                  <GraduationCap className="h-6 w-6 text-indigo-600" />
                  Education & Certifications
                </h3>
                <p className="mt-2 text-sm text-slate-500">
                  Boost your credentials with these certifications and courses
                </p>
                <div className="mt-6 grid gap-6 md:grid-cols-2">
                  {generatedCV.education.certifications.length > 0 && (
                    <div className="rounded-xl bg-amber-50 p-4">
                      <h4 className="mb-3 flex items-center gap-2 font-semibold text-slate-700">
                        <Award className="h-5 w-5 text-amber-500" />
                        Recommended Certifications
                      </h4>
                      <ul className="space-y-2">
                        {generatedCV.education.certifications.map((cert, i) => (
                          <li
                            key={i}
                            className="flex items-start gap-2 text-sm text-slate-600"
                          >
                            <CheckCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-amber-500" />
                            {cert}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {generatedCV.education.courses.length > 0 && (
                    <div className="rounded-xl bg-blue-50 p-4">
                      <h4 className="mb-3 flex items-center gap-2 font-semibold text-slate-700">
                        <BookOpen className="h-5 w-5 text-blue-500" />
                        Recommended Courses
                      </h4>
                      <ul className="space-y-2">
                        {generatedCV.education.courses.map((course, i) => (
                          <li
                            key={i}
                            className="flex items-start gap-2 text-sm text-slate-600"
                          >
                            <CheckCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-blue-500" />
                            {course}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {generatedCV.education.bootcamps &&
                    generatedCV.education.bootcamps.length > 0 && (
                      <div className="rounded-xl bg-purple-50 p-4 md:col-span-2">
                        <h4 className="mb-3 flex items-center gap-2 font-semibold text-slate-700">
                          <Zap className="h-5 w-5 text-purple-500" />
                          Bootcamp Options
                        </h4>
                        <ul className="grid gap-2 sm:grid-cols-2">
                          {generatedCV.education.bootcamps.map(
                            (bootcamp, i) => (
                              <li
                                key={i}
                                className="flex items-start gap-2 text-sm text-slate-600"
                              >
                                <CheckCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-purple-500" />
                                {bootcamp}
                              </li>
                            )
                          )}
                        </ul>
                      </div>
                    )}
                </div>
              </div>

              {/* CV Writing Tips */}
              {generatedCV.cvSections && (
                <div className="rounded-2xl bg-white p-8 shadow-xl ring-1 ring-slate-200/60">
                  <h3 className="flex items-center gap-2 text-xl font-bold text-slate-900">
                    <FileCheck className="h-6 w-6 text-indigo-600" />
                    CV Writing Best Practices
                  </h3>
                  <p className="mt-2 text-sm text-slate-500">
                    Expert tips for crafting an ATS-optimized CV
                  </p>

                  <div className="mt-6 grid gap-6 md:grid-cols-2">
                    {/* Do's */}
                    {generatedCV.cvSections.summaryDos.length > 0 && (
                      <div className="rounded-xl bg-emerald-50 p-4">
                        <h4 className="mb-3 flex items-center gap-2 font-semibold text-emerald-700">
                          <CheckCircle className="h-5 w-5" />
                          Do This in Your Summary
                        </h4>
                        <ul className="space-y-2">
                          {generatedCV.cvSections.summaryDos.map((tip, i) => (
                            <li
                              key={i}
                              className="flex items-start gap-2 text-sm text-slate-600"
                            >
                              <span className="text-emerald-500">✓</span>
                              {tip}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Don'ts */}
                    {generatedCV.cvSections.summaryDonts.length > 0 && (
                      <div className="rounded-xl bg-red-50 p-4">
                        <h4 className="mb-3 flex items-center gap-2 font-semibold text-red-700">
                          <XCircle className="h-5 w-5" />
                          Avoid These Mistakes
                        </h4>
                        <ul className="space-y-2">
                          {generatedCV.cvSections.summaryDonts.map((tip, i) => (
                            <li
                              key={i}
                              className="flex items-start gap-2 text-sm text-slate-600"
                            >
                              <span className="text-red-500">✗</span>
                              {tip}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Format Tips */}
                    {generatedCV.cvSections.formatTips.length > 0 && (
                      <div className="rounded-xl bg-indigo-50 p-4">
                        <h4 className="mb-3 flex items-center gap-2 font-semibold text-indigo-700">
                          <FileText className="h-5 w-5" />
                          Formatting Tips
                        </h4>
                        <ul className="space-y-2">
                          {generatedCV.cvSections.formatTips.map((tip, i) => (
                            <li
                              key={i}
                              className="flex items-start gap-2 text-sm text-slate-600"
                            >
                              <Lightbulb className="mt-0.5 h-4 w-4 flex-shrink-0 text-indigo-500" />
                              {tip}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* ATS Tips */}
                    {generatedCV.cvSections.atsOptimization.length > 0 && (
                      <div className="rounded-xl bg-slate-100 p-4">
                        <h4 className="mb-3 flex items-center gap-2 font-semibold text-slate-700">
                          <Hash className="h-5 w-5" />
                          ATS Optimization
                        </h4>
                        <ul className="space-y-2">
                          {generatedCV.cvSections.atsOptimization.map(
                            (tip, i) => (
                              <li
                                key={i}
                                className="flex items-start gap-2 text-sm text-slate-600"
                              >
                                <Target className="mt-0.5 h-4 w-4 flex-shrink-0 text-slate-500" />
                                {tip}
                              </li>
                            )
                          )}
                        </ul>
                      </div>
                    )}
                  </div>

                  {generatedCV.cvSections.lengthAdvice && (
                    <div className="mt-4 rounded-lg bg-amber-100 p-3 text-center">
                      <p className="text-sm text-amber-800">
                        <strong>📏 Ideal CV Length:</strong>{' '}
                        {generatedCV.cvSections.lengthAdvice}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Salary Insights */}
              {generatedCV.salaryInsights && (
                <div className="rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-600 p-8 text-white shadow-xl">
                  <h3 className="flex items-center gap-2 text-xl font-bold">
                    <DollarSign className="h-6 w-6" />
                    Salary Insights for {targetRole}
                  </h3>
                  <p className="mt-2 text-sm text-emerald-100">
                    Market salary ranges to help you negotiate
                  </p>

                  <div className="mt-6 grid gap-4 sm:grid-cols-3">
                    <div className="rounded-xl bg-white/10 p-4 text-center">
                      <p className="text-xs uppercase tracking-wide text-emerald-200">
                        Entry Level
                      </p>
                      <p className="mt-1 text-xl font-bold">
                        {generatedCV.salaryInsights.entryRange}
                      </p>
                    </div>
                    <div className="rounded-xl border-2 border-white/30 bg-white/20 p-4 text-center">
                      <p className="text-xs uppercase tracking-wide text-emerald-200">
                        Mid Level
                      </p>
                      <p className="mt-1 text-2xl font-bold">
                        {generatedCV.salaryInsights.midRange}
                      </p>
                    </div>
                    <div className="rounded-xl bg-white/10 p-4 text-center">
                      <p className="text-xs uppercase tracking-wide text-emerald-200">
                        Senior Level
                      </p>
                      <p className="mt-1 text-xl font-bold">
                        {generatedCV.salaryInsights.seniorRange}
                      </p>
                    </div>
                  </div>

                  {generatedCV.salaryInsights.negotiationTips.length > 0 && (
                    <div className="mt-6">
                      <p className="mb-2 font-semibold text-emerald-100">
                        💡 Negotiation Tips:
                      </p>
                      <ul className="space-y-2">
                        {generatedCV.salaryInsights.negotiationTips.map(
                          (tip, i) => (
                            <li
                              key={i}
                              className="flex items-start gap-2 text-sm text-emerald-50"
                            >
                              <CheckCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-300" />
                              {tip}
                            </li>
                          )
                        )}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {/* Interview Tips */}
              <div className="rounded-2xl bg-white p-8 shadow-xl ring-1 ring-slate-200/60">
                <h3 className="flex items-center gap-2 text-xl font-bold text-slate-900">
                  <MessageSquare className="h-6 w-6 text-indigo-600" />
                  Interview Tips for {targetRole}
                </h3>
                <p className="mt-2 text-sm text-slate-500">
                  Ace your interview with these role-specific strategies
                </p>
                <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                  {generatedCV.interviewTips.map((tip, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-3 rounded-lg bg-slate-50 p-3"
                    >
                      <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-600">
                        {i + 1}
                      </span>
                      <span className="text-sm text-slate-600">{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Call to Action Box */}
              <div className="rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 p-8 text-white shadow-xl">
                <h3 className="text-2xl font-bold">Ready to Practice?</h3>
                <p className="mt-2 text-indigo-100">
                  Now that you have your CV plan, practice interviews to master
                  the skills you need!
                </p>
                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                  <Link
                    href="/mock-interview"
                    className="flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-3 font-semibold text-indigo-600 transition-colors hover:bg-indigo-50"
                  >
                    <Target className="h-5 w-5" />
                    Start Mock Interview
                  </Link>
                  <Link
                    href="/quick-practice"
                    className="flex items-center justify-center gap-2 rounded-xl border-2 border-white/30 px-6 py-3 font-semibold text-white transition-colors hover:bg-white/10"
                  >
                    <Zap className="h-5 w-5" />
                    Quick Practice
                  </Link>
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-col gap-4 sm:flex-row">
                <button
                  onClick={() => {
                    setStep(3);
                    setGeneratedCV(null);
                  }}
                  className="flex items-center justify-center gap-2 rounded-xl border border-slate-300 px-6 py-4 font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <RefreshCw className="h-5 w-5" />
                  Try Different Role
                </button>
                <button
                  onClick={() => {
                    setStep(2);
                    setGeneratedCV(null);
                  }}
                  className="flex items-center justify-center gap-2 rounded-xl border border-slate-300 px-6 py-4 font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <ArrowLeft className="h-5 w-5" />
                  Update Profile
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer */}
      <footer className="mt-16 border-t border-slate-200 bg-white px-4 py-8">
        <div className="mx-auto max-w-4xl text-center text-sm text-slate-500">
          © {new Date().getFullYear()} AI Interview Coach
        </div>
      </footer>
    </div>
  );
}
