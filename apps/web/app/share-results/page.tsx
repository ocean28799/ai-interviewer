'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { AnimatedSection } from '../components/AnimatedComponents';

interface ShareCardData {
  score: number;
  totalQuestions: number;
  interviewType: string;
  streak: number;
  level: number;
  totalXp: number;
  rank?: number;
  date: string;
}

// Share Card Component - This creates a nice shareable image
function ShareCard({
  data,
  cardRef,
}: {
  data: ShareCardData;
  cardRef: React.RefObject<HTMLDivElement>;
}) {
  const scoreGradient =
    data.score >= 90
      ? 'from-emerald-500 to-green-500'
      : data.score >= 80
        ? 'from-blue-500 to-cyan-500'
        : data.score >= 70
          ? 'from-amber-500 to-orange-500'
          : 'from-purple-500 to-pink-500';

  const scoreEmoji =
    data.score >= 90
      ? '🏆'
      : data.score >= 80
        ? '⭐'
        : data.score >= 70
          ? '💪'
          : '📈';

  return (
    <div
      ref={cardRef}
      className="relative h-[400px] w-[600px] overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-8 shadow-2xl"
    >
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute left-10 top-10 h-32 w-32 rounded-full bg-blue-500 blur-3xl" />
        <div className="absolute bottom-10 right-10 h-40 w-40 rounded-full bg-purple-500 blur-3xl" />
        <div className="absolute left-1/2 top-1/2 h-60 w-60 -translate-x-1/2 -translate-y-1/2 rounded-full bg-pink-500 blur-3xl" />
      </div>

      {/* Grid Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div
          className="h-full w-full"
          style={{
            backgroundImage:
              'linear-gradient(to right, white 1px, transparent 1px), linear-gradient(to bottom, white 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />
      </div>

      {/* Content */}
      <div className="relative z-10 flex h-full flex-col">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-purple-600">
              <span className="text-xl">🎯</span>
            </div>
            <span className="text-xl font-bold text-white">
              Interview<span className="text-purple-400">AI</span>
            </span>
          </div>
          <div className="text-sm text-white/60">{data.date}</div>
        </div>

        {/* Score Section */}
        <div className="flex flex-1 items-center justify-center gap-8">
          {/* Score Circle */}
          <div className="relative">
            <div
              className={`h-40 w-40 rounded-full bg-gradient-to-br ${scoreGradient} p-1`}
            >
              <div className="flex h-full w-full flex-col items-center justify-center rounded-full bg-slate-900">
                <span className="text-5xl font-bold text-white">
                  {data.score}
                </span>
                <span className="text-sm text-white/60">/ 100</span>
              </div>
            </div>
            <div className="absolute -right-2 -top-2 flex h-12 w-12 items-center justify-center rounded-full bg-white text-2xl shadow-lg">
              {scoreEmoji}
            </div>
          </div>

          {/* Stats */}
          <div className="space-y-4">
            <div className="text-white">
              <p className="text-sm uppercase tracking-wide text-white/60">
                Interview Type
              </p>
              <p className="text-2xl font-semibold">{data.interviewType}</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-xl bg-white/10 p-3 backdrop-blur">
                <p className="text-xs uppercase text-white/60">Level</p>
                <p className="text-xl font-bold text-white">{data.level}</p>
              </div>
              <div className="rounded-xl bg-white/10 p-3 backdrop-blur">
                <p className="text-xs uppercase text-white/60">Streak</p>
                <p className="text-xl font-bold text-amber-400">
                  🔥 {data.streak}
                </p>
              </div>
              <div className="rounded-xl bg-white/10 p-3 backdrop-blur">
                <p className="text-xs uppercase text-white/60">Total XP</p>
                <p className="text-xl font-bold text-cyan-400">
                  {data.totalXp}
                </p>
              </div>
              {data.rank && (
                <div className="rounded-xl bg-white/10 p-3 backdrop-blur">
                  <p className="text-xs uppercase text-white/60">Rank</p>
                  <p className="text-xl font-bold text-purple-400">
                    #{data.rank}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center">
          <p className="text-xs text-white/40">
            Practice makes perfect • interviewai.app
          </p>
        </div>
      </div>
    </div>
  );
}

export default function ShareResultsPage() {
  const [shareData, setShareData] = useState<ShareCardData>({
    score: 85,
    totalQuestions: 8,
    interviewType: 'Behavioral',
    streak: 7,
    level: 5,
    totalXp: 2350,
    rank: 42,
    date: new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }),
  });
  const [isSharing, setIsSharing] = useState(false);
  const [shareSuccess, setShareSuccess] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  // Load actual data from localStorage if available
  useEffect(() => {
    const lastSession = localStorage.getItem('lastInterviewResult');
    if (lastSession) {
      try {
        const data = JSON.parse(lastSession);
        setShareData((prev) => ({
          ...prev,
          ...data,
          date: new Date().toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
          }),
        }));
      } catch (e) {
        console.error('Failed to parse session data:', e);
      }
    }
  }, []);

  const handleCopyToClipboard = async () => {
    setIsSharing(true);
    try {
      // For now, we'll copy a text-based share (actual image generation would need a backend service)
      const shareText = `🎯 I just completed an ${shareData.interviewType} interview practice on InterviewAI!

📊 Score: ${shareData.score}/100 ${shareData.score >= 90 ? '🏆' : shareData.score >= 80 ? '⭐' : '💪'}
🔥 Streak: ${shareData.streak} days
⚡ Level: ${shareData.level}
📈 Total XP: ${shareData.totalXp}

Practice makes perfect! Try it at interviewai.app`;

      await navigator.clipboard.writeText(shareText);
      setShareSuccess(true);
      setTimeout(() => setShareSuccess(false), 3000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
    setIsSharing(false);
  };

  const handleTwitterShare = () => {
    const text =
      encodeURIComponent(`🎯 Just scored ${shareData.score}/100 on my ${shareData.interviewType} interview practice! 🔥 ${shareData.streak} day streak

Practice makes perfect! @interviewai_app`);
    window.open(`https://twitter.com/intent/tweet?text=${text}`, '_blank');
  };

  const handleLinkedInShare = () => {
    const text =
      encodeURIComponent(`I've been leveling up my interview skills with InterviewAI! Just completed another practice session with a ${shareData.score}/100 score. Currently on a ${shareData.streak} day streak! 💪

#InterviewPrep #CareerDevelopment`);
    window.open(
      `https://www.linkedin.com/sharing/share-offsite/?url=https://interviewai.app&summary=${text}`,
      '_blank'
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-slate-900/80 backdrop-blur-xl">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex h-16 items-center justify-between sm:h-20">
            <Link href="/" className="flex items-center gap-2 sm:gap-3">
              <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 shadow-lg sm:h-11 sm:w-11">
                <span className="text-xl sm:text-2xl">🎯</span>
              </div>
              <span className="text-xl font-bold text-white sm:text-2xl">
                Interview<span className="text-purple-400">AI</span>
              </span>
            </Link>
            <div className="flex items-center gap-4">
              <Link
                href="/mock-interview"
                className="rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-white transition-all hover:bg-white/20"
              >
                Practice More
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <AnimatedSection className="mb-8 text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2">
            <span className="text-2xl">📤</span>
            <span className="font-medium text-white/80">
              Share Your Results
            </span>
          </div>
          <h1 className="mb-3 text-3xl font-bold text-white sm:text-4xl">
            Show Off Your{' '}
            <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              Progress
            </span>
          </h1>
          <p className="mx-auto max-w-xl text-white/60">
            Share your interview practice achievements with friends and on
            social media!
          </p>
        </AnimatedSection>

        {/* Preview Card */}
        <AnimatedSection
          delay={100}
          className="mb-8 flex justify-center overflow-x-auto"
        >
          <div className="origin-top scale-75 transform sm:scale-100">
            <ShareCard data={shareData} cardRef={cardRef} />
          </div>
        </AnimatedSection>

        {/* Customize Section */}
        <AnimatedSection delay={200} className="mb-8">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
            <h3 className="mb-4 flex items-center gap-2 font-semibold text-white">
              <span className="text-xl">⚙️</span> Customize Your Card
            </h3>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-2 block text-sm text-white/60">
                  Score (0-100)
                </label>
                <input
                  type="number"
                  value={shareData.score}
                  onChange={(e) =>
                    setShareData((d) => ({
                      ...d,
                      score: Math.min(
                        100,
                        Math.max(0, parseInt(e.target.value) || 0)
                      ),
                    }))
                  }
                  className="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-white outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm text-white/60">
                  Interview Type
                </label>
                <select
                  value={shareData.interviewType}
                  onChange={(e) =>
                    setShareData((d) => ({
                      ...d,
                      interviewType: e.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-white outline-none focus:border-purple-500"
                >
                  <option value="Behavioral">Behavioral</option>
                  <option value="Technical">Technical</option>
                  <option value="Case Study">Case Study</option>
                  <option value="General">General</option>
                </select>
              </div>
              <div>
                <label className="mb-2 block text-sm text-white/60">
                  Streak Days
                </label>
                <input
                  type="number"
                  value={shareData.streak}
                  onChange={(e) =>
                    setShareData((d) => ({
                      ...d,
                      streak: parseInt(e.target.value) || 0,
                    }))
                  }
                  className="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-white outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20"
                />
              </div>
            </div>
          </div>
        </AnimatedSection>

        {/* Share Buttons */}
        <AnimatedSection delay={300}>
          <div className="flex flex-wrap justify-center gap-4">
            <button
              onClick={handleCopyToClipboard}
              disabled={isSharing}
              className="flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-6 py-3 font-medium text-white transition-all hover:bg-white/20"
            >
              {shareSuccess ? (
                <>
                  <span className="text-green-400">✓</span>
                  Copied!
                </>
              ) : (
                <>
                  <span>📋</span>
                  Copy to Clipboard
                </>
              )}
            </button>
            <button
              onClick={handleTwitterShare}
              className="flex items-center gap-2 rounded-xl bg-[#1DA1F2] px-6 py-3 font-medium text-white transition-all hover:bg-[#1a8cd8]"
            >
              <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z" />
              </svg>
              Share on Twitter
            </button>
            <button
              onClick={handleLinkedInShare}
              className="flex items-center gap-2 rounded-xl bg-[#0077B5] px-6 py-3 font-medium text-white transition-all hover:bg-[#006699]"
            >
              <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
              </svg>
              Share on LinkedIn
            </button>
          </div>
        </AnimatedSection>

        {/* Tips */}
        <AnimatedSection delay={400} className="mt-8">
          <div className="rounded-2xl border border-purple-500/30 bg-gradient-to-br from-purple-500/20 to-pink-500/20 p-6 text-center backdrop-blur-sm">
            <span className="mb-2 block text-3xl">💡</span>
            <h3 className="mb-2 font-semibold text-white">Pro Tip</h3>
            <p className="mx-auto max-w-md text-sm text-white/70">
              Share your practice results to stay accountable! Studies show that
              people who share their goals are 65% more likely to achieve them.
            </p>
          </div>
        </AnimatedSection>

        {/* CTA */}
        <AnimatedSection delay={500} className="mt-8 text-center">
          <p className="mb-4 text-white/60">Keep improving your skills!</p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              href="/mock-interview"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-3 font-medium text-white transition-all hover:shadow-lg"
            >
              🎯 Practice More
            </Link>
            <Link
              href="/leaderboard"
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-6 py-3 font-medium text-white transition-all hover:bg-white/20"
            >
              🏆 View Leaderboard
            </Link>
          </div>
        </AnimatedSection>
      </main>
    </div>
  );
}
