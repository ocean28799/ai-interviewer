import { db as prisma } from '@db'

export type SubscriptionPlan = 'FREE' | 'PRO' | 'ENTERPRISE'

export interface SubscriptionLimits {
  monthlyMinutes: number
  resumeAnalysis: boolean
  pdfReports: boolean
  prioritySupport: boolean
  advancedMetrics: boolean
}

export const PLAN_LIMITS: Record<SubscriptionPlan, SubscriptionLimits> = {
  FREE: {
    monthlyMinutes: 30,
    resumeAnalysis: false,
    pdfReports: false,
    prioritySupport: false,
    advancedMetrics: false,
  },
  PRO: {
    monthlyMinutes: 300,
    resumeAnalysis: true,
    pdfReports: true,
    prioritySupport: false,
    advancedMetrics: true,
  },
  ENTERPRISE: {
    monthlyMinutes: 1000,
    resumeAnalysis: true,
    pdfReports: true,
    prioritySupport: true,
    advancedMetrics: true,
  },
}

export async function checkFeatureAccess(
  userId: string,
  feature: keyof SubscriptionLimits
): Promise<{ hasAccess: boolean; reason?: string }> {
  const subscription = await prisma.subscription.findUnique({
    where: { userId },
  })

  if (!subscription) {
    return { hasAccess: false, reason: 'No subscription found' }
  }

  if (subscription.status !== 'active') {
    return { hasAccess: false, reason: 'Subscription not active' }
  }

  const plan = subscription.plan as SubscriptionPlan
  const limits = PLAN_LIMITS[plan]

  if (feature === 'monthlyMinutes') {
    const minutesAvailable = limits.monthlyMinutes - subscription.minutesUsed
    return {
      hasAccess: minutesAvailable > 0,
      reason:
        minutesAvailable > 0
          ? undefined
          : 'Monthly minutes limit reached',
    }
  }

  const hasAccess = limits[feature]
  return {
    hasAccess,
    reason: hasAccess ? undefined : `Feature requires ${plan === 'FREE' ? 'PRO' : 'ENTERPRISE'} plan`,
  }
}

export async function checkMinutesAvailable(
  userId: string,
  minutesNeeded: number
): Promise<{ available: boolean; minutesLeft: number; reason?: string }> {
  const subscription = await prisma.subscription.findUnique({
    where: { userId },
  })

  if (!subscription) {
    return {
      available: false,
      minutesLeft: 0,
      reason: 'No subscription found',
    }
  }

  if (subscription.status !== 'active') {
    return {
      available: false,
      minutesLeft: 0,
      reason: 'Subscription not active',
    }
  }

  const plan = subscription.plan as SubscriptionPlan
  const limits = PLAN_LIMITS[plan]
  const minutesLeft = limits.monthlyMinutes - subscription.minutesUsed

  return {
    available: minutesLeft >= minutesNeeded,
    minutesLeft,
    reason:
      minutesLeft >= minutesNeeded
        ? undefined
        : `Not enough minutes. Need ${minutesNeeded}, have ${minutesLeft}`,
  }
}

export async function requireFeatureAccess(
  userId: string,
  feature: keyof SubscriptionLimits
): Promise<void> {
  const { hasAccess, reason } = await checkFeatureAccess(userId, feature)

  if (!hasAccess) {
    throw new Error(reason || 'Access denied')
  }
}

export async function deductMinutes(
  userId: string,
  minutes: number
): Promise<void> {
  await prisma.subscription.update({
    where: { userId },
    data: {
      minutesUsed: {
        increment: minutes,
      },
    },
  })
}

// Helper to check if user can upgrade
export async function getUpgradeRecommendation(
  userId: string
): Promise<{
  shouldUpgrade: boolean
  currentPlan: SubscriptionPlan
  recommendedPlan?: SubscriptionPlan
  reason?: string
}> {
  const subscription = await prisma.subscription.findUnique({
    where: { userId },
  })

  if (!subscription) {
    return {
      shouldUpgrade: true,
      currentPlan: 'FREE',
      recommendedPlan: 'PRO',
      reason: 'No subscription found',
    }
  }

  const plan = subscription.plan as SubscriptionPlan
  const limits = PLAN_LIMITS[plan]
  const usagePercent =
    (subscription.minutesUsed / limits.monthlyMinutes) * 100

  if (plan === 'FREE' && usagePercent > 80) {
    return {
      shouldUpgrade: true,
      currentPlan: plan,
      recommendedPlan: 'PRO',
      reason: 'Running low on free minutes',
    }
  }

  if (plan === 'PRO' && usagePercent > 90) {
    return {
      shouldUpgrade: true,
      currentPlan: plan,
      recommendedPlan: 'ENTERPRISE',
      reason: 'High usage detected',
    }
  }

  return {
    shouldUpgrade: false,
    currentPlan: plan,
  }
}
