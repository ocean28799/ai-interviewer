'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { trpc } from '../lib/trpc';

export default function ProfilePage() {
  const router = useRouter();
  const [userId, setUserId] = useState<string | null>(null);
  const [isGuest, setIsGuest] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    name: '',
    career: '',
    targetRole: '',
    experienceYears: '',
  });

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
      // Create guest user automatically
      createGuestMutation.mutate();
    }
  }, []);

  const {
    data: user,
    isLoading,
    refetch,
  } = trpc.user.getProfile.useQuery({ userId: userId! }, { enabled: !!userId });

  const { data: history } = trpc.user.getInterviewHistory.useQuery(
    { userId: userId!, limit: 5 },
    { enabled: !!userId }
  );

  const updateMutation = trpc.user.updateProfile.useMutation({
    onSuccess: () => {
      setIsEditing(false);
      refetch();
    },
  });

  const handleLogout = () => {
    localStorage.removeItem('userId');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('userName');
    localStorage.removeItem('isGuest');
    router.push('/');
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;
    updateMutation.mutate({
      userId,
      ...editForm,
      experienceYears: editForm.experienceYears
        ? parseInt(editForm.experienceYears)
        : undefined,
    });
  };

  if (!userId || isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="text-center">
          <p className="mb-4 text-gray-600">User not found</p>
          <Link href="/auth/login" className="text-blue-600 hover:underline">
            Sign in again
          </Link>
        </div>
      </div>
    );
  }

  const interviews = (history as any)?.interviews || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      {/* Modern Header */}
      <header className="sticky top-0 z-40 border-b border-gray-100 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex h-16 items-center justify-between sm:h-20">
            <Link href="/" className="group flex items-center gap-2 sm:gap-3">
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
                className="hidden rounded-full px-4 py-2 text-sm font-medium text-gray-600 transition-all hover:bg-gray-100 hover:text-gray-900 sm:block"
              >
                Mock Interview
              </Link>
              <Link
                href="/mock-interview"
                className="rounded-full bg-gradient-to-r from-blue-600 to-purple-600 px-3 py-2 text-sm font-medium text-white sm:hidden"
              >
                Interview
              </Link>
              {isGuest ? (
                <Link
                  href="/auth/register"
                  className="rounded-full bg-gradient-to-r from-blue-600 to-purple-600 px-3 py-2 text-sm font-medium text-white transition-colors sm:px-4"
                >
                  Sign Up
                </Link>
              ) : (
                <button
                  onClick={handleLogout}
                  className="rounded-full px-3 py-2 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 sm:px-4"
                >
                  Sign Out
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        {/* Guest Upgrade Banner */}
        {isGuest && (
          <div className="mb-6 rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50 p-4 sm:p-6">
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3">
                <div className="text-3xl">👤</div>
                <div>
                  <h3 className="font-semibold text-amber-900">
                    You're using a Guest Account
                  </h3>
                  <p className="text-sm text-amber-700">
                    Create an account to save your progress, track history, and
                    appear on leaderboards!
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
          </div>
        )}

        {/* Welcome Section */}
        <div className="mb-6 sm:mb-8">
          <h1 className="mb-2 text-2xl font-bold text-gray-900 sm:text-3xl">
            Welcome{isGuest ? '' : ' back'}, {user.name || 'Guest'}! 👋
          </h1>
          <p className="text-sm text-gray-600 sm:text-base">
            {isGuest
              ? 'Practice interviews freely - create an account to track your progress!'
              : 'Manage your profile and track your progress'}
          </p>
        </div>

        <div className="grid gap-4 sm:gap-6 lg:grid-cols-3">
          {/* Left Column - Profile & Credits */}
          <div className="space-y-6 lg:col-span-2">
            {/* Profile Card */}
            <div className="rounded-2xl border bg-white p-6 shadow-sm">
              <div className="mb-6 flex items-start justify-between">
                <h2 className="text-xl font-semibold text-gray-900">
                  Profile Information
                </h2>
                <button
                  onClick={() => {
                    setIsEditing(!isEditing);
                    setEditForm({
                      name: user.name || '',
                      career: user.career || '',
                      targetRole: user.targetRole || '',
                      experienceYears: user.experienceYears?.toString() || '',
                    });
                  }}
                  className="text-sm font-medium text-blue-600 hover:text-blue-700"
                >
                  {isEditing ? 'Cancel' : 'Edit'}
                </button>
              </div>

              {isEditing ? (
                <form onSubmit={handleEditSubmit} className="space-y-4">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700">
                      Name
                    </label>
                    <input
                      type="text"
                      value={editForm.name}
                      onChange={(e) =>
                        setEditForm((prev) => ({
                          ...prev,
                          name: e.target.value,
                        }))
                      }
                      className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700">
                      Career Field
                    </label>
                    <select
                      value={editForm.career}
                      onChange={(e) =>
                        setEditForm((prev) => ({
                          ...prev,
                          career: e.target.value,
                        }))
                      }
                      className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Select career...</option>
                      <option value="software_engineering">
                        Software Engineering
                      </option>
                      <option value="product_management">
                        Product Management
                      </option>
                      <option value="data_science">Data Science</option>
                      <option value="design">Design</option>
                      <option value="marketing">Marketing</option>
                      <option value="sales">Sales</option>
                      <option value="finance">Finance</option>
                      <option value="consulting">Consulting</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700">
                      Target Role
                    </label>
                    <input
                      type="text"
                      value={editForm.targetRole}
                      onChange={(e) =>
                        setEditForm((prev) => ({
                          ...prev,
                          targetRole: e.target.value,
                        }))
                      }
                      placeholder="e.g. Senior Software Engineer"
                      className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700">
                      Years of Experience
                    </label>
                    <input
                      type="number"
                      value={editForm.experienceYears}
                      onChange={(e) =>
                        setEditForm((prev) => ({
                          ...prev,
                          experienceYears: e.target.value,
                        }))
                      }
                      placeholder="e.g. 5"
                      className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={updateMutation.isPending}
                    className="rounded-lg bg-blue-600 px-6 py-2 text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
                  >
                    {updateMutation.isPending ? 'Saving...' : 'Save Changes'}
                  </button>
                </form>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-purple-500 text-2xl font-bold text-white">
                      {user.name?.charAt(0)?.toUpperCase() || 'U'}
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        {user.name || 'No name set'}
                      </h3>
                      <p className="text-gray-600">{user.email}</p>
                    </div>
                  </div>
                  <div className="grid gap-4 border-t pt-4 sm:grid-cols-2">
                    <div>
                      <p className="text-sm text-gray-500">Career Field</p>
                      <p className="font-medium text-gray-900">
                        {user.career || 'Not set'}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Target Role</p>
                      <p className="font-medium text-gray-900">
                        {user.targetRole || 'Not set'}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Experience</p>
                      <p className="font-medium text-gray-900">
                        {user.experienceYears
                          ? `${user.experienceYears} years`
                          : 'Not set'}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Member Since</p>
                      <p className="font-medium text-gray-900">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Recent Interviews */}
            <div className="rounded-2xl border bg-white p-6 shadow-sm">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-xl font-semibold text-gray-900">
                  Recent Interviews
                </h2>
                <Link
                  href="/mock-interview/history"
                  className="text-sm font-medium text-blue-600 hover:text-blue-700"
                >
                  View all →
                </Link>
              </div>
              {interviews.length === 0 ? (
                <div className="py-8 text-center">
                  <span className="text-4xl">📝</span>
                  <p className="mt-2 text-gray-500">No interviews yet</p>
                  <Link
                    href="/mock-interview"
                    className="mt-4 inline-block rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
                  >
                    Start your first interview
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {interviews.map((interview: any) => (
                    <div
                      key={interview.id}
                      className="flex items-center justify-between rounded-lg bg-gray-50 p-3 transition-colors hover:bg-gray-100"
                    >
                      <div>
                        <p className="font-medium text-gray-900">
                          {interview.targetRole || interview.type}
                        </p>
                        <p className="text-sm text-gray-500">
                          {new Date(interview.createdAt).toLocaleDateString()} •{' '}
                          {interview.minutesUsed} min
                        </p>
                      </div>
                      {interview.score !== null && (
                        <span className="rounded-full bg-blue-100 px-3 py-1 text-sm font-medium text-blue-700">
                          {interview.score}/100
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Column - Quick Actions */}
          <div className="space-y-6">
            {/* Free Launch Card */}
            <div className="rounded-2xl border border-green-200 bg-gradient-to-br from-green-50 to-emerald-50 p-6 shadow-sm">
              <h2 className="mb-4 text-lg font-semibold text-gray-900">
                🎉 Free During Launch
              </h2>

              <div className="mb-6 text-center">
                <div className="mb-1 text-5xl font-bold text-green-600">∞</div>
                <p className="text-gray-600">Unlimited Interviews</p>
                <p className="text-sm text-gray-500">
                  All features free during our launch!
                </p>
              </div>

              {/* Benefits */}
              <div className="mb-4 rounded-xl bg-white p-4">
                <p className="mb-2 text-sm font-medium text-gray-700">
                  What you get free:
                </p>
                <ul className="space-y-1 text-sm text-gray-600">
                  <li>✓ Unlimited interviews</li>
                  <li>✓ Up to 60 min per session</li>
                  <li>✓ AI feedback & scoring</li>
                  <li>✓ Progress tracking</li>
                </ul>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="rounded-2xl border bg-white p-6 shadow-sm">
              <h2 className="mb-4 text-lg font-semibold text-gray-900">
                Quick Actions
              </h2>
              <div className="space-y-2">
                <Link
                  href="/mock-interview"
                  className="block w-full rounded-lg bg-blue-600 p-3 text-center font-medium text-white transition-colors hover:bg-blue-700"
                >
                  🎯 Start Mock Interview
                </Link>
                <Link
                  href="/resume"
                  className="block w-full rounded-lg bg-gradient-to-r from-green-500 to-emerald-500 p-3 text-center font-medium text-white transition-colors hover:from-green-600 hover:to-emerald-600"
                >
                  📝 AI CV Builder
                </Link>
                <Link
                  href="/mock-interview/history"
                  className="block w-full rounded-lg border border-gray-200 p-3 text-center font-medium text-gray-700 transition-colors hover:bg-gray-50"
                >
                  📊 View History
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
