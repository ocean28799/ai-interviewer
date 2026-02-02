'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { trpc } from '../lib/trpc';

function PricingContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [userId, setUserId] = useState<string | null>(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [purchasedCodes, setPurchasedCodes] = useState<string[]>([]);

  // Auto-create guest user mutation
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
    }

    // Check for purchase success
    const purchase = searchParams.get('purchase');
    const quantity = searchParams.get('quantity');
    if (purchase === 'success' && quantity) {
      // Show success message - codes are in profile
      setShowSuccessModal(true);
    }
  }, [searchParams]);

  const { data: balance, refetch: refetchBalance } =
    trpc.voucher.getBalance.useQuery(
      { userId: userId! },
      { enabled: !!userId }
    );

  const purchaseMutation = trpc.payment.createVoucherCheckout.useMutation({
    onSuccess: (data) => {
      if (data.devMode && data.codes) {
        // In dev mode, show the codes directly
        setPurchasedCodes(data.codes);
        setShowSuccessModal(true);
        refetchBalance();
      } else if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      }
    },
    onError: (err) => {
      alert(err.message);
    },
  });

  const handlePurchase = (
    packageId: 'single' | 'starter_pack' | 'pro_pack' | 'team_pack'
  ) => {
    if (!userId) {
      // Create guest user first, then proceed
      createGuestMutation.mutate();
      return;
    }
    const email = localStorage.getItem('userEmail') || 'user@example.com';
    purchaseMutation.mutate({ packageId, userId, email });
  };

  const copyCodeToClipboard = (code: string) => {
    navigator.clipboard.writeText(code);
    alert('Code copied to clipboard!');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50">
      {/* Success Modal */}
      {showSuccessModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="animate-in fade-in zoom-in w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-6 text-center">
              <div className="mb-4 text-6xl">🎉</div>
              <h2 className="mb-2 text-2xl font-bold text-gray-900">
                Purchase Successful!
              </h2>
              <p className="text-gray-600">
                {purchasedCodes.length > 0
                  ? `You've received ${purchasedCodes.length} interview code${purchasedCodes.length > 1 ? 's' : ''}!`
                  : 'Your interview codes are ready!'}
              </p>
            </div>

            {purchasedCodes.length > 0 && (
              <div className="mb-6 max-h-48 overflow-y-auto">
                <p className="mb-2 text-sm text-gray-500">Your codes:</p>
                <div className="space-y-2">
                  {purchasedCodes.map((code) => (
                    <div
                      key={code}
                      className="flex items-center justify-between rounded-lg border bg-gray-50 p-3"
                    >
                      <code className="font-mono text-sm font-semibold text-blue-600">
                        {code}
                      </code>
                      <button
                        onClick={() => copyCodeToClipboard(code)}
                        className="rounded bg-blue-100 px-2 py-1 text-xs text-blue-700 hover:bg-blue-200"
                      >
                        Copy
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex gap-3">
              <Link
                href="/profile/codes"
                className="flex-1 rounded-xl bg-blue-600 py-3 text-center font-semibold text-white transition-colors hover:bg-blue-700"
              >
                View My Codes
              </Link>
              <button
                onClick={() => setShowSuccessModal(false)}
                className="rounded-xl bg-gray-100 px-4 py-3 font-semibold text-gray-700 transition-colors hover:bg-gray-200"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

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
              {userId ? (
                <>
                  <Link
                    href="/profile"
                    className="hidden text-sm font-medium text-gray-600 hover:text-gray-900 sm:block"
                  >
                    My Profile
                  </Link>
                  <Link
                    href="/profile/codes"
                    className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1.5 transition-colors hover:bg-blue-100"
                  >
                    <span className="text-sm font-medium text-blue-800">
                      🎫 {balance?.voucherCodes || 0} code
                      {balance?.voucherCodes !== 1 ? 's' : ''}
                    </span>
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    href="/auth/login"
                    className="hidden text-sm font-medium text-gray-600 hover:text-gray-900 sm:block"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/auth/register"
                    className="rounded-full bg-gradient-to-r from-blue-600 to-purple-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-blue-500/25 transition-all hover:shadow-xl sm:px-5 sm:py-2.5"
                  >
                    <span className="hidden sm:inline">Get Started Free</span>
                    <span className="sm:hidden">Sign Up</span>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
        {/* Hero */}
        <div className="mb-10 text-center sm:mb-12">
          <h1 className="mb-4 text-3xl font-bold text-gray-900 sm:text-4xl md:text-5xl">
            Practice Makes Perfect
          </h1>
          <p className="mx-auto max-w-2xl text-base text-gray-600 sm:text-xl">
            Get interview codes for AI-powered mock interviews. Use them
            yourself or share with friends!
          </p>
        </div>

        {/* Free Tier */}
        <div className="mb-10 rounded-2xl border-2 border-green-200 bg-gradient-to-r from-green-50 to-emerald-50 p-6 sm:mb-12 sm:rounded-3xl sm:p-8">
          <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
            <div>
              <div className="mb-2 flex items-center gap-3">
                <span className="text-3xl sm:text-4xl">🎁</span>
                <h2 className="text-xl font-bold text-gray-900 sm:text-2xl">
                  Free Daily Interview
                </h2>
              </div>
              <p className="text-base text-gray-600 sm:text-lg">
                Every registered user gets 1 free 15-minute mock interview every
                day!
              </p>
              <ul className="mt-4 space-y-2 text-sm sm:text-base">
                <li className="flex items-center gap-2 text-green-700">
                  <span>✓</span> 15 minutes of AI-powered interview practice
                </li>
                <li className="flex items-center gap-2 text-green-700">
                  <span>✓</span> Resets every day at midnight
                </li>
                <li className="flex items-center gap-2 text-green-700">
                  <span>✓</span> Full feedback and scoring
                </li>
                <li className="flex items-center gap-2 text-green-700">
                  <span>✓</span> No credit card required
                </li>
              </ul>
            </div>
            <div className="text-center">
              <div className="mb-2 text-4xl font-bold text-green-600 sm:text-5xl">
                $0
              </div>
              <p className="mb-4 text-gray-500">forever</p>
              {userId ? (
                <Link
                  href="/mock-interview"
                  className="inline-block rounded-xl bg-green-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-green-700 sm:px-8 sm:text-base"
                >
                  {balance?.dailyFreeAvailable
                    ? '🎁 Use Free Interview'
                    : 'Start Interview'}
                </Link>
              ) : (
                <Link
                  href="/auth/register"
                  className="inline-block rounded-xl bg-green-600 px-8 py-3 font-semibold text-white transition-colors hover:bg-green-700"
                >
                  Create Free Account
                </Link>
              )}
              {userId &&
                !balance?.dailyFreeAvailable &&
                balance?.hoursUntilReset && (
                  <p className="mt-2 text-sm text-gray-500">
                    Resets in {balance.hoursUntilReset}h
                  </p>
                )}
            </div>
          </div>
        </div>

        {/* Interview Codes Section */}
        <div className="mb-8">
          <div className="mb-8 text-center">
            <h2 className="mb-2 text-2xl font-bold text-gray-900">
              Need More Practice? Get Interview Codes
            </h2>
            <p className="mx-auto max-w-xl text-gray-600">
              Each code gives you one 15-minute interview session. Codes never
              expire and can be shared with friends!
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {/* Single Interview */}
            <div className="rounded-2xl border bg-white p-6 shadow-lg transition-shadow hover:shadow-xl">
              <div className="mb-6 text-center">
                <div className="mb-2 text-4xl">🎫</div>
                <h3 className="text-xl font-bold text-gray-900">Single</h3>
                <p className="text-gray-500">1 interview</p>
              </div>
              <div className="mb-6 text-center">
                <span className="text-4xl font-bold text-gray-900">$1</span>
                <p className="text-sm text-gray-500">per interview</p>
              </div>
              <button
                onClick={() => handlePurchase('single')}
                disabled={purchaseMutation.isPending}
                className="w-full rounded-xl bg-gray-100 py-3 font-semibold text-gray-800 transition-colors hover:bg-gray-200 disabled:opacity-50"
              >
                Get 1 Code
              </button>
            </div>

            {/* Starter Pack */}
            <div className="relative rounded-2xl border-2 border-blue-300 bg-white p-6 shadow-lg transition-shadow hover:shadow-xl">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <span className="rounded-full bg-blue-500 px-3 py-1 text-sm font-semibold text-white">
                  ⭐ Popular
                </span>
              </div>
              <div className="mb-6 text-center">
                <div className="mb-2 text-4xl">📦</div>
                <h3 className="text-xl font-bold text-gray-900">
                  Starter Pack
                </h3>
                <p className="text-gray-500">5 interviews</p>
              </div>
              <div className="mb-6 text-center">
                <span className="text-4xl font-bold text-gray-900">$4.50</span>
                <p className="text-sm text-gray-500 line-through">$5.00</p>
                <p className="text-sm font-medium text-blue-600">Save 10%</p>
              </div>
              <button
                onClick={() => handlePurchase('starter_pack')}
                disabled={purchaseMutation.isPending}
                className="w-full rounded-xl bg-blue-500 py-3 font-semibold text-white transition-colors hover:bg-blue-600 disabled:opacity-50"
              >
                Get 5 Codes
              </button>
            </div>

            {/* Pro Pack */}
            <div className="relative rounded-2xl border-2 border-purple-300 bg-gradient-to-br from-purple-50 to-indigo-50 p-6 shadow-lg transition-shadow hover:shadow-xl">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <span className="rounded-full bg-purple-500 px-3 py-1 text-sm font-semibold text-white">
                  💎 Best Value
                </span>
              </div>
              <div className="mb-6 text-center">
                <div className="mb-2 text-4xl">🚀</div>
                <h3 className="text-xl font-bold text-gray-900">Pro Pack</h3>
                <p className="text-gray-500">10 interviews</p>
              </div>
              <div className="mb-6 text-center">
                <span className="text-4xl font-bold text-gray-900">$8</span>
                <p className="text-sm text-gray-500 line-through">$10.00</p>
                <p className="text-sm font-medium text-purple-600">Save 20%</p>
              </div>
              <button
                onClick={() => handlePurchase('pro_pack')}
                disabled={purchaseMutation.isPending}
                className="w-full rounded-xl bg-gradient-to-r from-purple-500 to-indigo-500 py-3 font-semibold text-white transition-colors hover:from-purple-600 hover:to-indigo-600 disabled:opacity-50"
              >
                Get 10 Codes
              </button>
            </div>

            {/* Team Pack */}
            <div className="relative rounded-2xl border-2 border-orange-300 bg-gradient-to-br from-amber-50 to-orange-50 p-6 shadow-lg transition-shadow hover:shadow-xl">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <span className="rounded-full bg-gradient-to-r from-orange-500 to-red-500 px-3 py-1 text-sm font-semibold text-white">
                  🔥 Team/Gift
                </span>
              </div>
              <div className="mb-6 text-center">
                <div className="mb-2 text-4xl">👥</div>
                <h3 className="text-xl font-bold text-gray-900">Team Pack</h3>
                <p className="text-gray-500">25 interviews</p>
              </div>
              <div className="mb-6 text-center">
                <span className="text-4xl font-bold text-gray-900">$17.50</span>
                <p className="text-sm text-gray-500 line-through">$25.00</p>
                <p className="text-sm font-medium text-orange-600">Save 30%</p>
              </div>
              <button
                onClick={() => handlePurchase('team_pack')}
                disabled={purchaseMutation.isPending}
                className="w-full rounded-xl bg-gradient-to-r from-orange-500 to-red-500 py-3 font-semibold text-white transition-colors hover:from-orange-600 hover:to-red-600 disabled:opacity-50"
              >
                Get 25 Codes
              </button>
            </div>
          </div>
        </div>

        {/* How It Works */}
        <div className="my-16 rounded-3xl border bg-white p-8 shadow-lg">
          <h2 className="mb-8 text-center text-2xl font-bold text-gray-900">
            How Interview Codes Work
          </h2>
          <div className="grid gap-6 md:grid-cols-4">
            <div className="text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-blue-100">
                <span className="text-2xl">1️⃣</span>
              </div>
              <h3 className="mb-2 font-semibold text-gray-900">
                Purchase Codes
              </h3>
              <p className="text-sm text-gray-600">
                Buy a pack and receive unique interview codes
              </p>
            </div>
            <div className="text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
                <span className="text-2xl">2️⃣</span>
              </div>
              <h3 className="mb-2 font-semibold text-gray-900">Use or Share</h3>
              <p className="text-sm text-gray-600">
                Use codes yourself or gift them to friends
              </p>
            </div>
            <div className="text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-purple-100">
                <span className="text-2xl">3️⃣</span>
              </div>
              <h3 className="mb-2 font-semibold text-gray-900">
                Start Interview
              </h3>
              <p className="text-sm text-gray-600">
                Enter a code to begin your 15-min session
              </p>
            </div>
            <div className="text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-amber-100">
                <span className="text-2xl">4️⃣</span>
              </div>
              <h3 className="mb-2 font-semibold text-gray-900">Get Feedback</h3>
              <p className="text-sm text-gray-600">
                Receive detailed AI feedback and score
              </p>
            </div>
          </div>
        </div>

        {/* FAQ */}
        <div className="mt-16">
          <h2 className="mb-8 text-center text-2xl font-bold text-gray-900">
            Frequently Asked Questions
          </h2>
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-xl border bg-white p-6 shadow-sm">
              <h3 className="mb-2 font-semibold text-gray-900">
                How do voucher codes work?
              </h3>
              <p className="text-gray-600">
                Each code (like INT-ABC12-XY7K) gives you one 15-minute
                interview session. Enter the code when starting an interview and
                it's automatically redeemed.
              </p>
            </div>
            <div className="rounded-xl border bg-white p-6 shadow-sm">
              <h3 className="mb-2 font-semibold text-gray-900">
                Can I share codes with friends?
              </h3>
              <p className="text-gray-600">
                Yes! You can gift any unused code to a friend. Just share the
                code or use the gift feature in your profile to send it via
                email.
              </p>
            </div>
            <div className="rounded-xl border bg-white p-6 shadow-sm">
              <h3 className="mb-2 font-semibold text-gray-900">
                Do codes expire?
              </h3>
              <p className="text-gray-600">
                No! Interview codes never expire. Use them whenever you're ready
                to practice.
              </p>
            </div>
            <div className="rounded-xl border bg-white p-6 shadow-sm">
              <h3 className="mb-2 font-semibold text-gray-900">
                What if I don't finish in 15 minutes?
              </h3>
              <p className="text-gray-600">
                Each code gives you a full 15-minute session. You'll receive
                feedback based on what you completed. You can always use another
                code for more practice.
              </p>
            </div>
            <div className="rounded-xl border bg-white p-6 shadow-sm">
              <h3 className="mb-2 font-semibold text-gray-900">
                What payment methods do you accept?
              </h3>
              <p className="text-gray-600">
                We accept all major credit cards through Stripe. Your payment
                info is secure and never stored on our servers.
              </p>
            </div>
            <div className="rounded-xl border bg-white p-6 shadow-sm">
              <h3 className="mb-2 font-semibold text-gray-900">
                Is there a refund policy?
              </h3>
              <p className="text-gray-600">
                Unused codes can be refunded within 30 days of purchase. Contact
                support and we'll help you out.
              </p>
            </div>
          </div>
        </div>

        {/* Trust Badges */}
        <div className="mt-12 flex flex-wrap justify-center gap-6 text-sm text-gray-500">
          <div className="flex items-center gap-2">
            <span>🔒</span>
            <span>Secure Payments via Stripe</span>
          </div>
          <div className="flex items-center gap-2">
            <span>💯</span>
            <span>100% Satisfaction Guarantee</span>
          </div>
          <div className="flex items-center gap-2">
            <span>📧</span>
            <span>24/7 Email Support</span>
          </div>
        </div>

        {/* CTA */}
        <div className="mt-16 text-center">
          <h2 className="mb-4 text-2xl font-bold text-gray-900">
            Ready to ace your next interview?
          </h2>
          {userId ? (
            <Link
              href="/mock-interview"
              className="inline-block rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-8 py-4 text-lg font-semibold text-white transition-all hover:from-blue-700 hover:to-purple-700"
            >
              🚀 Start Practicing Now
            </Link>
          ) : (
            <Link
              href="/auth/register"
              className="inline-block rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-8 py-4 text-lg font-semibold text-white transition-all hover:from-blue-700 hover:to-purple-700"
            >
              🎁 Get Started Free
            </Link>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-16 border-t bg-gray-50 py-8">
        <div className="mx-auto max-w-5xl px-4 text-center text-gray-600">
          <p>© 2026 InterviewAI. Practice smarter, interview better.</p>
        </div>
      </footer>
    </div>
  );
}

export default function PricingPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-blue-600"></div>
        </div>
      }
    >
      <PricingContent />
    </Suspense>
  );
}
