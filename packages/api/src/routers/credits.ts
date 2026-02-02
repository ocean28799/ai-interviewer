import { z } from 'zod'
import { publicProcedure, router } from '../trpc'
import { TRPCError } from '@trpc/server'

// Helper to check if daily free is available
function isDailyFreeAvailable(lastFreeUsage: Date | null): boolean {
  if (!lastFreeUsage) return true
  const now = new Date()
  const lastUsage = new Date(lastFreeUsage)
  // Reset at midnight UTC
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  return lastUsage < todayStart
}

// Hours until daily reset
function hoursUntilReset(): number {
  const now = new Date()
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
  return Math.ceil((tomorrow.getTime() - now.getTime()) / (1000 * 60 * 60))
}

// Credit packages (premium usage)
export const CREDIT_PACKAGES = {
  single: {
    id: 'single',
    name: '1 Credit',
    credits: 1,
    price: 100, // $1.00 in cents
    displayPrice: '$1.00',
    description: '15 minutes of interview time',
    perCreditPrice: '$1.00',
  },
  five_pack: {
    id: 'five_pack',
    name: '5 Credits',
    credits: 5,
    price: 450, // $4.50 in cents
    displayPrice: '$4.50',
    description: '75 minutes of interview time',
    perCreditPrice: '$0.90',
    savings: '10% off',
  },
  ten_pack: {
    id: 'ten_pack',
    name: '10 Credits',
    credits: 10,
    price: 800, // $8.00 in cents
    displayPrice: '$8.00',
    description: '150 minutes of interview time',
    perCreditPrice: '$0.80',
    savings: '20% off',
    popular: true,
  },
} as const

export type CreditPackageId = keyof typeof CREDIT_PACKAGES

export const creditsRouter = router({
  // Get available credit packages
  getPackages: publicProcedure.query(() => {
    return Object.values(CREDIT_PACKAGES)
  }),

  // Get user's credit balance and daily free status
  getBalance: publicProcedure
    .input(z.object({ userId: z.string() }))
    .query(async ({ ctx, input }) => {
      const user = await ctx.prisma.user.findUnique({
        where: { id: input.userId },
        select: {
          credits: true,
          lastFreeUsage: true,
        },
      })

      if (!user) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'User not found',
        })
      }

      const dailyFreeAvailable = isDailyFreeAvailable(user.lastFreeUsage)

      return {
        credits: user.credits,
        dailyFreeAvailable,
        hoursUntilReset: dailyFreeAvailable ? 0 : hoursUntilReset(),
        // Premium minutes + daily free (10 min)
        minutesAvailable: user.credits * 15 + (dailyFreeAvailable ? 10 : 0),
      }
    }),

  // Check if user can start an interview
  canStartInterview: publicProcedure
    .input(
      z.object({
        userId: z.string().optional(),
        minutes: z.number().min(1).max(120),
        useDailyFree: z.boolean().optional().default(false),
      })
    )
    .query(async ({ ctx, input }) => {
      // Guest user - no account (must login)
      if (!input.userId) {
        return {
          canStart: false,
          reason: 'Please sign in to start a mock interview',
          suggestLogin: true,
        }
      }

      const user = await ctx.prisma.user.findUnique({
        where: { id: input.userId },
      })

      if (!user) {
        return {
          canStart: false,
          reason: 'User not found',
          suggestLogin: true,
        }
      }

      const dailyFreeAvailable = isDailyFreeAvailable(user.lastFreeUsage)
      const creditsNeeded = Math.ceil(input.minutes / 15)

      // Check if using daily free (10 min max)
      if (input.useDailyFree && dailyFreeAvailable && input.minutes <= 10) {
        return {
          canStart: true,
          useDailyFree: true,
          creditsNeeded: 0,
        }
      }

      // Check if user has enough premium credits
      if (user.credits >= creditsNeeded) {
        return {
          canStart: true,
          useDailyFree: false,
          creditsNeeded,
        }
      }

      // Not enough credits
      return {
        canStart: false,
        reason: dailyFreeAvailable 
          ? 'Use your daily free interview (10 min) or buy credits for longer sessions'
          : `Not enough credits. You have ${user.credits} credits but need ${creditsNeeded}.`,
        currentCredits: user.credits,
        dailyFreeAvailable,
        needsCredits: creditsNeeded - user.credits,
      }
    }),

  // Use credits or daily free for an interview session
  useCredits: publicProcedure
    .input(
      z.object({
        userId: z.string(),
        sessionId: z.string(),
        minutes: z.number().min(1).max(120),
        useDailyFree: z.boolean().default(false),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const user = await ctx.prisma.user.findUnique({
        where: { id: input.userId },
      })

      if (!user) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'User not found',
        })
      }

      // Using daily free interview
      if (input.useDailyFree) {
        const dailyFreeAvailable = isDailyFreeAvailable(user.lastFreeUsage)
        
        if (!dailyFreeAvailable) {
          throw new TRPCError({
            code: 'BAD_REQUEST',
            message: 'Daily free interview already used today. Try again tomorrow!',
          })
        }

        if (input.minutes > 10) {
          throw new TRPCError({
            code: 'BAD_REQUEST',
            message: 'Daily free interview is limited to 10 minutes',
          })
        }

        // Mark daily free as used and update session
        await ctx.prisma.$transaction([
          ctx.prisma.user.update({
            where: { id: input.userId },
            data: { lastFreeUsage: new Date() },
          }),
          ctx.prisma.interviewSession.update({
            where: { id: input.sessionId },
            data: {
              isDailyFree: true,
              minutesPurchased: 10,
              status: 'READY',
            },
          }),
        ])

        return { success: true, creditsUsed: 0, isDailyFree: true }
      }

      // Using premium credits
      const creditsNeeded = Math.ceil(input.minutes / 15)

      if (user.credits < creditsNeeded) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: `Not enough credits. You have ${user.credits} but need ${creditsNeeded}.`,
        })
      }

      // Deduct credits and update session
      await ctx.prisma.$transaction([
        ctx.prisma.user.update({
          where: { id: input.userId },
          data: {
            credits: { decrement: creditsNeeded },
          },
        }),
        ctx.prisma.interviewSession.update({
          where: { id: input.sessionId },
          data: {
            creditsUsed: creditsNeeded,
            minutesPurchased: creditsNeeded * 15,
            status: 'READY',
          },
        }),
      ])

      return { success: true, creditsUsed: creditsNeeded, isDailyFree: false }
    }),

  // Add credits to user account (called after successful payment)
  addCredits: publicProcedure
    .input(
      z.object({
        userId: z.string(),
        packageId: z.enum(['single', 'five_pack', 'ten_pack']),
        stripeSessionId: z.string().optional(),
        stripePaymentIntentId: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const package_ = CREDIT_PACKAGES[input.packageId]

      // Create purchase record and add credits in transaction
      const [purchase, user] = await ctx.prisma.$transaction([
        ctx.prisma.creditPurchase.create({
          data: {
            userId: input.userId,
            packageType: input.packageId,
            credits: package_.credits,
            amount: package_.price,
            stripeSessionId: input.stripeSessionId,
            stripePaymentIntentId: input.stripePaymentIntentId,
            status: 'succeeded',
          },
        }),
        ctx.prisma.user.update({
          where: { id: input.userId },
          data: {
            credits: { increment: package_.credits },
          },
        }),
      ])

      return {
        success: true,
        creditsAdded: package_.credits,
        newBalance: user.credits,
        purchaseId: purchase.id,
      }
    }),

  // Get purchase history
  getPurchaseHistory: publicProcedure
    .input(
      z.object({
        userId: z.string(),
        limit: z.number().min(1).max(100).default(20),
      })
    )
    .query(async ({ ctx, input }) => {
      const purchases = await ctx.prisma.creditPurchase.findMany({
        where: { userId: input.userId },
        orderBy: { createdAt: 'desc' },
        take: input.limit,
      })

      return purchases.map((p) => ({
        ...p,
        packageInfo: CREDIT_PACKAGES[p.packageType as CreditPackageId],
      }))
    }),
})
