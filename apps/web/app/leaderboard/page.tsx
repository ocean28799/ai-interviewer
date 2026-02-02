'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { trpc } from '../lib/trpc';
import { AnimatedSection } from '../components/AnimatedComponents';
import { useLanguage } from '../lib/LanguageProvider';

export default function LeaderboardPage() {
  const { t } = useLanguage();
  const [userId, setUserId] = useState<string | null>(null);
  const [isGuest, setIsGuest] = useState(false);
  const [leaderboardType, setLeaderboardType] = useState<'weekly' | 'allTime'>(
    'weekly'
  );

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

  const { data: leaderboard, isLoading } =
    trpc.gamification.getLeaderboard.useQuery({
      type: leaderboardType,
      limit: 50,
    });

  const { data: userRank } = trpc.gamification.getUserRank.useQuery(
    { userId: userId!, type: leaderboardType },
    { enabled: !!userId }
  );

  const { data: userStats } = trpc.gamification.getStats.useQuery(
    { userId: userId! },
    { enabled: !!userId }
  );

  const getLevelColor = (level: number) => {
    if (level >= 20) return 'from-yellow-400 to-amber-500';
    if (level >= 15) return 'from-purple-400 to-pink-500';
    if (level >= 10) return 'from-blue-400 to-cyan-500';
    if (level >= 5) return 'from-green-400 to-emerald-500';
    return 'from-gray-400 to-gray-500';
  };

  const getRankBadge = (rank: number) => {
    if (rank === 1)
      return {
        icon: '🥇',
        color: 'bg-gradient-to-r from-yellow-400 to-amber-500',
      };
    if (rank === 2)
      return {
        icon: '🥈',
        color: 'bg-gradient-to-r from-gray-300 to-gray-400',
      };
    if (rank === 3)
      return {
        icon: '🥉',
        color: 'bg-gradient-to-r from-orange-400 to-amber-600',
      };
    return { icon: `#${rank}`, color: 'bg-gray-200' };
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-gray-100 bg-white/80 backdrop-blur-xl dark:border-slate-700 dark:bg-slate-900/80">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex h-16 items-center justify-between sm:h-20">
            <Link href="/" className="flex items-center gap-2 sm:gap-3">
              <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 shadow-lg shadow-blue-500/25 sm:h-11 sm:w-11">
                <span className="text-xl sm:text-2xl">🎯</span>
              </div>
              <span className="text-xl font-bold text-gray-900 dark:text-white sm:text-2xl">
                Interview
                <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  AI
                </span>
              </span>
            </Link>
            <div className="flex items-center gap-2 sm:gap-4">
              {/* Quick Links */}
              <div className="hidden items-center gap-1 rounded-full bg-gray-100 p-1 dark:bg-slate-800 sm:flex">
                <Link
                  href="/mock-interview"
                  className="whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium text-gray-600 transition-colors hover:text-gray-900 dark:text-slate-300 dark:hover:text-white"
                >
                  {t('leaderboard.full')}
                </Link>
                <Link
                  href="/quick-practice"
                  className="whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium text-gray-600 transition-colors hover:text-gray-900 dark:text-slate-300 dark:hover:text-white"
                >
                  {t('leaderboard.quick')}
                </Link>
                <Link
                  href="/industry-templates"
                  className="whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium text-gray-600 transition-colors hover:text-gray-900 dark:text-slate-300 dark:hover:text-white"
                >
                  {t('leaderboard.industry')}
                </Link>
              </div>
              <Link
                href="/achievements"
                className="hidden items-center gap-1 whitespace-nowrap rounded-full border border-purple-200 bg-purple-50 px-3 py-1.5 text-xs font-medium text-purple-700 transition-colors hover:bg-purple-100 dark:border-purple-700 dark:bg-purple-900/50 dark:text-purple-300 dark:hover:bg-purple-800/50 sm:flex"
              >
                {t('leaderboard.achievements')}
              </Link>
              <Link
                href="/mock-interview"
                className="whitespace-nowrap rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-4 py-2 text-sm font-medium text-white transition-all hover:shadow-lg"
              >
                {t('leaderboard.startPracticing')}
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        {/* Hero Section */}
        <AnimatedSection className="mb-8 text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-purple-200 bg-purple-50 px-4 py-2 dark:border-purple-700 dark:bg-purple-900/50">
            <span className="text-2xl">🏆</span>
            <span className="font-medium text-purple-700 dark:text-purple-300">{t('leaderboard.title')}</span>
          </div>
          <h1 className="mb-3 text-2xl font-bold text-gray-900 dark:text-white sm:text-3xl md:text-4xl">
            {t('leaderboard.topPractitioners')}
          </h1>
          <p className="mx-auto max-w-xl text-sm text-gray-600 dark:text-slate-400 sm:text-base">
            {t('leaderboard.subtitle')}
          </p>
        </AnimatedSection>

        {/* Your Stats (if logged in) */}
        {userId && (
          <AnimatedSection delay={100} className="mb-8">
            {isGuest ? (
              // Guest CTA
              <div className="rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50 p-4 dark:border-amber-700 dark:from-amber-900/30 dark:to-orange-900/30 sm:p-6">
                <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
                  <div className="flex items-center gap-3 sm:gap-4">
                    <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-amber-100 text-2xl dark:bg-amber-900/50 sm:h-16 sm:w-16 sm:text-3xl">
                      👤
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-amber-800 dark:text-amber-300">
                        {t('leaderboard.guestMessage')}
                      </p>
                      <p className="text-xs text-amber-600 dark:text-amber-400 sm:text-sm">
                        {t('leaderboard.guestCta')}
                      </p>
                    </div>
                  </div>
                  <Link
                    href="/auth/register"
                    className="w-full whitespace-nowrap rounded-xl bg-amber-500 px-4 py-2.5 text-center font-medium text-white transition-colors hover:bg-amber-600 sm:w-auto sm:px-6 sm:py-3"
                  >
                    {t('leaderboard.createAccount')}
                  </Link>
                </div>
              </div>
            ) : userStats ? (
              // Logged in user stats
              <div className="rounded-2xl bg-gradient-to-r from-blue-500 to-purple-600 p-4 text-white sm:p-6">
                <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
                  <div className="flex items-center gap-3 sm:gap-4">
                    <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-white/20 text-2xl sm:h-16 sm:w-16 sm:text-3xl">
                      {userStats.currentStreak > 0 ? '🔥' : '👤'}
                    </div>
                    <div>
                      <p className="text-xs text-white/80 sm:text-sm">{t('leaderboard.yourRank')}</p>
                      <p className="text-2xl font-bold sm:text-3xl">#{userRank || '—'}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-3 text-center sm:gap-6">
                    <div>
                      <p className="text-xs text-white/80 sm:text-sm">{t('leaderboard.level')}</p>
                      <p className="text-xl font-bold sm:text-2xl">{userStats.level}</p>
                    </div>
                    <div>
                      <p className="text-xs text-white/80 sm:text-sm">
                        {leaderboardType === 'weekly' ? t('leaderboard.weeklyXp') : t('leaderboard.totalXp')}
                      </p>
                      <p className="text-xl font-bold sm:text-2xl">
                        {leaderboardType === 'weekly'
                          ? userStats.weeklyXp
                          : userStats.totalXp}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-white/80 sm:text-sm">{t('leaderboard.streak')}</p>
                      <p className="text-xl font-bold sm:text-2xl">
                        {userStats.currentStreak}🔥
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ) : null}
          </AnimatedSection>
        )}

        {/* Toggle */}
        <AnimatedSection delay={200} className="mb-6">
          <div className="flex justify-center">
            <div className="inline-flex rounded-xl bg-gray-100 p-1 dark:bg-slate-800">
              <button
                onClick={() => setLeaderboardType('weekly')}
                className={`whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition-all sm:px-6 ${
                  leaderboardType === 'weekly'
                    ? 'bg-white text-gray-900 shadow-sm dark:bg-slate-700 dark:text-white'
                    : 'text-gray-600 hover:text-gray-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {t('leaderboard.thisWeek')}
              </button>
              <button
                onClick={() => setLeaderboardType('allTime')}
                className={`whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition-all sm:px-6 ${
                  leaderboardType === 'allTime'
                    ? 'bg-white text-gray-900 shadow-sm dark:bg-slate-700 dark:text-white'
                    : 'text-gray-600 hover:text-gray-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {t('leaderboard.allTime')}
              </button>
            </div>
          </div>
        </AnimatedSection>

        {/* Leaderboard */}
        <AnimatedSection delay={300}>
          <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-lg dark:border-slate-700 dark:bg-slate-800">
            {isLoading ? (
              <div className="p-8 text-center sm:p-12">
                <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" />
                <p className="text-gray-500 dark:text-slate-400">{t('leaderboard.loading')}</p>
              </div>
            ) : !leaderboard || leaderboard.length === 0 ? (
              <div className="p-8 text-center sm:p-12">
                <span className="mb-4 block text-5xl sm:text-6xl">🏆</span>
                <h3 className="mb-2 text-lg font-semibold text-gray-900 dark:text-white sm:text-xl">
                  {t('leaderboard.noRankings')}
                </h3>
                <p className="mb-6 text-sm text-gray-600 dark:text-slate-400 sm:text-base">
                  {t('leaderboard.beFirst')}
                </p>
                <Link
                  href="/mock-interview"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-5 py-2.5 font-medium text-white transition-all hover:shadow-lg sm:px-6 sm:py-3"
                >
                  {t('leaderboard.startPracticing')}
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-gray-100 dark:divide-slate-700">
                {/* Top 3 Highlight */}
                {leaderboard.slice(0, 3).length > 0 && (
                  <div className="bg-gradient-to-b from-purple-50 to-white p-4 dark:from-purple-900/30 dark:to-slate-800 sm:p-6">
                    <div className="flex justify-center gap-3 sm:gap-8">
                      {/* Second Place */}
                      {leaderboard[1] && (
                        <div className="order-1 text-center">
                          <div className="mx-auto mb-2 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-gray-200 to-gray-300 text-2xl shadow-lg dark:from-gray-600 dark:to-gray-700 sm:h-20 sm:w-20 sm:text-4xl">
                            🥈
                          </div>
                          <p className="max-w-[70px] truncate text-xs font-semibold text-gray-900 dark:text-white sm:max-w-[120px] sm:text-base">
                            {leaderboard[1].name}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-slate-400 sm:text-sm">
                            {leaderboard[1].xp} XP
                          </p>
                          <p className="text-xs text-gray-400 dark:text-slate-500">
                            Lvl {leaderboard[1].level}
                          </p>
                        </div>
                      )}
                      {/* First Place */}
                      {leaderboard[0] && (
                        <div className="order-0 -mt-4 text-center sm:order-2">
                          <div className="mx-auto mb-2 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-yellow-300 to-amber-500 text-3xl shadow-lg ring-4 ring-yellow-200 dark:ring-yellow-500/50 sm:h-24 sm:w-24 sm:text-5xl">
                            🥇
                          </div>
                          <p className="max-w-[80px] truncate text-sm font-bold text-gray-900 dark:text-white sm:max-w-[140px] sm:text-lg">
                            {leaderboard[0].name}
                          </p>
                          <p className="text-sm font-medium text-gray-600 dark:text-slate-300">
                            {leaderboard[0].xp} XP
                          </p>
                          <p className="text-xs text-gray-400 dark:text-slate-500">
                            Lvl {leaderboard[0].level}
                          </p>
                        </div>
                      )}
                      {/* Third Place */}
                      {leaderboard[2] && (
                        <div className="order-2 text-center sm:order-3">
                          <div className="mx-auto mb-2 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-orange-300 to-amber-600 text-2xl shadow-lg sm:h-20 sm:w-20 sm:text-4xl">
                            🥉
                          </div>
                          <p className="max-w-[70px] truncate text-xs font-semibold text-gray-900 dark:text-white sm:max-w-[120px] sm:text-base">
                            {leaderboard[2].name}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-slate-400 sm:text-sm">
                            {leaderboard[2].xp} XP
                          </p>
                          <p className="text-xs text-gray-400 dark:text-slate-500">
                            Lvl {leaderboard[2].level}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Rest of leaderboard */}
                <div className="p-3 sm:p-4">
                  {leaderboard.slice(3).map((user) => {
                    const isCurrentUser = user.id === userId;
                    return (
                      <div
                        key={user.id}
                        className={`flex items-center justify-between rounded-xl p-3 transition-all sm:p-4 ${
                          isCurrentUser
                            ? 'border-2 border-blue-200 bg-blue-50 dark:border-blue-700 dark:bg-blue-900/30'
                            : 'hover:bg-gray-50 dark:hover:bg-slate-700/50'
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-2 sm:gap-4">
                          <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-gray-100 text-sm font-bold text-gray-600 dark:bg-slate-700 dark:text-slate-300 sm:h-10 sm:w-10 sm:text-base">
                            {user.rank}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p
                              className={`truncate text-sm font-semibold sm:text-base ${isCurrentUser ? 'text-blue-700 dark:text-blue-400' : 'text-gray-900 dark:text-white'}`}
                            >
                              {user.name} {isCurrentUser && t('leaderboard.you')}
                            </p>
                            <div className="flex flex-wrap items-center gap-1 text-xs text-gray-500 dark:text-slate-400 sm:gap-3 sm:text-sm">
                              <span>Lvl {user.level}</span>
                              <span className="hidden sm:inline">•</span>
                              <span>{user.interviews} {t('leaderboard.interviews')}</span>
                              {user.streak > 0 && (
                                <>
                                  <span className="hidden sm:inline">•</span>
                                  <span>{user.streak}🔥</span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="flex-shrink-0 text-right">
                          <p className="text-sm font-bold text-gray-900 dark:text-white sm:text-base">
                            {user.xp} XP
                          </p>
                          {user.averageScore && (
                            <p className="text-xs text-gray-500 dark:text-slate-400 sm:text-sm">
                              {t('leaderboard.avg')}: {Math.round(user.averageScore)}/100
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </AnimatedSection>

        {/* CTA */}
        <AnimatedSection delay={400} className="mt-8 text-center">
          <p className="mb-4 text-sm text-gray-600 dark:text-slate-400 sm:text-base">
            {t('leaderboard.ctaText')}
          </p>
          <Link
            href="/mock-interview"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-3 font-semibold text-white transition-all hover:-translate-y-1 hover:shadow-lg sm:px-8 sm:py-4"
          >
            {t('leaderboard.ctaButton')}
          </Link>
        </AnimatedSection>
      </main>
    </div>
  );
}
