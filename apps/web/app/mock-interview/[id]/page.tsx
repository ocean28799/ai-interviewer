'use client';

import { useState, useRef, useEffect, useCallback, Suspense } from 'react';
import { useParams, useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { trpc } from '../../lib/trpc';
import {
  ArrowLeft,
  Send,
  Bot,
  User,
  Clock,
  Trophy,
  X,
  CheckCircle,
  Lightbulb,
  RotateCcw,
  MessageSquare,
  Loader2,
  AlertCircle,
  Sparkles,
  Star,
  Target,
  Volume2,
  Mic,
  Zap,
  Plus,
} from 'lucide-react';
import InterviewTimer from '../components/InterviewTimer';
import AIAvatar from '../components/AIAvatar';
import SpeakButton from '../components/SpeakButton';
import VoiceInput from '../components/VoiceInput';
import { speak, stopSpeaking, isSpeechSupported } from '../../lib/speech';

// Helper function to clean AI response from score JSON artifacts
function cleanMessageContent(content: string): string {
  // Remove ---SCORE--- and everything after it
  let cleaned = content.split('---SCORE---')[0].trim();

  // Remove any JSON-like score patterns that might be embedded
  cleaned = cleaned
    .replace(/\{"score":\s*\d+,\s*"feedback":\s*"[^"]*"\}/g, '')
    .trim();

  // Remove any trailing dashes or separators
  cleaned = cleaned.replace(/---+\s*$/g, '').trim();

  return cleaned;
}

type ConversationMessage = {
  role: 'ai' | 'user';
  content: string;
  timestamp: string;
};

// Loading fallback
function LoadingFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 via-white to-blue-50">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center gap-6"
      >
        <AIAvatar size={120} state="idle" />
        <div className="text-center">
          <p className="text-lg font-medium text-gray-900">
            Loading interview...
          </p>
          <p className="text-sm text-gray-500">Preparing your AI interviewer</p>
        </div>
      </motion.div>
    </div>
  );
}

function InterviewSessionContent() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const sessionId = params.id as string;
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Check URL params for payment status and mode
  const paymentSuccess = searchParams.get('payment') === 'success';
  const timeAdded = searchParams.get('time_added') === 'success';
  const isQuickPracticeUrl = searchParams.get('mode') === 'quick';

  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasStarted, setHasStarted] = useState(false);
  const [aiState, setAiState] = useState<'idle' | 'speaking' | 'listening'>(
    'idle'
  );
  const [showSuggestion, setShowSuggestion] = useState(false);
  const [currentSuggestion, setCurrentSuggestion] = useState<string | null>(
    null
  );
  const [isVoiceMode, setIsVoiceMode] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [isSpeakingAi, setIsSpeakingAi] = useState(false);
  const lastSpokenIndexRef = useRef<number>(-1);

  // Evaluation state
  const [evaluations, setEvaluations] = useState<
    Record<
      number,
      {
        score: number;
        relevance: string;
        strengths: string[];
        improvements: string[];
        missingPoints: string[];
        betterAnswer: string;
        quickTip: string;
      }
    >
  >({});
  const [expandedEvaluation, setExpandedEvaluation] = useState<number | null>(
    null
  );

  // tRPC queries and mutations
  const {
    data: session,
    isLoading,
    refetch,
  } = trpc.interview.getSession.useQuery(
    { id: sessionId },
    { refetchInterval: hasStarted ? 30000 : false }
  );

  const startInterview = trpc.interview.startInterview.useMutation({
    onSuccess: () => {
      refetch();
      setHasStarted(true);
    },
    onError: (err) => {
      setError(err.message);
    },
  });

  const sendMessage = trpc.interview.sendMessage.useMutation({
    onSuccess: () => {
      refetch();
      setShowSuggestion(false);
      setCurrentSuggestion(null);
    },
    onError: (err) => {
      setError(err.message);
    },
  });

  const endInterview = trpc.interview.endInterview.useMutation({
    onSuccess: () => {
      refetch();
      setShowResults(true);
    },
    onError: (err) => {
      setError(err.message);
    },
  });

  const getSuggestion = trpc.interview.getSuggestion.useMutation({
    onSuccess: (data) => {
      setCurrentSuggestion(data.suggestion);
      setShowSuggestion(true);
    },
    onError: (err) => {
      setError('Failed to get suggestion');
    },
  });

  const evaluateAnswerMutation = trpc.interview.evaluateAnswer.useMutation({
    onSuccess: (data) => {
      setEvaluations((prev) => ({
        ...prev,
        [data.messageIndex]: data.evaluation,
      }));
      setExpandedEvaluation(data.messageIndex);
    },
    onError: (err) => {
      setError('Failed to evaluate answer');
    },
  });

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [session?.conversation]);

  // Auto-start interview after successful payment
  useEffect(() => {
    if (paymentSuccess && session && session.status === 'PAID' && !hasStarted) {
      handleStart();
    }
  }, [paymentSuccess, session?.status]);

  // Check if session is already in progress
  useEffect(() => {
    if (session?.status === 'IN_PROGRESS') {
      setHasStarted(true);
    }
    if (session?.status === 'COMPLETED') {
      setShowResults(true);
    }
  }, [session?.status]);

  // Update AI state based on typing or speaking
  useEffect(() => {
    if (isTyping || isSpeakingAi) {
      setAiState('speaking');
    } else if (isVoiceMode) {
      setAiState('listening');
    } else {
      setAiState('idle');
    }
  }, [isTyping, isVoiceMode, isSpeakingAi]);

  // Auto-speak new AI messages
  useEffect(() => {
    if (!autoSpeak || !session?.conversation || !isSpeechSupported()) return;

    const conversation = session.conversation as ConversationMessage[];
    if (conversation.length === 0) return;

    // Find the last AI message
    const lastAiMessageIndex = conversation.length - 1;
    const lastMessage = conversation[lastAiMessageIndex];

    // Only speak if it's an AI message and we haven't spoken it yet
    if (
      lastMessage?.role === 'ai' &&
      lastAiMessageIndex > lastSpokenIndexRef.current
    ) {
      lastSpokenIndexRef.current = lastAiMessageIndex;

      // Small delay to let the UI update first
      const speakTimeout = setTimeout(async () => {
        try {
          setIsSpeakingAi(true);
          await speak(lastMessage.content, { rate: 0.95 });
        } catch (err) {
          console.error('Auto-speak error:', err);
        } finally {
          setIsSpeakingAi(false);
        }
      }, 300);

      return () => clearTimeout(speakTimeout);
    }
  }, [session?.conversation, autoSpeak]);

  // Stop speaking when component unmounts or user starts typing
  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  // Stop AI speaking when user starts voice input
  const handleVoiceStart = useCallback(() => {
    stopSpeaking();
    setIsSpeakingAi(false);
    setIsVoiceMode(true);
  }, []);

  const handleStart = async () => {
    setIsTyping(true);
    setError(null);
    try {
      await startInterview.mutateAsync({ id: sessionId });
    } finally {
      setIsTyping(false);
    }
  };

  const handleSend = async () => {
    if (!input.trim() || isTyping) return;

    const messageContent = input.trim();
    setInput('');
    setIsTyping(true);
    setError(null);

    try {
      // Enable includeQuickScore to get response + scoring in ONE API call
      const result = await sendMessage.mutateAsync({
        id: sessionId,
        message: messageContent,
        includeQuickScore: true, // Combines response + scoring in 1 API call
      });

      // If we got a quick score, auto-add it to evaluations for display
      if (result.quickScore && result.conversation) {
        const userMsgIndex = result.conversation.length - 2; // User message is second to last
        if (userMsgIndex >= 0) {
          setEvaluations((prev) => ({
            ...prev,
            [userMsgIndex]: {
              score: result.quickScore!.score,
              relevance: 'on-topic',
              strengths: [],
              improvements: [],
              missingPoints: [],
              betterAnswer: '',
              quickTip: result.quickScore!.feedback,
            },
          }));

          // In quick practice mode, auto-expand evaluation to show feedback
          if (isQuickPracticeUrl) {
            setExpandedEvaluation(userMsgIndex);

            // Auto-request full evaluation for quick practice
            setTimeout(() => {
              evaluateAnswerMutation.mutate({
                id: sessionId,
                messageIndex: userMsgIndex,
              });
            }, 500);
          }
        }
      }
    } finally {
      setIsTyping(false);
    }
  };

  const handleEndInterview = async () => {
    setIsTyping(true);
    setError(null);
    try {
      await endInterview.mutateAsync({ id: sessionId });
    } finally {
      setIsTyping(false);
    }
  };

  const handleTimeUp = useCallback(() => {
    handleEndInterview();
  }, []);

  const handleGetSuggestion = () => {
    if (showSuggestion) {
      setShowSuggestion(false);
    } else {
      getSuggestion.mutate({ id: sessionId });
    }
  };

  const handleVoiceTranscript = (text: string) => {
    setInput((prev) => prev + (prev ? ' ' : '') + text);
  };

  // Loading state
  if (isLoading) {
    return <LoadingFallback />;
  }

  // Session not found
  if (!session) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 via-white to-blue-50 p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', bounce: 0.5 }}
            className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full border border-gray-200 bg-gray-100"
          >
            <AlertCircle className="h-10 w-10 text-gray-400" />
          </motion.div>
          <h2 className="text-2xl font-bold text-gray-900">
            Session Not Found
          </h2>
          <p className="mx-auto mt-2 max-w-sm text-gray-500">
            This interview session doesn't exist or has expired. Let's start a
            new one!
          </p>
          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Link
              href="/mock-interview"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-3 font-medium text-white shadow-lg shadow-blue-500/25 transition-all hover:shadow-xl"
            >
              <Sparkles className="h-5 w-5" />
              Start New Interview
            </Link>
          </motion.div>
        </motion.div>
      </div>
    );
  }

  // Session expired or invalid - redirect to create new one
  if (session.status === 'PENDING_PAYMENT') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 via-white to-blue-50 p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md rounded-3xl border border-gray-200 bg-white p-8 text-center shadow-xl"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', bounce: 0.5 }}
            className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-blue-200 bg-gradient-to-br from-blue-100 to-purple-100"
          >
            <AlertCircle className="h-10 w-10 text-blue-500" />
          </motion.div>
          <h2 className="mt-6 text-2xl font-bold text-gray-900">
            Session Not Ready
          </h2>
          <p className="mt-3 text-gray-500">
            This session needs to be set up. Please start a new interview
            session.
          </p>
          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Link
              href="/mock-interview"
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-3.5 font-semibold text-white shadow-lg shadow-blue-500/25 transition-all hover:shadow-xl"
            >
              Start New Interview
            </Link>
          </motion.div>
          <Link
            href="/"
            className="mt-4 inline-flex items-center gap-2 text-sm text-gray-500 transition-colors hover:text-blue-600"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>
        </motion.div>
      </div>
    );
  }

  // Ready to start state (READY or PAID)
  if (
    (session.status === 'READY' || session.status === 'PAID') &&
    !hasStarted
  ) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 via-white to-blue-50 p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md text-center"
        >
          {/* AI Avatar */}
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', bounce: 0.5, delay: 0.1 }}
            className="mx-auto mb-8"
          >
            <AIAvatar size={180} state="idle" />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="rounded-3xl border border-gray-200 bg-white p-8 shadow-xl"
          >
            <div className="flex items-center justify-center gap-2 text-emerald-600">
              <CheckCircle className="h-6 w-6" />
              <span className="text-lg font-semibold">Ready to Begin</span>
            </div>

            <h2 className="mt-4 text-2xl font-bold text-gray-900">
              Meet Your AI Coach 🤖
            </h2>
            <p className="mt-3 text-gray-500">
              Hi! I'm Alex, your AI interview coach. I'll guide you through a{' '}
              {session.minutesPurchased}-minute{' '}
              {session.type.toLowerCase().replace('_', ' ')} interview.
            </p>

            <div className="mt-6 rounded-2xl border border-blue-200 bg-gradient-to-br from-blue-50 to-purple-50 p-5">
              <div className="flex items-center justify-center gap-2 text-blue-600">
                <Target className="h-5 w-5" />
                <p className="text-sm font-medium">Interview Focus</p>
              </div>
              <p className="mt-1 text-2xl font-bold text-gray-900">
                {session.type.replace('_', ' ')}
              </p>
              {session.targetRole && (
                <p className="mt-2 text-sm text-blue-600">
                  For: {session.targetRole}
                </p>
              )}
            </div>

            <div className="mt-6 grid grid-cols-3 gap-3 text-center">
              <div className="rounded-xl border border-gray-200 bg-gray-50 p-3">
                <Clock className="mx-auto h-5 w-5 text-indigo-500" />
                <p className="mt-1 text-xs text-gray-500">Duration</p>
                <p className="font-semibold text-gray-900">
                  {session.minutesPurchased}m
                </p>
              </div>
              <div className="rounded-xl border border-gray-200 bg-gray-50 p-3">
                <Mic className="mx-auto h-5 w-5 text-cyan-500" />
                <p className="mt-1 text-xs text-gray-500">Voice</p>
                <p className="font-semibold text-gray-900">Enabled</p>
              </div>
              <div className="rounded-xl border border-gray-200 bg-gray-50 p-3">
                <Lightbulb className="mx-auto h-5 w-5 text-amber-500" />
                <p className="mt-1 text-xs text-gray-500">Hints</p>
                <p className="font-semibold text-gray-900">Available</p>
              </div>
            </div>

            <motion.button
              onClick={handleStart}
              disabled={isTyping}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="group mt-8 flex w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-4 text-lg font-semibold text-white shadow-xl shadow-blue-500/25 transition-all hover:shadow-2xl disabled:opacity-50"
            >
              {isTyping ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Starting...
                </>
              ) : (
                <>
                  <Zap className="h-5 w-5" />
                  Start Interview
                </>
              )}
            </motion.button>
          </motion.div>

          <p className="mt-4 text-sm text-gray-500">
            ⏱️ Timer starts when you click "Start Interview"
          </p>
        </motion.div>
      </div>
    );
  }

  const conversation = (session.conversation as ConversationMessage[]) || [];

  // Quick practice detection
  const isQuickPractice = session.mode === 'QUICK' || isQuickPracticeUrl;
  const userAnswerCount = conversation.filter((m) => m.role === 'user').length;

  return (
    <div className="flex h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50">
      {/* Left Panel - AI Avatar */}
      <div className="hidden w-80 flex-col items-center border-r border-gray-200 bg-white/80 p-6 backdrop-blur-xl lg:flex">
        <div className="flex flex-1 flex-col items-center justify-center">
          <AIAvatar size={200} state={aiState} />
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 text-center"
          >
            <h3 className="text-xl font-bold text-gray-900">Alex</h3>
            <p className="text-sm text-gray-500">AI Interview Coach</p>
          </motion.div>

          {/* AI State indicator */}
          <motion.div
            className="mt-4 flex items-center gap-2 rounded-full bg-gray-100 px-4 py-2"
            animate={{
              backgroundColor:
                aiState === 'speaking'
                  ? 'rgba(34, 211, 238, 0.15)'
                  : aiState === 'listening'
                    ? 'rgba(248, 113, 113, 0.15)'
                    : 'rgba(243, 244, 246, 1)',
            }}
          >
            <motion.div
              animate={{ scale: aiState !== 'idle' ? [1, 1.2, 1] : 1 }}
              transition={{
                duration: 0.5,
                repeat: aiState !== 'idle' ? Infinity : 0,
              }}
              className={`h-2 w-2 rounded-full ${
                aiState === 'speaking'
                  ? 'bg-cyan-500'
                  : aiState === 'listening'
                    ? 'bg-red-500'
                    : 'bg-gray-400'
              }`}
            />
            <span
              className={`text-sm font-medium ${
                aiState === 'speaking'
                  ? 'text-cyan-600'
                  : aiState === 'listening'
                    ? 'text-red-600'
                    : 'text-gray-500'
              }`}
            >
              {aiState === 'speaking'
                ? 'Speaking...'
                : aiState === 'listening'
                  ? 'Listening...'
                  : 'Ready'}
            </span>
          </motion.div>
        </div>

        {/* Interview Info */}
        <div className="w-full space-y-3">
          <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
            <p className="text-xs text-gray-500">Interview Type</p>
            <p className="font-semibold text-gray-900">
              {session.type.replace('_', ' ')}
            </p>
          </div>
          {session.targetRole && (
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
              <p className="text-xs text-gray-500">Target Role</p>
              <p className="font-semibold text-gray-900">
                {session.targetRole}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Header */}
        <header className="flex items-center justify-between border-b border-gray-200 bg-white/80 px-3 py-2.5 backdrop-blur-xl sm:px-4 sm:py-3">
          <div className="flex min-w-0 items-center gap-2 sm:gap-4">
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Link
                href={isQuickPractice ? '/quick-practice' : '/mock-interview'}
                className="rounded-xl p-2 text-gray-500 transition-all hover:bg-gray-100 hover:text-gray-900 sm:p-2.5"
              >
                <ArrowLeft className="h-5 w-5" />
              </Link>
            </motion.div>
            <div className="flex min-w-0 items-center gap-2 sm:gap-3 lg:hidden">
              <div className="h-8 w-8 flex-shrink-0 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 p-0.5 sm:h-10 sm:w-10">
                <div className="flex h-full w-full items-center justify-center rounded-full bg-white">
                  <Bot className="h-4 w-4 text-blue-500 sm:h-5 sm:w-5" />
                </div>
              </div>
              <div className="min-w-0">
                <h1 className="text-sm font-bold text-gray-900 sm:text-base">
                  Alex
                </h1>
                <p className="truncate text-xs text-gray-500">
                  {isQuickPractice ? '⚡ Quick Practice' : 'AI Interview Coach'}
                </p>
              </div>
            </div>
            <div className="hidden lg:block">
              <h1 className="font-bold text-gray-900">
                {isQuickPractice
                  ? '⚡ Quick Practice'
                  : `${session.type.replace('_', ' ')} Interview`}
              </h1>
              <p className="text-sm text-gray-500">
                {session.targetRole || 'Practice Session'}
                {session.targetCompany && ` • ${session.targetCompany}`}
              </p>
            </div>
          </div>
          <div className="flex flex-shrink-0 items-center gap-2 sm:gap-3">
            {/* Quick Practice Progress */}
            {isQuickPractice && session.status === 'IN_PROGRESS' && (
              <div className="hidden items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 sm:flex">
                <span className="text-xs font-medium text-amber-600">
                  Q{Math.min(5, userAnswerCount + 1)}/5
                </span>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((q) => (
                    <div
                      key={q}
                      className={`h-2 w-2 rounded-full ${
                        q <= userAnswerCount ? 'bg-amber-500' : 'bg-amber-200'
                      }`}
                    />
                  ))}
                </div>
              </div>
            )}
            {/* Timer */}
            {session.status === 'IN_PROGRESS' &&
              session.expiresAt &&
              !isQuickPractice && (
                <InterviewTimer
                  expiresAt={new Date(session.expiresAt)}
                  onTimeUp={handleTimeUp}
                />
              )}
            <motion.button
              onClick={handleEndInterview}
              disabled={isTyping || conversation.length < 2}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 transition-all hover:bg-red-100 disabled:opacity-50 sm:px-4 sm:py-2.5 sm:text-sm"
            >
              <span className="hidden sm:inline">End Interview</span>
              <span className="sm:hidden">End</span>
            </motion.button>
          </div>
        </header>

        {/* Error Banner */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -20, height: 0 }}
              animate={{ opacity: 1, y: 0, height: 'auto' }}
              exit={{ opacity: 0, y: -20, height: 0 }}
              className="border-b border-red-200 bg-red-50 px-4 py-3"
            >
              <div className="flex items-center gap-3 text-red-600">
                <AlertCircle className="h-5 w-5" />
                <span className="text-sm font-medium">{error}</span>
                <button
                  onClick={() => setError(null)}
                  className="ml-auto rounded-lg p-1 transition-colors hover:bg-red-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Chat Area */}
        <div className="scrollbar-thin flex-1 overflow-y-auto p-4">
          <div className="mx-auto max-w-3xl space-y-4">
            {conversation.map((message, index) => {
              // Check if this is the last AI message in the conversation
              const isLastAiMessage =
                message.role === 'ai' &&
                !conversation.slice(index + 1).some((m) => m.role === 'ai');

              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 15, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ delay: index * 0.03, duration: 0.3 }}
                  className={`flex gap-3 ${message.role === 'user' ? 'flex-row-reverse' : ''}`}
                >
                  {/* Avatar */}
                  <div
                    className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full ${
                      message.role === 'ai'
                        ? 'bg-gradient-to-br from-blue-500 to-purple-600'
                        : 'bg-gradient-to-br from-gray-500 to-gray-600'
                    }`}
                  >
                    {message.role === 'ai' ? (
                      <Bot className="h-5 w-5 text-white" />
                    ) : (
                      <User className="h-5 w-5 text-white" />
                    )}
                  </div>

                  {/* Message */}
                  <div
                    className={`max-w-[80%] ${message.role === 'user' ? 'text-right' : ''}`}
                  >
                    <div
                      className={`group relative inline-block rounded-2xl px-5 py-3.5 ${
                        message.role === 'ai'
                          ? 'border border-gray-200 bg-white text-gray-800 shadow-sm'
                          : 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-sm'
                      }`}
                    >
                      <p className="whitespace-pre-wrap text-sm leading-relaxed">
                        {message.role === 'ai'
                          ? cleanMessageContent(message.content)
                          : message.content}
                      </p>

                      {/* Speak button */}
                      <div
                        className={`absolute ${message.role === 'ai' ? '-right-9' : '-left-9'} top-1/2 -translate-y-1/2 opacity-0 transition-opacity group-hover:opacity-100`}
                      >
                        <SpeakButton
                          text={
                            message.role === 'ai'
                              ? cleanMessageContent(message.content)
                              : message.content
                          }
                          size="sm"
                        />
                      </div>
                    </div>
                    <p
                      className={`mt-1.5 text-xs text-slate-500 ${
                        message.role === 'ai' ? '' : 'text-right'
                      }`}
                    >
                      {new Date(message.timestamp).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>

                    {/* Evaluate Answer Button & Evaluation Display - shown under user messages */}
                    {message.role === 'user' &&
                      session.status === 'IN_PROGRESS' && (
                        <motion.div
                          initial={{ opacity: 0, y: -5 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="mt-3 flex flex-col items-end"
                        >
                          {!evaluations[index] ? (
                            <motion.button
                              onClick={() =>
                                evaluateAnswerMutation.mutate({
                                  id: sessionId,
                                  messageIndex: index,
                                })
                              }
                              disabled={evaluateAnswerMutation.isPending}
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                              className="flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-100 px-3 py-2 text-xs font-medium text-gray-500 transition-all hover:bg-emerald-100 hover:text-emerald-600"
                            >
                              {evaluateAnswerMutation.isPending ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <Target className="h-3.5 w-3.5" />
                              )}
                              Get Detailed Feedback
                            </motion.button>
                          ) : evaluations[index] &&
                            !evaluations[index].betterAnswer ? (
                            <div className="flex w-full items-center justify-end gap-2">
                              <span
                                className={`rounded-full px-3 py-1 text-xs font-bold ${
                                  evaluations[index].score >= 80
                                    ? 'bg-emerald-100 text-emerald-600'
                                    : evaluations[index].score >= 60
                                      ? 'bg-amber-100 text-amber-600'
                                      : 'bg-red-100 text-red-600'
                                }`}
                              >
                                Score: {evaluations[index].score}/100
                              </span>
                              <motion.button
                                onClick={() =>
                                  evaluateAnswerMutation.mutate({
                                    id: sessionId,
                                    messageIndex: index,
                                  })
                                }
                                disabled={evaluateAnswerMutation.isPending}
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                className="flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-100 px-2.5 py-1.5 text-xs font-medium text-indigo-600 transition-all hover:bg-indigo-200"
                              >
                                {evaluateAnswerMutation.isPending ? (
                                  <Loader2 className="h-3 w-3 animate-spin" />
                                ) : (
                                  <Sparkles className="h-3 w-3" />
                                )}
                                Get Full Analysis
                              </motion.button>
                            </div>
                          ) : (
                            <div className="w-full max-w-md">
                              {/* Score Badge */}
                              <motion.button
                                onClick={() =>
                                  setExpandedEvaluation(
                                    expandedEvaluation === index ? null : index
                                  )
                                }
                                className="flex w-full items-center justify-end gap-2 text-right"
                              >
                                <span
                                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                                    evaluations[index].score >= 80
                                      ? 'bg-emerald-100 text-emerald-600'
                                      : evaluations[index].score >= 60
                                        ? 'bg-amber-100 text-amber-600'
                                        : 'bg-red-100 text-red-600'
                                  }`}
                                >
                                  Score: {evaluations[index].score}/100
                                </span>
                                <span
                                  className={`rounded-full px-2 py-1 text-xs ${
                                    evaluations[index].relevance === 'on-topic'
                                      ? 'bg-emerald-100 text-emerald-600'
                                      : evaluations[index].relevance ===
                                          'partially-relevant'
                                        ? 'bg-amber-100 text-amber-600'
                                        : 'bg-red-100 text-red-600'
                                  }`}
                                >
                                  {evaluations[index].relevance === 'on-topic'
                                    ? '✓ On Topic'
                                    : evaluations[index].relevance ===
                                        'partially-relevant'
                                      ? '~ Partial'
                                      : '✗ Off Topic'}
                                </span>
                              </motion.button>

                              {/* Expanded Evaluation Details */}
                              <AnimatePresence>
                                {expandedEvaluation === index && (
                                  <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="mt-3 overflow-hidden"
                                  >
                                    <div className="space-y-3 rounded-xl border border-gray-200 bg-gray-50 p-4 text-left">
                                      {/* Strengths */}
                                      {evaluations[index].strengths.length >
                                        0 && (
                                        <div>
                                          <p className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600">
                                            <CheckCircle className="h-3.5 w-3.5" />{' '}
                                            What You Did Well
                                          </p>
                                          <ul className="mt-1.5 space-y-1">
                                            {evaluations[index].strengths.map(
                                              (s, i) => (
                                                <li
                                                  key={i}
                                                  className="text-xs text-gray-600"
                                                >
                                                  • {s}
                                                </li>
                                              )
                                            )}
                                          </ul>
                                        </div>
                                      )}

                                      {/* Improvements */}
                                      {evaluations[index].improvements.length >
                                        0 && (
                                        <div>
                                          <p className="flex items-center gap-1.5 text-xs font-semibold text-amber-600">
                                            <Zap className="h-3.5 w-3.5" />{' '}
                                            Areas to Improve
                                          </p>
                                          <ul className="mt-1.5 space-y-1">
                                            {evaluations[
                                              index
                                            ].improvements.map((s, i) => (
                                              <li
                                                key={i}
                                                className="text-xs text-gray-600"
                                              >
                                                • {s}
                                              </li>
                                            ))}
                                          </ul>
                                        </div>
                                      )}

                                      {/* Missing Points */}
                                      {evaluations[index].missingPoints.length >
                                        0 && (
                                        <div>
                                          <p className="flex items-center gap-1.5 text-xs font-semibold text-red-600">
                                            <AlertCircle className="h-3.5 w-3.5" />{' '}
                                            Missing Points
                                          </p>
                                          <ul className="mt-1.5 space-y-1">
                                            {evaluations[
                                              index
                                            ].missingPoints.map((s, i) => (
                                              <li
                                                key={i}
                                                className="text-xs text-gray-600"
                                              >
                                                • {s}
                                              </li>
                                            ))}
                                          </ul>
                                        </div>
                                      )}

                                      {/* Better Answer Example - only show if available */}
                                      {evaluations[index].betterAnswer && (
                                        <div className="rounded-lg border border-indigo-200 bg-gradient-to-br from-indigo-50 to-purple-50 p-4">
                                          <p className="flex items-center gap-1.5 text-sm font-semibold text-indigo-600">
                                            <Star className="h-4 w-4" /> Model
                                            Answer
                                          </p>
                                          <p className="mt-2 text-sm leading-relaxed text-gray-700">
                                            "{evaluations[index].betterAnswer}"
                                          </p>
                                          <p className="mt-2 text-xs italic text-indigo-500">
                                            👆 This shows what an excellent
                                            answer looks like
                                          </p>
                                        </div>
                                      )}

                                      {/* Quick Tip */}
                                      {evaluations[index].quickTip && (
                                        <div className="flex items-start gap-2 rounded-lg border border-cyan-100 bg-cyan-50 p-3">
                                          <Lightbulb className="mt-0.5 h-4 w-4 flex-shrink-0 text-cyan-600" />
                                          <div>
                                            <p className="text-xs font-semibold text-cyan-600">
                                              💡 Quick Tip
                                            </p>
                                            <p className="mt-1 text-xs text-gray-600">
                                              {evaluations[index].quickTip}
                                            </p>
                                          </div>
                                        </div>
                                      )}
                                    </div>
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </div>
                          )}
                        </motion.div>
                      )}

                    {/* Get Hint Button - shown under AI questions */}
                    {message.role === 'ai' &&
                      isLastAiMessage &&
                      !isTyping &&
                      session.status === 'IN_PROGRESS' && (
                        <motion.div
                          initial={{ opacity: 0, y: -5 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="mt-3"
                        >
                          <motion.button
                            onClick={handleGetSuggestion}
                            disabled={getSuggestion.isPending}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-all ${
                              showSuggestion
                                ? 'border border-amber-200 bg-amber-100 text-amber-600'
                                : 'border border-gray-200 bg-gray-100 text-gray-500 hover:bg-amber-50 hover:text-amber-600'
                            }`}
                          >
                            {getSuggestion.isPending ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Lightbulb className="h-3.5 w-3.5" />
                            )}
                            {showSuggestion ? 'Hide Suggestion' : 'Get Hint'}
                          </motion.button>

                          {/* Inline Suggestion */}
                          <AnimatePresence>
                            {showSuggestion && currentSuggestion && (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="mt-3 overflow-hidden"
                              >
                                <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                                  <div className="flex items-start gap-2">
                                    <Lightbulb className="mt-0.5 h-4 w-4 flex-shrink-0 text-amber-600" />
                                    <div className="flex-1">
                                      <p className="text-xs font-semibold text-amber-600">
                                        💡 Sample Answer (How you could respond)
                                      </p>
                                      <p className="mt-2 text-sm leading-relaxed text-gray-600">
                                        {currentSuggestion}
                                      </p>
                                      <button
                                        onClick={() =>
                                          setInput(currentSuggestion)
                                        }
                                        className="mt-3 flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-100 px-3 py-1.5 text-xs font-medium text-amber-700 transition-colors hover:bg-amber-200"
                                      >
                                        <Plus className="h-3 w-3" />
                                        Use as my answer
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </motion.div>
                      )}
                  </div>
                </motion.div>
              );
            })}

            {/* Typing Indicator */}
            <AnimatePresence>
              {isTyping && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="flex gap-3"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-purple-600">
                    <Bot className="h-5 w-5 text-white" />
                  </div>
                  <div className="rounded-2xl border border-gray-200 bg-white px-5 py-4 shadow-sm">
                    <div className="flex items-center gap-3">
                      <div className="flex gap-1">
                        {[0, 1, 2].map((i) => (
                          <motion.div
                            key={i}
                            animate={{ y: [0, -5, 0] }}
                            transition={{
                              duration: 0.6,
                              repeat: Infinity,
                              delay: i * 0.15,
                            }}
                            className="h-2 w-2 rounded-full bg-blue-500"
                          />
                        ))}
                      </div>
                      <span className="text-sm text-gray-500">
                        Alex is thinking...
                      </span>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input Area */}
        <div className="border-t border-gray-200 bg-white/80 p-4 backdrop-blur-xl">
          <div className="mx-auto max-w-3xl">
            <div className="flex items-end gap-3">
              {/* Voice Input Button */}
              <VoiceInput
                onTranscript={handleVoiceTranscript}
                onSpeechStart={handleVoiceStart}
                onSpeechEnd={() => setIsVoiceMode(false)}
                disabled={isTyping || session.status === 'COMPLETED'}
              />

              {/* Auto-speak toggle */}
              <motion.button
                onClick={() => {
                  if (isSpeakingAi) {
                    stopSpeaking();
                    setIsSpeakingAi(false);
                  }
                  setAutoSpeak(!autoSpeak);
                }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className={`flex h-12 w-12 items-center justify-center rounded-xl transition-all ${
                  autoSpeak
                    ? 'border border-blue-200 bg-blue-100 text-blue-600'
                    : 'border border-gray-200 bg-gray-100 text-gray-500 hover:bg-gray-200'
                }`}
                title={
                  autoSpeak
                    ? 'Auto-speak on (click to disable)'
                    : 'Auto-speak off (click to enable)'
                }
              >
                {isSpeakingAi ? (
                  <motion.div
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 0.5, repeat: Infinity }}
                  >
                    <Volume2 className="h-5 w-5" />
                  </motion.div>
                ) : (
                  <Volume2 className="h-5 w-5" />
                )}
              </motion.button>

              {/* Text Input */}
              <div className="relative flex-1">
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSend();
                    }
                  }}
                  placeholder="Type or speak your answer..."
                  rows={2}
                  disabled={isTyping || session.status === 'COMPLETED'}
                  className="w-full resize-none rounded-2xl border border-gray-200 bg-white px-5 py-4 pr-14 text-gray-900 placeholder-gray-400 shadow-sm transition-all focus:border-blue-400 focus:outline-none focus:ring-4 focus:ring-blue-500/10 disabled:opacity-50"
                />
                <motion.button
                  onClick={handleSend}
                  disabled={
                    !input.trim() || isTyping || session.status === 'COMPLETED'
                  }
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  className="absolute bottom-4 right-3 rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 p-2.5 text-white shadow-lg shadow-purple-500/30 transition-all hover:shadow-xl disabled:opacity-50 disabled:shadow-none"
                >
                  {isTyping ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <Send className="h-5 w-5" />
                  )}
                </motion.button>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between">
              <div className="flex items-center gap-4 text-xs text-slate-500">
                <span className="flex items-center gap-1.5">
                  <Mic className="h-3.5 w-3.5" />
                  Voice input
                </span>
                <span className="flex items-center gap-1.5">
                  <Volume2 className="h-3.5 w-3.5" />
                  {autoSpeak ? 'Auto-speak on' : 'Auto-speak off'}
                </span>
                <span className="flex items-center gap-1.5">
                  <Lightbulb className="h-3.5 w-3.5" />
                  Hints available
                </span>
              </div>
              {isSpeakingAi && (
                <motion.button
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  onClick={() => {
                    stopSpeaking();
                    setIsSpeakingAi(false);
                  }}
                  className="flex items-center gap-1.5 rounded-lg border border-gray-200 bg-gray-100 px-3 py-1.5 text-xs text-gray-500 transition-colors hover:bg-gray-200 hover:text-gray-700"
                >
                  <X className="h-3 w-3" />
                  Stop speaking
                </motion.button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Results Modal */}
      <AnimatePresence>
        {showResults && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-gray-200 bg-white p-8 shadow-2xl"
            >
              <div className="text-center">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', bounce: 0.5, delay: 0.1 }}
                  className="mx-auto mb-4"
                >
                  <AIAvatar size={100} state="idle" />
                </motion.div>
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="mb-6"
                >
                  <h2 className="text-2xl font-bold text-gray-900">
                    Interview Complete! 🎉
                  </h2>
                  <p className="mt-1 text-gray-500">
                    Great job completing your practice session
                  </p>
                </motion.div>

                {/* Grid layout for score and stats */}
                <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-3">
                  {session.score && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.3 }}
                      className="flex flex-col items-center justify-center rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 to-purple-50 p-6"
                    >
                      <p className="text-sm text-gray-500">Your Score</p>
                      <p className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-5xl font-bold text-transparent">
                        {session.score}%
                      </p>
                    </motion.div>
                  )}

                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="flex items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 p-4"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-100">
                      <MessageSquare className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">
                        Questions Answered
                      </p>
                      <p className="text-sm text-gray-500">
                        {conversation.filter((m) => m.role === 'user').length}{' '}
                        responses
                      </p>
                    </div>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="flex items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 p-4"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-100">
                      <Clock className="h-5 w-5 text-purple-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">Time Used</p>
                      <p className="text-sm text-gray-500">
                        {session.minutesUsed} of {session.minutesPurchased}{' '}
                        minutes
                      </p>
                    </div>
                  </motion.div>
                </div>

                {session.feedback && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 }}
                    className="mb-4 rounded-2xl border border-gray-200 bg-gray-50 p-4 text-left"
                  >
                    <p className="mb-2 flex items-center gap-2 font-bold text-gray-900">
                      <Lightbulb className="h-4 w-4 text-amber-500" />
                      AI Feedback
                    </p>
                    <p className="whitespace-pre-wrap text-sm leading-relaxed text-gray-600">
                      {session.feedback}
                    </p>
                  </motion.div>
                )}

                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.7 }}
                  className="mt-4 flex gap-3"
                >
                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="flex-1"
                  >
                    <Link
                      href="/"
                      className="flex items-center justify-center rounded-xl border border-gray-200 py-3 font-semibold text-gray-600 transition-colors hover:bg-gray-50"
                    >
                      Back to Home
                    </Link>
                  </motion.div>
                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="flex-1"
                  >
                    <Link
                      href="/mock-interview"
                      className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 py-3 font-semibold text-white shadow-lg shadow-purple-500/30 transition-all hover:shadow-xl"
                    >
                      <RotateCcw className="h-4 w-4" />
                      Practice Again
                    </Link>
                  </motion.div>
                </motion.div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Wrapper with Suspense boundary
export default function InterviewSessionPage() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <InterviewSessionContent />
    </Suspense>
  );
}
