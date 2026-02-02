'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { trpc } from '../lib/trpc';
import { AnimatedSection } from '../components/AnimatedComponents';

export default function AchievementsPage() {
  const [userId, setUserId] = useState<string | null>(null);
  const [isGuest, setIsGuest] = useState(false);

  // Auto-create guest user mutation
  const createGuestMutation = trpc.user.createGuestUser.useMutation({
    onSuccess: (user) => {
      localStorage.setItem('userId', user.id);
      localStorage.setItem('userEmail', user.email);
      localStorage.setItem('userName', user.name || 'Guest');
      localStorage.setItem('isGuest', 'true');
      setUserId(user.id);
      setIsGuest(true);
    },
  });

  useEffect(() => {
    const storedUserId = localStorage.getItem('userId');
    const storedIsGuest = localStorage.getItem('isGuest');
    if (storedUserId) {
      setUserId(storedUserId);
      setIsGuest(storedIsGuest === 'true');
    } else {
      createGuestMutation.mutate();
    }
  }, []);

  const { data: achievements, isLoading: achievementsLoading } =
    trpc.gamification.getAchievements.useQuery(
      { userId: userId! },
      { enabled: !!userId }
    );

  const { data: stats, isLoading: statsLoading } =
    trpc.gamification.getStats.useQuery(
      { userId: userId! },
      { enabled: !!userId }
    );

  const isLoading = achievementsLoading || statsLoading;

  // Group achievements by category
  const categories = {
    'Getting Started': ['first_interview', 'interviews_5', 'interviews_10'],
    Dedication: [
      'streak_3',
      'streak_7',
      'streak_30',
      'interviews_25',
      'interviews_50',
    ],
    Excellence: ['score_80', 'score_90', 'score_95', 'quick_learner'],
    Variety: ['all_types', 'early_bird', 'night_owl', 'speed_demon'],
  };

  const unlockedCount = achievements?.filter((a) => a.unlocked).length || 0;
  const totalCount = achievements?.length || 0;
  const progressPercent =
    totalCount > 0 ? (unlockedCount / totalCount) * 100 : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-purple-50">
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
                  className="rounded-full px-3 py-1.5 text-xs font-medium text-gray-600 transition-colors hover:text-gray-900"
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
              <Link
                href="/mock-interview"
                className="rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-4 py-2 text-sm font-medium text-white transition-all hover:shadow-lg"
              >
                Start Practice
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        {/* Hero Section */}
        <AnimatedSection className="mb-8 text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-4 py-2">
            <span className="text-2xl">🎖️</span>
            <span className="font-medium text-amber-700">Achievements</span>
          </div>
          <h1 className="mb-3 text-3xl font-bold text-gray-900 sm:text-4xl">
            Your Achievements
          </h1>
          <p className="mx-auto max-w-xl text-gray-600">
            Unlock achievements by practicing interviews and improving your
            skills!
          </p>
        </AnimatedSection>

        {!userId ? (
          <AnimatedSection delay={100}>
            <div className="rounded-2xl border border-gray-100 bg-white p-8 text-center shadow-lg">
              <span className="mb-4 block text-6xl">🎮</span>
              <h3 className="mb-2 text-xl font-semibold text-gray-900">
                Start your journey
              </h3>
              <p className="mb-6 text-gray-600">
                Practice interviews to unlock achievements and earn XP!
              </p>
              <Link
                href="/mock-interview"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-3 font-medium text-white transition-all hover:shadow-lg"
              >
                🚀 Start Practicing
              </Link>
            </div>
          </AnimatedSection>
        ) : (
          <>
            {/* Stats Overview */}
            {stats && (
              <AnimatedSection delay={100} className="mb-8">
                <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-lg">
                  <div className="flex flex-col items-center gap-6 sm:flex-row">
                    {/* Level Badge */}
                    <div className="relative">
                      <div className="flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-orange-500 shadow-lg">
                        <div className="text-center">
                          <p className="text-3xl font-bold text-white">
                            {stats.level}
                          </p>
                          <p className="text-xs text-white/80">LEVEL</p>
                        </div>
                      </div>
                      <div className="absolute -bottom-2 -right-2 flex h-10 w-10 items-center justify-center rounded-full bg-white text-xl shadow-lg">
                        {stats.currentStreak > 0 ? '🔥' : '⭐'}
                      </div>
                    </div>

                    {/* XP Progress */}
                    <div className="w-full flex-1">
                      <div className="mb-2 flex justify-between text-sm">
                        <span className="text-gray-600">XP to next level</span>
                        <span className="font-medium text-gray-900">
                          {stats.xpInCurrentLevel || 0} / 500
                        </span>
                      </div>
                      <div className="h-4 overflow-hidden rounded-full bg-gray-100">
                        <div
                          className="h-full bg-gradient-to-r from-amber-400 to-orange-500 transition-all duration-500"
                          style={{
                            width: `${((stats.xpInCurrentLevel || 0) / 500) * 100}%`,
                          }}
                        />
                      </div>
                      <div className="mt-4 flex justify-between">
                        <div className="text-center">
                          <p className="text-2xl font-bold text-gray-900">
                            {stats.totalXp}
                          </p>
                          <p className="text-xs text-gray-500">Total XP</p>
                        </div>
                        <div className="text-center">
                          <p className="text-2xl font-bold text-gray-900">
                            {stats.currentStreak}
                          </p>
                          <p className="text-xs text-gray-500">Day Streak</p>
                        </div>
                        <div className="text-center">
                          <p className="text-2xl font-bold text-gray-900">
                            {stats.totalInterviews}
                          </p>
                          <p className="text-xs text-gray-500">Interviews</p>
                        </div>
                        <div className="text-center">
                          <p className="text-2xl font-bold text-gray-900">
                            {unlockedCount}/{totalCount}
                          </p>
                          <p className="text-xs text-gray-500">Unlocked</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Achievement Progress Bar */}
                  <div className="mt-6 border-t border-gray-100 pt-6">
                    <div className="mb-2 flex justify-between text-sm">
                      <span className="text-gray-600">
                        Achievement Progress
                      </span>
                      <span className="font-medium text-gray-900">
                        {Math.round(progressPercent)}%
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                      <div
                        className="h-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-500"
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                  </div>
                </div>
              </AnimatedSection>
            )}

            {/* Achievements Grid */}
            {isLoading ? (
              <div className="p-12 text-center">
                <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-amber-500 border-t-transparent" />
                <p className="text-gray-500">Loading achievements...</p>
              </div>
            ) : (
              Object.entries(categories).map(
                ([category, achievementIds], categoryIndex) => {
                  const categoryAchievements =
                    achievements?.filter((a) =>
                      achievementIds.includes(a.id)
                    ) || [];

                  return (
                    <AnimatedSection
                      key={category}
                      delay={200 + categoryIndex * 100}
                      className="mb-8"
                    >
                      <h2 className="mb-4 text-xl font-semibold text-gray-900">
                        {category}
                      </h2>
                      <div className="grid gap-4 sm:grid-cols-2">
                        {categoryAchievements.map((achievement) => (
                          <div
                            key={achievement.id}
                            className={`relative rounded-xl border-2 p-4 transition-all ${
                              achievement.unlocked
                                ? 'border-amber-200 bg-gradient-to-br from-amber-50 to-orange-50 shadow-md'
                                : 'border-gray-200 bg-gray-50 opacity-60'
                            }`}
                          >
                            <div className="flex items-start gap-4">
                              <div
                                className={`flex h-14 w-14 items-center justify-center rounded-xl text-3xl ${
                                  achievement.unlocked
                                    ? 'bg-gradient-to-br from-amber-400 to-orange-500 shadow-lg'
                                    : 'bg-gray-200 grayscale'
                                }`}
                              >
                                {achievement.icon}
                              </div>
                              <div className="flex-1">
                                <div className="flex items-center justify-between">
                                  <h3
                                    className={`font-semibold ${achievement.unlocked ? 'text-gray-900' : 'text-gray-500'}`}
                                  >
                                    {achievement.name}
                                  </h3>
                                  {achievement.unlocked && (
                                    <span className="text-xl text-green-500">
                                      ✓
                                    </span>
                                  )}
                                </div>
                                <p
                                  className={`mt-1 text-sm ${achievement.unlocked ? 'text-gray-600' : 'text-gray-400'}`}
                                >
                                  {achievement.description}
                                </p>
                                <div className="mt-2 flex items-center gap-2">
                                  <span
                                    className={`text-sm font-medium ${achievement.unlocked ? 'text-amber-600' : 'text-gray-400'}`}
                                  >
                                    +{achievement.xp} XP
                                  </span>
                                </div>
                              </div>
                            </div>
                            {!achievement.unlocked && (
                              <div className="absolute right-2 top-2">
                                <span className="text-xl">🔒</span>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </AnimatedSection>
                  );
                }
              )
            )}
          </>
        )}

        {/* CTA */}
        <AnimatedSection delay={600} className="mt-8 text-center">
          <p className="mb-4 text-gray-600">
            Keep practicing to unlock more achievements!
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              href="/mock-interview"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-3 font-medium text-white transition-all hover:shadow-lg"
            >
              🎯 Practice Interview
            </Link>
            <Link
              href="/leaderboard"
              className="inline-flex items-center gap-2 rounded-xl border-2 border-gray-200 bg-white px-6 py-3 font-medium text-gray-700 transition-all hover:border-gray-300"
            >
              🏆 View Leaderboard
            </Link>
          </div>
        </AnimatedSection>
      </main>
    </div>
  );
}
