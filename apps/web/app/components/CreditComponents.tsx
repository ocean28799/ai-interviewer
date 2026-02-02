'use client';

import { trpc } from '../lib/trpc';
import Link from 'next/link';

export function CreditsBanner({ userId }: { userId: string }) {
  const { data: balance } = trpc.credits.getBalance.useQuery({
    userId,
  });

  if (!balance) return null;

  const isLowOnCredits = balance.credits <= 1;
  const isOutOfCredits = balance.credits <= 0 && !balance.dailyFreeAvailable;

  if (!isLowOnCredits && !balance.dailyFreeAvailable) return null;

  // If daily free is available, show a friendly message
  if (balance.dailyFreeAvailable) {
    return (
      <div className="mb-6 rounded-xl border border-green-200 bg-green-50 p-4">
        <div className="flex items-center gap-3">
          <span className="text-2xl">🎉</span>
          <div className="flex-1">
            <h3 className="font-semibold text-green-900">
              Daily free interview available!
            </h3>
            <p className="text-sm text-green-700">
              You have 1 free 10-minute interview today - no payment needed!
            </p>
          </div>
          <Link
            href="/mock-interview"
            className="rounded-lg bg-green-600 px-4 py-2 font-medium text-white transition-colors hover:bg-green-700"
          >
            Start Free Interview
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`mb-6 rounded-xl border p-4 ${
        isOutOfCredits
          ? 'border-orange-200 bg-orange-50'
          : 'border-amber-200 bg-amber-50'
      }`}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="mb-1 flex items-center gap-2">
            <span className="text-xl">{isOutOfCredits ? '💳' : '⏰'}</span>
            <h3
              className={`font-semibold ${
                isOutOfCredits ? 'text-orange-900' : 'text-amber-900'
              }`}
            >
              {isOutOfCredits
                ? 'No Credits Remaining'
                : 'Running Low on Credits'}
            </h3>
          </div>
          <p
            className={`text-sm ${
              isOutOfCredits ? 'text-orange-700' : 'text-amber-700'
            }`}
          >
            {isOutOfCredits ? (
              <>
                🎉 Good news! Everything is free during our launch. Start a new
                interview anytime!
              </>
            ) : (
              <>
                You have {balance.credits} credit
                {balance.credits !== 1 ? 's' : ''} remaining (
                {balance.minutesAvailable} minutes of interview time).
              </>
            )}
          </p>
        </div>
        <Link
          href="/mock-interview"
          className={`ml-4 whitespace-nowrap rounded-lg px-4 py-2 font-medium transition-colors ${
            isOutOfCredits
              ? 'bg-green-600 text-white hover:bg-green-700'
              : 'bg-amber-600 text-white hover:bg-amber-700'
          }`}
        >
          {isOutOfCredits ? 'Start Free' : 'Start Interview'}
        </Link>
      </div>
    </div>
  );
}

export function CreditsDisplay({ userId }: { userId: string }) {
  const { data: balance, isLoading } = trpc.credits.getBalance.useQuery({
    userId,
  });

  if (isLoading) {
    return (
      <div className="flex animate-pulse items-center gap-2 rounded-full bg-gray-100 px-3 py-1.5">
        <div className="h-4 w-4 rounded-full bg-gray-300"></div>
        <div className="h-4 w-16 rounded bg-gray-300"></div>
      </div>
    );
  }

  if (!balance) return null;

  return (
    <div className="flex items-center gap-2 rounded-full border border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50 px-3 py-1.5">
      <span className="text-amber-600">💰</span>
      <span className="text-sm font-medium text-amber-800">
        {balance.credits} credit{balance.credits !== 1 ? 's' : ''}
      </span>
      {balance.dailyFreeAvailable && (
        <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs text-green-700">
          +10min free today
        </span>
      )}
    </div>
  );
}

export function QuickPurchaseButton({ userId }: { userId: string }) {
  const utils = trpc.useUtils();
  const { mutate: createCheckout, isPending } =
    trpc.payment.createCreditCheckout.useMutation({
      onSuccess: (data) => {
        if (data.devMode) {
          // In dev mode, credits are added immediately
          utils.credits.getBalance.invalidate({ userId });
          alert(`✅ Dev mode: ${data.creditsAdded} credits added!`);
        } else if (data.checkoutUrl) {
          window.location.href = data.checkoutUrl;
        }
      },
    });

  return (
    <button
      onClick={() =>
        createCheckout({
          packageId: 'five_pack',
          userId,
          email: 'user@example.com',
        })
      }
      disabled={isPending}
      className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-2 font-medium text-white transition-all hover:from-amber-600 hover:to-orange-600 disabled:opacity-50"
    >
      {isPending ? (
        <>
          <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24">
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
              fill="none"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
          Processing...
        </>
      ) : (
        <>
          <span>🎁</span>
          Buy 5 Credits - $4.50
        </>
      )}
    </button>
  );
}
