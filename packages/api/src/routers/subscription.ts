import { z } from 'zod'
import { publicProcedure, router } from '../trpc'
import { TRPCError } from '@trpc/server'

export const subscriptionRouter = router({
  // Get subscription details
  getSubscription: publicProcedure
    .input(z.object({ userId: z.string() }))
    .query(async ({ ctx, input }) => {
      const subscription = await ctx.prisma.subscription.findUnique({
        where: { userId: input.userId },
      })

      if (!subscription) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Subscription not found',
        })
      }

      return subscription
    }),

  // Check if user can start interview
  canStartInterview: publicProcedure
    .input(
      z.object({
        userId: z.string(),
        minutes: z.number().min(1).max(120),
      })
    )
    .query(async ({ ctx, input }) => {
      const subscription = await ctx.prisma.subscription.findUnique({
        where: { userId: input.userId },
      })

      if (!subscription) {
        return { canStart: false, reason: 'No subscription found' }
      }

      if (subscription.status !== 'active') {
        return { canStart: false, reason: 'Subscription not active' }
      }

      const minutesAvailable =
        subscription.monthlyMinutes - subscription.minutesUsed

      if (minutesAvailable < input.minutes) {
        return {
          canStart: false,
          reason: `Not enough minutes. Available: ${minutesAvailable}, Required: ${input.minutes}`,
        }
      }

      return { canStart: true }
    }),

  // Update subscription plan (Stripe webhook will call this)
  updateSubscription: publicProcedure
    .input(
      z.object({
        userId: z.string(),
        plan: z.enum(['FREE', 'PRO', 'ENTERPRISE']),
        status: z.enum(['active', 'cancelled', 'past_due']),
        stripeSubId: z.string().optional(),
        currentPeriodEnd: z.date().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { userId, ...data } = input

      // Define minutes based on plan
      const planMinutes = {
        FREE: 30,
        PRO: 300, // 5 hours
        ENTERPRISE: 1000, // ~16 hours
      }

      return await ctx.prisma.subscription.upsert({
        where: { userId },
        update: {
          ...data,
          monthlyMinutes: planMinutes[input.plan],
        },
        create: {
          userId,
          ...data,
          monthlyMinutes: planMinutes[input.plan],
          minutesUsed: 0,
        },
      })
    }),

  // Track minutes used
  trackMinutesUsed: publicProcedure
    .input(
      z.object({
        userId: z.string(),
        minutes: z.number().min(0),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const subscription = await ctx.prisma.subscription.findUnique({
        where: { userId: input.userId },
      })

      if (!subscription) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Subscription not found',
        })
      }

      return await ctx.prisma.subscription.update({
        where: { userId: input.userId },
        data: {
          minutesUsed: {
            increment: input.minutes,
          },
        },
      })
    }),

  // Reset monthly usage (run this via cron job)
  resetMonthlyUsage: publicProcedure
    .input(z.object({ userId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      return await ctx.prisma.subscription.update({
        where: { userId: input.userId },
        data: {
          minutesUsed: 0,
        },
      })
    }),

  // Get usage stats
  getUsageStats: publicProcedure
    .input(z.object({ userId: z.string() }))
    .query(async ({ ctx, input }) => {
      const subscription = await ctx.prisma.subscription.findUnique({
        where: { userId: input.userId },
      })

      if (!subscription) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Subscription not found',
        })
      }

      const percentUsed =
        (subscription.minutesUsed / subscription.monthlyMinutes) * 100

      return {
        plan: subscription.plan,
        monthlyMinutes: subscription.monthlyMinutes,
        minutesUsed: subscription.minutesUsed,
        minutesRemaining: subscription.monthlyMinutes - subscription.minutesUsed,
        percentUsed: Math.round(percentUsed),
        status: subscription.status,
      }
    }),
})
