'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { trpc } from '../../lib/trpc';

export default function InterviewHistoryPage() {
  const [userId, setUserId] = useState<string | null>(null);
  const [isGuest, setIsGuest] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Auto-create guest user mutation
  const createGuestMutation = trpc.user.createGuestUser.useMutation({
    onSuccess: (user) => {
      localStorage.setItem('userId', user.id);
      localStorage.setItem('userEmail', user.email);
      localStorage.setItem('userName', user.name || 'Guest');
      localStorage.setItem('isGuest', 'true');
      setUserId(user.id);
      setIsGuest(true);
      setIsLoading(false);
    },
    onError: () => {
      setIsLoading(false);
    },
  });

  useEffect(() => {
    const storedUserId = localStorage.getItem('userId');
    const storedIsGuest = localStorage.getItem('isGuest');

    if (storedUserId) {
      setUserId(storedUserId);
      setIsGuest(storedIsGuest === 'true');
      setIsLoading(false);
    } else {
      // Create guest user automatically
      createGuestMutation.mutate();
    }
  }, []);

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

  if (!userId) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <div className="max-w-md rounded-2xl bg-white p-8 text-center shadow-xl">
          <div className="mb-4 text-6xl">📝</div>
          <h1 className="mb-4 text-2xl font-bold">Interview History</h1>
          <p className="mb-6 text-gray-600">
            Start practicing to build your history!
          </p>
          <Link
            href="/mock-interview"
            className="inline-block rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-3 font-medium text-white transition-all hover:shadow-lg"
          >
            Start Practicing
          </Link>
        </div>
      </div>
    );
  }

  return <HistoryContent userId={userId} isGuest={isGuest} />;
}

function HistoryContent({
  userId,
  isGuest,
}: {
  userId: string;
  isGuest: boolean;
}) {
  const { data, isLoading, fetchNextPage, hasNextPage } =
    trpc.user.getInterviewHistory.useInfiniteQuery(
      { userId, limit: 10 },
      {
        getNextPageParam: (lastPage: any) => lastPage.nextCursor,
      }
    );

  const creditsQuery = trpc.credits.getBalance.useQuery({ userId });

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" />
      </div>
    );
  }

  const allInterviews =
    data?.pages.flatMap((page: any) => page.interviews) || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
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
              <Link
                href="/mock-interview"
                className="px-4 py-2 text-sm font-medium text-gray-600 transition-colors hover:text-gray-900"
              >
                Practice
              </Link>
              <Link
                href="/leaderboard"
                className="px-4 py-2 text-sm font-medium text-gray-600 transition-colors hover:text-gray-900"
              >
                🏆 Leaderboard
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-4xl px-4 py-8">
        {/* Title */}
        <div className="mb-8">
          <h1 className="mb-2 text-3xl font-bold text-gray-900 sm:text-4xl">
            📝 Interview History
          </h1>
          <p className="text-gray-600">
            Review your past interviews and track your progress
          </p>
        </div>

        {/* Guest Banner */}
        {isGuest && (
          <div className="mb-6 rounded-xl border border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50 p-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="text-2xl">💡</span>
                <div>
                  <p className="font-medium text-amber-800">
                    You're practicing as a guest
                  </p>
                  <p className="text-sm text-amber-600">
                    Create an account to save your history permanently
                  </p>
                </div>
              </div>
              <Link
                href="/auth/register"
                className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-amber-600"
              >
                Create Account
              </Link>
            </div>
          </div>
        )}

        {/* Stats Card */}
        {creditsQuery.data && (
          <div className="mb-8 rounded-2xl border border-gray-100 bg-white p-6 shadow-lg">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold">
              📊 Your Stats
            </h2>
            <div className="grid grid-cols-3 gap-4">
              <div className="rounded-xl bg-gradient-to-br from-blue-50 to-indigo-50 p-4 text-center">
                <div className="text-3xl font-bold text-blue-600">
                  {allInterviews.length}
                </div>
                <div className="text-sm text-gray-600">Total Sessions</div>
              </div>
              <div className="rounded-xl bg-gradient-to-br from-green-50 to-emerald-50 p-4 text-center">
                <div className="text-3xl font-bold text-green-600">
                  {
                    allInterviews.filter((i: any) => i.status === 'COMPLETED')
                      .length
                  }
                </div>
                <div className="text-sm text-gray-600">Completed</div>
              </div>
              <div className="rounded-xl bg-gradient-to-br from-purple-50 to-pink-50 p-4 text-center">
                <div className="text-3xl font-bold text-purple-600">
                  {allInterviews.filter((i: any) => i.score).length > 0
                    ? Math.round(
                        allInterviews
                          .filter((i: any) => i.score)
                          .reduce((acc: number, i: any) => acc + i.score, 0) /
                          allInterviews.filter((i: any) => i.score).length
                      )
                    : 0}
                </div>
                <div className="text-sm text-gray-600">Avg Score</div>
              </div>
            </div>
          </div>
        )}

        {/* Interview List */}
        {allInterviews.length === 0 ? (
          <div className="rounded-2xl border border-gray-100 bg-white p-12 text-center shadow-lg">
            <div className="mb-4 text-7xl text-gray-300">📝</div>
            <h3 className="mb-2 text-xl font-semibold text-gray-700">
              No interviews yet
            </h3>
            <p className="mb-6 text-gray-500">
              Start your first mock interview to see it here
            </p>
            <Link
              href="/mock-interview"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-3 font-medium text-white transition-all hover:shadow-lg"
            >
              🎯 Start Interview
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {allInterviews.map((interview: any) => (
              <InterviewCard key={interview.id} interview={interview} />
            ))}

            {hasNextPage && (
              <button
                onClick={() => fetchNextPage()}
                className="w-full rounded-xl border border-gray-100 bg-white py-3 font-medium text-blue-600 shadow-md transition-shadow hover:shadow-lg"
              >
                Load More
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function InterviewCard({ interview }: { interview: any }) {
  const statusColors = {
    COMPLETED: 'bg-green-100 text-green-700',
    IN_PROGRESS: 'bg-yellow-100 text-yellow-700',
    READY: 'bg-blue-100 text-blue-700',
    PAID: 'bg-blue-100 text-blue-700',
    PENDING_PAYMENT: 'bg-gray-100 text-gray-600',
  };

  const typeIcons = {
    BEHAVIORAL: '🤝',
    TECHNICAL: '💻',
    CASE_STUDY: '📊',
    GENERAL: '💼',
  };

  return (
    <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-md transition-all hover:shadow-lg">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="mb-2 flex items-center gap-3">
            <span className="text-2xl">
              {typeIcons[interview.type as keyof typeof typeIcons] || '💼'}
            </span>
            <span
              className={`rounded-full px-3 py-1 text-xs font-medium ${
                statusColors[interview.status as keyof typeof statusColors] ||
                statusColors.PENDING_PAYMENT
              }`}
            >
              {interview.status.replace('_', ' ')}
            </span>
            {interview.score !== null && (
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  interview.score >= 80
                    ? 'bg-green-100 text-green-700'
                    : interview.score >= 60
                      ? 'bg-amber-100 text-amber-700'
                      : 'bg-red-100 text-red-700'
                }`}
              >
                {interview.score}/100
              </span>
            )}
          </div>
          <h3 className="mb-1 text-lg font-semibold text-gray-900">
            {interview.targetRole || interview.type.replace('_', ' ')}
            {interview.targetCompany && (
              <span className="font-normal text-gray-500">
                {' '}
                at {interview.targetCompany}
              </span>
            )}
          </h3>
          <div className="flex flex-wrap gap-3 text-sm text-gray-500">
            <span>
              📅{' '}
              {new Date(interview.createdAt).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })}
            </span>
            <span>⏱️ {interview.minutesUsed || 0} min</span>
          </div>
        </div>
        <Link
          href={`/mock-interview/${interview.id}`}
          className="rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-200"
        >
          View →
        </Link>
      </div>

      {interview.feedback && (
        <div className="mt-4 border-t border-gray-100 pt-4">
          <p className="line-clamp-2 text-sm text-gray-600">
            {interview.feedback}
          </p>
        </div>
      )}
    </div>
  );
}
