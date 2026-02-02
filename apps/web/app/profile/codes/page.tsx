'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { trpc } from '../../lib/trpc';

export default function MyCodesPage() {
  const router = useRouter();
  const [userId, setUserId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Gift modal state
  const [showGiftModal, setShowGiftModal] = useState(false);
  const [selectedCodeForGift, setSelectedCodeForGift] = useState<string | null>(
    null
  );
  const [giftEmail, setGiftEmail] = useState('');
  const [giftMessage, setGiftMessage] = useState('');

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
  });

  useEffect(() => {
    const storedUserId = localStorage.getItem('userId');
    if (storedUserId) {
      setUserId(storedUserId);
      setIsLoading(false);
    } else {
      // Create guest user automatically
      createGuestMutation.mutate();
    }
  }, []);

  // Get user's codes
  const {
    data: myCodes,
    isLoading: codesLoading,
    refetch,
  } = trpc.voucher.getMyCodes.useQuery(
    { userId: userId! },
    { enabled: !!userId }
  );

  const { data: user } = trpc.user.getProfile.useQuery(
    { userId: userId! },
    { enabled: !!userId }
  );

  // Gift code mutation
  const giftCodeMutation = trpc.voucher.giftCode.useMutation({
    onSuccess: () => {
      setShowGiftModal(false);
      setSelectedCodeForGift(null);
      setGiftEmail('');
      setGiftMessage('');
      refetch();
      alert(
        'Code gifted successfully! They will receive it when they log in with that email.'
      );
    },
    onError: (err) => {
      alert(err.message);
    },
  });

  // Claim gifted codes
  const claimGiftedMutation = trpc.voucher.claimGiftedCodes.useMutation({
    onSuccess: (data) => {
      if (data.claimed > 0) {
        refetch();
        alert(
          `🎉 You received ${data.claimed} gifted code${data.claimed > 1 ? 's' : ''}!`
        );
      }
    },
  });

  // Check for gifted codes on load
  useEffect(() => {
    if (userId && user?.email) {
      claimGiftedMutation.mutate({ userId, email: user.email });
    }
  }, [userId, user?.email]);

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const handleGiftCode = (codeId: string) => {
    setSelectedCodeForGift(codeId);
    setShowGiftModal(true);
  };

  const submitGift = () => {
    if (!selectedCodeForGift || !giftEmail.trim() || !userId) return;
    giftCodeMutation.mutate({
      codeId: selectedCodeForGift,
      fromUserId: userId,
      toEmail: giftEmail.trim(),
      message: giftMessage.trim() || undefined,
    });
  };

  if (isLoading || !userId) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" />
      </div>
    );
  }

  const activeCodes = myCodes?.codes.filter((c) => c.status === 'ACTIVE') || [];
  const giftedCodes = myCodes?.codes.filter((c) => c.status === 'GIFTED') || [];
  const usedCodes = myCodes?.codes.filter((c) => c.status === 'USED') || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <header className="border-b bg-white shadow-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-2xl">🎯</span>
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-xl font-bold text-transparent">
              InterviewAI
            </span>
          </Link>
          <div className="flex items-center gap-4">
            <Link
              href="/profile"
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
            >
              <span>👤</span>
              <span>{user?.name || 'Profile'}</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-8">
        {/* Page Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="flex items-center gap-3 text-3xl font-bold text-gray-900">
              🎫 My Interview Codes
            </h1>
            <p className="mt-1 text-gray-600">
              Manage your voucher codes and gift them to friends
            </p>
          </div>
          <Link
            href="/pricing"
            className="rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-3 font-semibold text-white shadow-lg transition-all hover:from-blue-700 hover:to-purple-700"
          >
            🛒 Buy More Codes
          </Link>
        </div>

        {/* Summary Cards */}
        <div className="mb-8 grid grid-cols-3 gap-4">
          <div className="rounded-xl border bg-white p-4 text-center">
            <div className="text-3xl font-bold text-green-600">
              {myCodes?.summary.active || 0}
            </div>
            <div className="text-sm text-gray-600">Active Codes</div>
          </div>
          <div className="rounded-xl border bg-white p-4 text-center">
            <div className="text-3xl font-bold text-amber-600">
              {myCodes?.summary.gifted || 0}
            </div>
            <div className="text-sm text-gray-600">Gifted</div>
          </div>
          <div className="rounded-xl border bg-white p-4 text-center">
            <div className="text-3xl font-bold text-gray-400">
              {myCodes?.summary.used || 0}
            </div>
            <div className="text-sm text-gray-600">Used</div>
          </div>
        </div>

        {/* Active Codes */}
        <div className="mb-6 rounded-2xl border bg-white p-6 shadow-sm">
          <h2 className="mb-4 flex items-center gap-2 text-xl font-semibold text-gray-900">
            <span className="text-green-500">✓</span> Active Codes (
            {activeCodes.length})
          </h2>

          {activeCodes.length === 0 ? (
            <div className="py-12 text-center">
              <div className="mb-4 text-6xl">🎫</div>
              <p className="mb-4 text-gray-500">No active codes yet</p>
              <Link
                href="/pricing"
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-medium text-white transition-colors hover:bg-blue-700"
              >
                Get Your First Code Pack
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {activeCodes.map((code) => (
                <div
                  key={code.id}
                  className="flex items-center justify-between rounded-xl border border-green-200 bg-green-50 p-4"
                >
                  <div className="flex items-center gap-4">
                    <code className="rounded-lg border bg-white px-3 py-2 font-mono text-lg font-bold text-green-700">
                      {code.code}
                    </code>
                    <div>
                      <div className="text-sm text-gray-600">
                        {code.minutesValue} minutes
                      </div>
                      {code.expiresAt && (
                        <div className="text-xs text-gray-500">
                          Expires:{' '}
                          {new Date(code.expiresAt).toLocaleDateString()}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleCopyCode(code.code)}
                      className={`rounded-lg px-4 py-2 font-medium transition-all ${
                        copiedCode === code.code
                          ? 'bg-green-600 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {copiedCode === code.code ? '✓ Copied!' : '📋 Copy'}
                    </button>
                    <button
                      onClick={() => handleGiftCode(code.id)}
                      className="rounded-lg bg-amber-100 px-4 py-2 font-medium text-amber-700 transition-colors hover:bg-amber-200"
                    >
                      🎁 Gift
                    </button>
                    <Link
                      href="/mock-interview"
                      className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white transition-colors hover:bg-blue-700"
                    >
                      Use Now →
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Gifted Codes */}
        {giftedCodes.length > 0 && (
          <div className="mb-6 rounded-2xl border bg-white p-6 shadow-sm">
            <h2 className="mb-4 flex items-center gap-2 text-xl font-semibold text-gray-900">
              <span className="text-amber-500">🎁</span> Gifted Codes (
              {giftedCodes.length})
            </h2>
            <div className="space-y-3">
              {giftedCodes.map((code) => (
                <div
                  key={code.id}
                  className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50 p-4"
                >
                  <div className="flex items-center gap-4">
                    <code className="rounded-lg border bg-white px-3 py-2 font-mono text-lg font-medium text-amber-700">
                      {code.code}
                    </code>
                    <div>
                      <div className="text-sm text-gray-700">
                        Gifted to:{' '}
                        <span className="font-medium">
                          {code.giftedToEmail}
                        </span>
                      </div>
                      {code.giftedAt && (
                        <div className="text-xs text-gray-500">
                          Sent: {new Date(code.giftedAt).toLocaleDateString()}
                        </div>
                      )}
                    </div>
                  </div>
                  <span className="rounded-full bg-amber-200 px-3 py-1 text-sm font-medium text-amber-800">
                    Pending Claim
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Used Codes */}
        {usedCodes.length > 0 && (
          <div className="rounded-2xl border bg-white p-6 shadow-sm">
            <h2 className="mb-4 flex items-center gap-2 text-xl font-semibold text-gray-900">
              <span className="text-gray-400">✓</span> Used Codes (
              {usedCodes.length})
            </h2>
            <div className="space-y-2">
              {usedCodes.slice(0, 10).map((code) => (
                <div
                  key={code.id}
                  className="flex items-center justify-between rounded-xl border border-gray-200 bg-gray-50 p-3"
                >
                  <div className="flex items-center gap-4">
                    <code className="font-mono text-gray-400 line-through">
                      {code.code}
                    </code>
                    <div className="text-sm text-gray-500">
                      {code.minutesValue} min
                    </div>
                  </div>
                  <div className="text-sm text-gray-400">
                    Used:{' '}
                    {code.usedAt
                      ? new Date(code.usedAt).toLocaleDateString()
                      : 'N/A'}
                  </div>
                </div>
              ))}
              {usedCodes.length > 10 && (
                <p className="pt-2 text-center text-sm text-gray-500">
                  + {usedCodes.length - 10} more used codes
                </p>
              )}
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="mt-8 flex flex-wrap justify-center gap-4 text-sm">
          <Link
            href="/mock-interview"
            className="font-medium text-blue-600 hover:text-blue-800"
          >
            🎯 Start Interview
          </Link>
          <Link href="/profile" className="text-gray-600 hover:text-gray-900">
            👤 My Profile
          </Link>
          <Link
            href="/mock-interview/history"
            className="text-gray-600 hover:text-gray-900"
          >
            📊 Interview History
          </Link>
          <Link href="/pricing" className="text-gray-600 hover:text-gray-900">
            💳 Pricing
          </Link>
        </div>
      </main>

      {/* Gift Modal */}
      {showGiftModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6">
            <h3 className="mb-4 text-xl font-bold text-gray-900">
              🎁 Gift This Code
            </h3>
            <p className="mb-4 text-gray-600">
              Send this interview code to a friend. They'll receive it when they
              log in with the email you provide.
            </p>

            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Recipient's Email *
                </label>
                <input
                  type="email"
                  value={giftEmail}
                  onChange={(e) => setGiftEmail(e.target.value)}
                  placeholder="friend@example.com"
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 focus:border-transparent focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Personal Message (Optional)
                </label>
                <textarea
                  value={giftMessage}
                  onChange={(e) => setGiftMessage(e.target.value)}
                  placeholder="Good luck with your interview! 🍀"
                  rows={3}
                  className="w-full resize-none rounded-xl border border-gray-300 px-4 py-3 focus:border-transparent focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => {
                  setShowGiftModal(false);
                  setSelectedCodeForGift(null);
                  setGiftEmail('');
                  setGiftMessage('');
                }}
                className="flex-1 rounded-xl bg-gray-100 px-4 py-3 font-medium text-gray-700 transition-colors hover:bg-gray-200"
              >
                Cancel
              </button>
              <button
                onClick={submitGift}
                disabled={!giftEmail.trim() || giftCodeMutation.isPending}
                className="flex-1 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-3 font-medium text-white transition-all hover:from-amber-600 hover:to-orange-600 disabled:opacity-50"
              >
                {giftCodeMutation.isPending ? 'Sending...' : '🎁 Send Gift'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
