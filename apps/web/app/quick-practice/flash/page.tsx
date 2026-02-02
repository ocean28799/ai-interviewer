'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { trpc } from '../../lib/trpc';
import {
  AnimatedSection,
  GradientOrbs,
} from '../../components/AnimatedComponents';

// Question banks with ideal answers
const FLASH_CARD_QUESTIONS: Record<
  string,
  Array<{
    question: string;
    idealAnswer: string;
    keyPoints: string[];
    tips: string;
  }>
> = {
  BEHAVIORAL: [
    {
      question: 'Tell me about yourself and your professional background.',
      idealAnswer:
        "I'm a [role] with [X] years of experience in [industry/field]. I've worked on [key projects/achievements] and specialize in [skills]. I'm passionate about [relevant interest] and looking for opportunities to [career goal].",
      keyPoints: [
        'Keep it under 2 minutes',
        'Focus on professional background',
        'Highlight relevant achievements',
        'Connect to the role you want',
      ],
      tips: 'Use the Present-Past-Future formula: current role, relevant history, future goals.',
    },
    {
      question: 'Walk me through your career journey so far.',
      idealAnswer:
        "I started my career at [company] where I [achievement]. This led me to [next role] where I developed [skills]. Most recently, I've been focusing on [current work] which has prepared me for [target opportunity].",
      keyPoints: [
        'Show career progression',
        'Highlight learning at each step',
        'Connect experiences logically',
        'End with current aspirations',
      ],
      tips: 'Tell a story that shows growth and intentional career moves.',
    },
    {
      question:
        'What brings you here today and what are you looking for in your next role?',
      idealAnswer:
        "I'm looking for a role where I can [key desire - growth, impact, challenge]. I'm particularly drawn to [company/opportunity] because [specific reason]. My ideal next step involves [concrete goal].",
      keyPoints: [
        'Show you researched the company',
        'Be specific about what you want',
        'Align your goals with the role',
        'Show enthusiasm',
      ],
      tips: "Focus on what you can contribute, not just what you'll gain.",
    },
    {
      question: 'How would your colleagues describe you in three words?',
      idealAnswer:
        "[Word 1], [Word 2], and [Word 3]. For example, my last manager told me I was 'reliable' because [specific example]. My teammates often say I'm [word] when [situation].",
      keyPoints: [
        'Choose words backed by examples',
        'Include feedback from others',
        'Pick job-relevant traits',
        'Be authentic',
      ],
      tips: 'Prepare real quotes or feedback from performance reviews.',
    },
    {
      question: "What's a recent professional accomplishment you're proud of?",
      idealAnswer:
        'Recently, I [specific achievement]. The challenge was [context]. I approached it by [action]. The result was [quantifiable outcome]. This taught me [learning].',
      keyPoints: [
        'Use STAR method',
        'Quantify results when possible',
        'Show your specific contribution',
        'Reflect on learnings',
      ],
      tips: 'Pick an achievement relevant to the role you want.',
    },
  ],
  STRENGTHS: [
    {
      question: 'What would you say is your greatest strength?',
      idealAnswer:
        "My greatest strength is [specific strength]. For example, at [previous role], I [specific situation where you used this strength]. This resulted in [positive outcome].",
      keyPoints: [
        'Choose a job-relevant strength',
        'Back it up with an example',
        'Show impact',
        'Be confident but not arrogant',
      ],
      tips: 'Pick a strength you can prove with a story.',
    },
    {
      question: "What's a weakness you've been working to improve?",
      idealAnswer:
        "One area I've been developing is [genuine weakness]. I noticed this when [situation]. I've been working on it by [specific actions]. I've already seen improvement in [evidence].",
      keyPoints: [
        'Choose a real but not critical weakness',
        'Show self-awareness',
        'Demonstrate active improvement',
        'Never say "perfectionist" or "work too hard"',
      ],
      tips: 'Show growth mindset - the weakness is something you actively work on.',
    },
    {
      question: "Tell me about a skill you've recently developed.",
      idealAnswer:
        "I recently developed my [skill] by [how you learned it]. I applied it when [practical application]. The result was [outcome]. I continue to build on this by [ongoing learning].",
      keyPoints: [
        'Show initiative in learning',
        'Connect to job relevance',
        'Demonstrate practical application',
        'Show continuous improvement',
      ],
      tips: 'Highlight your ability to learn and adapt quickly.',
    },
    {
      question: 'How do you handle feedback or criticism?',
      idealAnswer:
        "I view feedback as a gift. When I receive criticism, I [specific process - listen, reflect, ask questions]. For example, when [situation], I [response] and it helped me [improvement].",
      keyPoints: [
        'Show openness to feedback',
        'Have a process for receiving it',
        'Give a specific example',
        'Show resulting growth',
      ],
      tips: 'Emphasize that you seek out feedback proactively.',
    },
    {
      question: 'What sets you apart from other candidates?',
      idealAnswer:
        'What makes me unique is my combination of [skill 1] and [skill 2]. While many candidates have [common skill], I also bring [differentiator]. This has allowed me to [unique achievement].',
      keyPoints: [
        'Identify your unique combination',
        'Be specific, not generic',
        "Research what's valued",
        'Back claims with evidence',
      ],
      tips: "Think about what you'd bring that no one else would.",
    },
  ],
  CONFLICT: [
    {
      question:
        'Tell me about a time you had a disagreement with a coworker. How did you handle it?',
      idealAnswer:
        'At [company], I disagreed with a colleague about [issue]. I scheduled a private conversation where I listened to their perspective first. We found common ground by [approach]. The outcome was [resolution].',
      keyPoints: [
        'Keep it professional',
        'Show you listened first',
        'Focus on resolution',
        'Highlight positive outcome',
      ],
      tips: "Never badmouth the other person - it's about the process, not blame.",
    },
    {
      question:
        'Describe a situation where you had to work with a difficult colleague.',
      idealAnswer:
        'I worked with someone who [difficult behavior]. Instead of avoiding them, I [approach - sought to understand, adapted communication, found common ground]. Over time, we [positive outcome].',
      keyPoints: [
        'Be diplomatic',
        'Show empathy',
        'Focus on your actions',
        "Don't villainize anyone",
      ],
      tips: 'Show emotional intelligence and adaptability.',
    },
    {
      question: 'How do you typically handle conflicts in the workplace?',
      idealAnswer:
        'My approach is to address conflicts early before they escalate. I start by [step 1 - understanding perspectives], then [step 2 - finding common ground], and finally [step 3 - agreeing on next steps]. Communication is key.',
      keyPoints: [
        'Have a clear process',
        'Emphasize early intervention',
        'Show communication skills',
        'Focus on resolution',
      ],
      tips: 'Interviewers want to see you can handle conflict maturely.',
    },
    {
      question:
        'Tell me about a time when you had to deliver difficult feedback to someone.',
      idealAnswer:
        "I needed to give feedback to [person/role] about [issue]. I prepared by [preparation]. I delivered it privately using [technique - like 'situation-behavior-impact']. They responded by [response] and we [outcome].",
      keyPoints: [
        'Show preparation',
        'Be direct but kind',
        'Use a feedback framework',
        'Focus on behavior, not person',
      ],
      tips: 'Show you can have uncomfortable conversations professionally.',
    },
    {
      question:
        'Describe a situation where you had to find a compromise to resolve a conflict.',
      idealAnswer:
        'There was a disagreement about [issue] between [parties]. I facilitated by [action - listening to both sides, identifying shared goals]. We compromised by [solution] which allowed [positive outcome for both].',
      keyPoints: [
        'Show collaboration',
        'Identify shared interests',
        'Find win-win solutions',
        'Demonstrate leadership',
      ],
      tips: 'Compromise shows maturity and teamwork.',
    },
  ],
  LEADERSHIP: [
    {
      question: 'Tell me about a time you led a team or project.',
      idealAnswer:
        'I led [project/team] at [company]. The challenge was [context]. I [leadership actions - set vision, delegated, motivated]. We achieved [outcome]. I learned that effective leadership requires [insight].',
      keyPoints: [
        'Define your leadership role clearly',
        'Show how you guided others',
        'Quantify results',
        'Reflect on learnings',
      ],
      tips: "Leadership isn't just about being in charge - it's about enabling others.",
    },
    {
      question: 'Describe a situation where you had to motivate others.',
      idealAnswer:
        'My team was [challenge - demotivated, struggling]. I motivated them by [specific actions - individual conversations, recognizing efforts, clarifying purpose]. The result was [measurable improvement].',
      keyPoints: [
        'Understand what motivates people',
        'Take concrete actions',
        'Show empathy',
        'Demonstrate results',
      ],
      tips: 'Different people are motivated differently - show you adapt.',
    },
    {
      question: 'How do you delegate tasks to team members?',
      idealAnswer:
        "I delegate based on [criteria - skills, development needs, workload]. I ensure success by [providing context, setting expectations, checking in]. For example, I delegated [task] to [person] and they exceeded expectations.",
      keyPoints: [
        'Match tasks to skills/growth areas',
        'Set clear expectations',
        'Trust but verify',
        'Give credit',
      ],
      tips: 'Delegation is about growing others, not just offloading work.',
    },
    {
      question: 'Tell me about a time you mentored someone.',
      idealAnswer:
        'I mentored [person] who was [their situation]. I helped them by [specific actions - regular meetings, sharing resources, giving opportunities]. They went on to [their success]. It taught me [your learning].',
      keyPoints: [
        'Show genuine investment',
        'Be specific about your approach',
        "Highlight mentee's growth",
        'Reflect on your own learning',
      ],
      tips: 'Mentoring shows you invest in others and think long-term.',
    },
    {
      question: 'Describe your leadership style and how it has evolved.',
      idealAnswer:
        'My leadership style is [description - collaborative, servant leadership, etc.]. Early in my career, I was more [previous style]. I evolved because [experience that changed you]. Now I focus on [current approach].',
      keyPoints: [
        'Know your style',
        'Show self-awareness',
        'Demonstrate growth',
        'Adapt to situations',
      ],
      tips: 'No single style is best - show you can adapt.',
    },
  ],
  PROBLEM_SOLVING: [
    {
      question: 'Tell me about a complex problem you solved at work.',
      idealAnswer:
        'We faced [complex problem] that impacted [scope]. I approached it by [analysis method]. I discovered [root cause] and implemented [solution]. The result was [quantified outcome].',
      keyPoints: [
        'Show analytical thinking',
        'Break down complexity',
        'Explain your process',
        'Quantify impact',
      ],
      tips: 'Use a structured approach like Root Cause Analysis.',
    },
    {
      question: 'Describe a time when you had to think outside the box.',
      idealAnswer:
        'The standard approach to [problem] wasn\'t working because [reason]. I proposed [creative solution] which was unconventional because [why]. It worked and resulted in [outcome].',
      keyPoints: [
        'Show creativity',
        'Explain why conventional failed',
        'Demonstrate risk-taking',
        'Show positive results',
      ],
      tips: 'Innovation comes from questioning assumptions.',
    },
    {
      question: "How do you approach problems you've never seen before?",
      idealAnswer:
        'First, I [step 1 - gather information, understand scope]. Then I [step 2 - break it down, research]. I [step 3 - consult experts, test hypotheses]. Finally, I [step 4 - iterate based on feedback].',
      keyPoints: [
        'Have a systematic approach',
        'Show resourcefulness',
        'Mention collaboration',
        'Emphasize iteration',
      ],
      tips: 'Show you stay calm and methodical under uncertainty.',
    },
    {
      question:
        "Tell me about a time when your initial approach didn't work. What did you do?",
      idealAnswer:
        'My first attempt at [problem] failed because [reason]. I stepped back and [reassessment]. I tried [new approach] which worked because [why]. I learned that [insight about failure/iteration].',
      keyPoints: [
        'Show resilience',
        "Admit the failure honestly",
        'Demonstrate adaptability',
        'Extract learnings',
      ],
      tips: 'Failure stories are about recovery and learning.',
    },
    {
      question:
        'Describe a situation where you had to make a decision with limited information.',
      idealAnswer:
        "I had to decide on [decision] with only [limited info]. I identified the key unknowns and assessed risks. I made a [type] decision based on [rationale]. The outcome was [result] and I'd do [same/different] next time.",
      keyPoints: [
        'Show decisiveness',
        'Explain risk assessment',
        'Acknowledge uncertainty',
        'Reflect on outcome',
      ],
      tips: 'Leaders make decisions with imperfect information - show you can too.',
    },
  ],
  CAREER_GOALS: [
    {
      question: 'Where do you see yourself in 5 years?',
      idealAnswer:
        'In 5 years, I want to be [specific goal] where I can [impact]. I see this role as a step toward that because [connection]. Along the way, I want to develop [skills] and contribute to [area].',
      keyPoints: [
        'Be specific but flexible',
        'Connect to current opportunity',
        'Show ambition',
        "Align with company's trajectory",
      ],
      tips: "Don't say you want their boss's job, but show ambition.",
    },
    {
      question: 'What are your short-term and long-term career goals?',
      idealAnswer:
        'Short-term, I want to [1-2 year goal - master a skill, deliver results, build reputation]. Long-term, I aspire to [5-10 year goal - leadership, expertise, impact]. This opportunity fits because [connection].',
      keyPoints: [
        'Have both timeframes',
        'Make them realistic',
        'Show planning',
        'Connect to the role',
      ],
      tips: 'Your goals should naturally lead you to want this job.',
    },
    {
      question: 'Why are you interested in this role/industry?',
      idealAnswer:
        "I'm drawn to [role/industry] because [genuine reason - passion, skills match, impact]. Specifically, [company/role] interests me because [specific reason showing research]. I can contribute by [your value-add].",
      keyPoints: [
        'Show genuine interest',
        'Demonstrate research',
        'Connect your skills',
        'Show enthusiasm',
      ],
      tips: 'Generic answers fail here - be specific about THIS opportunity.',
    },
    {
      question: 'What motivates you in your career?',
      idealAnswer:
        "I'm motivated by [intrinsic motivator - learning, impact, challenge, collaboration]. For example, [story showing this motivation]. I thrive when [conditions that energize you].",
      keyPoints: [
        'Be genuine',
        'Give examples',
        'Align with role/culture',
        'Show self-awareness',
      ],
      tips: 'Intrinsic motivators are more compelling than money.',
    },
    {
      question: 'How does this opportunity fit into your career plan?',
      idealAnswer:
        "This role fits perfectly because it lets me [how it advances your goals]. I've been building toward [direction] and this is the logical next step because [reasons]. I'm particularly excited about [specific aspect].",
      keyPoints: [
        'Show intentional career planning',
        'Connect dots clearly',
        'Express genuine excitement',
        'Show long-term commitment',
      ],
      tips: 'Make them feel like hiring you is inevitable for both parties.',
    },
  ],
};

const TOPIC_INFO: Record<
  string,
  { name: string; icon: string; color: string }
> = {
  BEHAVIORAL: {
    name: 'Tell Me About Yourself',
    icon: '🎤',
    color: 'from-blue-500 to-cyan-500',
  },
  STRENGTHS: {
    name: 'Strengths & Weaknesses',
    icon: '💪',
    color: 'from-purple-500 to-pink-500',
  },
  CONFLICT: {
    name: 'Conflict Resolution',
    icon: '🤝',
    color: 'from-amber-500 to-orange-500',
  },
  LEADERSHIP: {
    name: 'Leadership & Teamwork',
    icon: '👥',
    color: 'from-green-500 to-emerald-500',
  },
  PROBLEM_SOLVING: {
    name: 'Problem Solving',
    icon: '🧩',
    color: 'from-indigo-500 to-violet-500',
  },
  CAREER_GOALS: {
    name: 'Career Goals',
    icon: '🎯',
    color: 'from-rose-500 to-red-500',
  },
};

type CardState = 'question' | 'thinking' | 'reveal';

export default function FlashPracticePage() {
  const [userId, setUserId] = useState<string | null>(null);
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [cardState, setCardState] = useState<CardState>('question');
  const [selfRatings, setSelfRatings] = useState<number[]>([]);
  const [isComplete, setIsComplete] = useState(false);
  const [thinkingTime, setThinkingTime] = useState(0);
  const [showTimer, setShowTimer] = useState(false);

  // Timer for thinking phase
  useEffect(() => {
    let interval: NodeJS.Timeout | undefined;
    if (cardState === 'thinking' && showTimer) {
      interval = setInterval(() => {
        setThinkingTime((t) => t + 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [cardState, showTimer]);

  // Auto-create guest user
  const createGuestMutation = trpc.user.createGuestUser.useMutation({
    onSuccess: (user) => {
      localStorage.setItem('userId', user.id);
      localStorage.setItem('userEmail', user.email);
      localStorage.setItem('userName', user.name || 'Guest');
      localStorage.setItem('isGuest', 'true');
      setUserId(user.id);
    },
  });

  useEffect(() => {
    const storedUserId = localStorage.getItem('userId');
    if (storedUserId) {
      setUserId(storedUserId);
    } else {
      createGuestMutation.mutate();
    }
  }, []);

  // Award XP mutation
  const awardXPMutation = trpc.gamification.awardXP.useMutation();

  const currentQuestions = selectedTopic
    ? FLASH_CARD_QUESTIONS[selectedTopic]
    : [];
  const currentCard = currentQuestions[currentIndex];
  const topicInfo = selectedTopic ? TOPIC_INFO[selectedTopic] : null;

  const handleSelectTopic = (topic: string) => {
    setSelectedTopic(topic);
    setCurrentIndex(0);
    setCardState('question');
    setSelfRatings([]);
    setIsComplete(false);
    setThinkingTime(0);
  };

  const handleStartThinking = () => {
    setCardState('thinking');
    setShowTimer(true);
    setThinkingTime(0);
  };

  const handleReveal = () => {
    setCardState('reveal');
    setShowTimer(false);
  };

  const handleSelfRate = (rating: number) => {
    const newRatings = [...selfRatings, rating];
    setSelfRatings(newRatings);

    if (currentIndex < currentQuestions.length - 1) {
      // Move to next question
      setCurrentIndex(currentIndex + 1);
      setCardState('question');
      setThinkingTime(0);
    } else {
      // Complete!
      setIsComplete(true);
      // Award XP based on average self-rating
      const avgRating =
        newRatings.reduce((a, b) => a + b, 0) / newRatings.length;
      const xpEarned = Math.round(30 + avgRating * 5); // 30-80 XP based on self-rating
      if (userId) {
        awardXPMutation.mutate({
          userId,
          xp: xpEarned,
          reason: `Quick Practice: ${TOPIC_INFO[selectedTopic!]?.name}`,
        });
      }
    }
  };

  const handleReset = () => {
    setSelectedTopic(null);
    setCurrentIndex(0);
    setCardState('question');
    setSelfRatings([]);
    setIsComplete(false);
    setThinkingTime(0);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Topic selection screen
  if (!selectedTopic) {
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
              <Link
                href="/quick-practice"
                className="flex items-center gap-1 rounded-full border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-600 transition-colors hover:bg-gray-50"
              >
                ← Back to Quick Practice
              </Link>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
          {/* Hero */}
          <AnimatedSection className="mb-8 text-center">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-green-200 bg-gradient-to-r from-green-50 to-emerald-50 px-4 py-2">
              <span className="text-2xl">⚡</span>
              <span className="font-medium text-green-700">
                Flash Card Mode
              </span>
            </div>
            <h1 className="mb-4 text-3xl font-bold text-gray-900 sm:text-4xl md:text-5xl">
              Learn{' '}
              <span className="bg-gradient-to-r from-green-500 to-emerald-500 bg-clip-text text-transparent">
                Ideal Answers
              </span>
            </h1>
            <p className="mx-auto max-w-xl text-base text-gray-600 sm:text-lg">
              See a question, think of your answer, then learn the ideal
              response. Perfect for quick study sessions!
            </p>
          </AnimatedSection>

          {/* Benefits */}
          <AnimatedSection delay={100} className="mb-8 grid grid-cols-3 gap-4">
            {[
              { icon: '⚡', label: '~2 minutes', desc: 'Super fast!' },
              { icon: '🧠', label: 'Learn patterns', desc: 'Ideal answers' },
              { icon: '📈', label: '+30-80 XP', desc: 'Based on rating' },
            ].map((benefit, i) => (
              <div
                key={i}
                className="rounded-xl border border-gray-100 bg-white/80 p-4 text-center shadow-sm backdrop-blur-sm"
              >
                <span className="mb-2 block text-2xl">{benefit.icon}</span>
                <p className="font-semibold text-gray-900">{benefit.label}</p>
                <p className="text-xs text-gray-500">{benefit.desc}</p>
              </div>
            ))}
          </AnimatedSection>

          {/* Topic Selection */}
          <AnimatedSection delay={200}>
            <h2 className="mb-4 flex items-center gap-2 text-xl font-semibold text-gray-900">
              <span className="text-2xl">📚</span>
              Choose Your Topic
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {Object.entries(TOPIC_INFO).map(([id, info], index) => (
                <button
                  key={id}
                  onClick={() => handleSelectTopic(id)}
                  className="group relative transform rounded-2xl border-2 border-gray-200 bg-white p-6 text-left transition-all hover:scale-[1.02] hover:border-gray-300 hover:shadow-xl"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div
                    className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${info.color} opacity-0 transition-opacity group-hover:opacity-10`}
                  />
                  <div className="relative flex items-start gap-4">
                    <div
                      className={`flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br ${info.color} text-2xl shadow-lg transition-transform group-hover:scale-110`}
                    >
                      {info.icon}
                    </div>
                    <div className="flex-1">
                      <h3 className="mb-1 text-lg font-semibold text-gray-900">
                        {info.name}
                      </h3>
                      <p className="text-sm text-gray-500">
                        5 cards with ideal answers
                      </p>
                      <div className="mt-3 flex items-center gap-2 text-sm">
                        <span className="rounded-full bg-green-100 px-2 py-1 text-green-700">
                          ⚡ Flash cards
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

          {/* How it works */}
          <AnimatedSection delay={300} className="mt-8">
            <div className="rounded-xl border border-blue-100 bg-gradient-to-br from-blue-50 to-cyan-50 p-5">
              <h3 className="mb-3 flex items-center gap-2 font-semibold text-blue-900">
                <span>💡</span> How Flash Cards Work
              </h3>
              <div className="grid gap-3 text-sm text-blue-700 sm:grid-cols-4">
                <div className="flex items-start gap-2">
                  <span className="rounded-full bg-blue-100 px-2 py-0.5 font-bold text-blue-600">
                    1
                  </span>
                  <span>See the question</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="rounded-full bg-blue-100 px-2 py-0.5 font-bold text-blue-600">
                    2
                  </span>
                  <span>Think of your answer</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="rounded-full bg-blue-100 px-2 py-0.5 font-bold text-blue-600">
                    3
                  </span>
                  <span>Reveal ideal answer</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="rounded-full bg-blue-100 px-2 py-0.5 font-bold text-blue-600">
                    4
                  </span>
                  <span>Rate yourself & learn</span>
                </div>
              </div>
            </div>
          </AnimatedSection>
        </main>
      </div>
    );
  }

  // Completion screen
  if (isComplete) {
    const avgRating = selfRatings.reduce((a, b) => a + b, 0) / selfRatings.length;
    const xpEarned = Math.round(30 + avgRating * 5);

    return (
      <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <GradientOrbs />

        <main className="flex min-h-screen items-center justify-center px-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md"
          >
            <div className="rounded-3xl border border-gray-200 bg-white p-8 text-center shadow-xl">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: 'spring' }}
                className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-green-400 to-emerald-500 text-5xl shadow-lg"
              >
                🎉
              </motion.div>

              <h2 className="mb-2 text-2xl font-bold text-gray-900">
                Great Practice!
              </h2>
              <p className="mb-6 text-gray-600">
                You reviewed all 5 questions in {topicInfo?.name}
              </p>

              {/* Stats */}
              <div className="mb-6 grid grid-cols-2 gap-4">
                <div className="rounded-xl bg-gradient-to-br from-amber-50 to-orange-50 p-4">
                  <p className="text-3xl font-bold text-amber-600">
                    +{xpEarned}
                  </p>
                  <p className="text-sm text-amber-700">XP Earned</p>
                </div>
                <div className="rounded-xl bg-gradient-to-br from-blue-50 to-cyan-50 p-4">
                  <p className="text-3xl font-bold text-blue-600">
                    {avgRating.toFixed(1)}/10
                  </p>
                  <p className="text-sm text-blue-700">Avg. Self-Rating</p>
                </div>
              </div>

              {/* Rating breakdown */}
              <div className="mb-6 rounded-xl bg-gray-50 p-4">
                <p className="mb-2 text-sm font-medium text-gray-700">
                  Your ratings:
                </p>
                <div className="flex justify-center gap-2">
                  {selfRatings.map((rating, i) => (
                    <span
                      key={i}
                      className={`rounded-full px-3 py-1 text-sm font-medium ${
                        rating >= 7
                          ? 'bg-green-100 text-green-700'
                          : rating >= 4
                            ? 'bg-amber-100 text-amber-700'
                            : 'bg-red-100 text-red-700'
                      }`}
                    >
                      Q{i + 1}: {rating}
                    </span>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="space-y-3">
                <button
                  onClick={handleReset}
                  className="w-full rounded-xl bg-gradient-to-r from-blue-500 to-purple-500 px-6 py-3 font-medium text-white shadow-lg transition-all hover:shadow-xl"
                >
                  Practice Another Topic
                </button>
                <Link
                  href="/quick-practice"
                  className="block w-full rounded-xl border-2 border-gray-200 bg-white px-6 py-3 font-medium text-gray-700 transition-all hover:border-gray-300"
                >
                  Back to Quick Practice
                </Link>
              </div>
            </div>
          </motion.div>
        </main>
      </div>
    );
  }

  // Flash card screen
  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <GradientOrbs />

      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-gray-100 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="flex h-16 items-center justify-between">
            <button
              onClick={handleReset}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
            >
              ← Back
            </button>
            <div className="flex items-center gap-2">
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br ${topicInfo?.color} text-lg`}
              >
                {topicInfo?.icon}
              </span>
              <span className="font-medium text-gray-900">
                {topicInfo?.name}
              </span>
            </div>
            <div className="text-sm text-gray-500">
              {currentIndex + 1} / {currentQuestions.length}
            </div>
          </div>
        </div>
      </header>

      {/* Progress bar */}
      <div className="h-1 bg-gray-100">
        <motion.div
          className={`h-full bg-gradient-to-r ${topicInfo?.color}`}
          initial={{ width: 0 }}
          animate={{
            width: `${((currentIndex + (cardState === 'reveal' ? 1 : 0)) / currentQuestions.length) * 100}%`,
          }}
          transition={{ duration: 0.3 }}
        />
      </div>

      <main className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${currentIndex}-${cardState}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            {/* Question Card */}
            <div className="rounded-3xl border border-gray-200 bg-white p-8 shadow-xl">
              {/* Question */}
              <div className="mb-6">
                <p className="mb-2 text-sm font-medium text-gray-500">
                  Question {currentIndex + 1}
                </p>
                <h2 className="text-xl font-semibold text-gray-900 sm:text-2xl">
                  {currentCard.question}
                </h2>
              </div>

              {/* State-specific content */}
              {cardState === 'question' && (
                <div className="text-center">
                  <p className="mb-6 text-gray-600">
                    Take a moment to think about how you would answer this
                    question...
                  </p>
                  <button
                    onClick={handleStartThinking}
                    className={`rounded-xl bg-gradient-to-r ${topicInfo?.color} px-8 py-4 font-medium text-white shadow-lg transition-all hover:shadow-xl`}
                  >
                    🧠 Start Thinking
                  </button>
                </div>
              )}

              {cardState === 'thinking' && (
                <div className="text-center">
                  <div className="mb-6 flex items-center justify-center gap-2 text-2xl font-mono text-gray-700">
                    <span>⏱️</span>
                    <span>{formatTime(thinkingTime)}</span>
                  </div>
                  <p className="mb-6 text-gray-600">
                    Think through your answer... When ready, reveal the ideal
                    response.
                  </p>
                  <button
                    onClick={handleReveal}
                    className="rounded-xl bg-gradient-to-r from-green-500 to-emerald-500 px-8 py-4 font-medium text-white shadow-lg transition-all hover:shadow-xl"
                  >
                    ✨ Reveal Answer
                  </button>
                </div>
              )}

              {cardState === 'reveal' && (
                <div>
                  {/* Ideal Answer */}
                  <div className="mb-6 rounded-xl bg-gradient-to-br from-green-50 to-emerald-50 p-5">
                    <h3 className="mb-2 flex items-center gap-2 font-semibold text-green-800">
                      <span>✨</span> Ideal Answer Template
                    </h3>
                    <p className="text-green-900">{currentCard.idealAnswer}</p>
                  </div>

                  {/* Key Points */}
                  <div className="mb-6 rounded-xl bg-gradient-to-br from-blue-50 to-cyan-50 p-5">
                    <h3 className="mb-2 flex items-center gap-2 font-semibold text-blue-800">
                      <span>🎯</span> Key Points
                    </h3>
                    <ul className="space-y-1 text-sm text-blue-900">
                      {currentCard.keyPoints.map((point, i) => (
                        <li key={i}>• {point}</li>
                      ))}
                    </ul>
                  </div>

                  {/* Pro Tip */}
                  <div className="mb-6 rounded-xl bg-gradient-to-br from-amber-50 to-orange-50 p-4">
                    <p className="text-sm text-amber-800">
                      <span className="font-semibold">💡 Pro Tip:</span>{' '}
                      {currentCard.tips}
                    </p>
                  </div>

                  {/* Self Rating */}
                  <div className="text-center">
                    <p className="mb-4 font-medium text-gray-700">
                      How well would you have answered? (1-10)
                    </p>
                    <div className="flex flex-wrap justify-center gap-2">
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((rating) => (
                        <button
                          key={rating}
                          onClick={() => handleSelfRate(rating)}
                          className={`h-12 w-12 rounded-xl font-medium transition-all hover:scale-110 ${
                            rating <= 3
                              ? 'bg-red-100 text-red-700 hover:bg-red-200'
                              : rating <= 6
                                ? 'bg-amber-100 text-amber-700 hover:bg-amber-200'
                                : 'bg-green-100 text-green-700 hover:bg-green-200'
                          }`}
                        >
                          {rating}
                        </button>
                      ))}
                    </div>
                    <p className="mt-3 text-xs text-gray-500">
                      1-3: Need practice | 4-6: Getting there | 7-10: Confident
                    </p>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
