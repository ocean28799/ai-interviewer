import { z } from 'zod';
import { publicProcedure, router } from '../trpc';
import { TRPCError } from '@trpc/server';

// ==========================================
// VOUCHER CODE UTILITIES
// ==========================================

// Characters that are easy to read and type (no ambiguous chars like 0/O, 1/I/l)
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/**
 * Generate a unique voucher code
 * Format: INT-XXXXX-YYYY where XXXXX is random and YYYY is checksum
 */
function generateVoucherCode(): string {
  const random = Array.from(
    { length: 5 },
    () => CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]
  ).join('');

  const checksum = computeChecksum(random);
  return `INT-${random}-${checksum}`;
}

/**
 * Compute a simple checksum for code validation
 */
function computeChecksum(str: string): string {
  const sum = str.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return Array.from(
    { length: 4 },
    (_, i) => CODE_CHARS[(sum + i * 7) % CODE_CHARS.length]
  ).join('');
}

/**
 * Validate voucher code format
 */
function isValidCodeFormat(code: string): boolean {
  const pattern = /^INT-[A-Z2-9]{5}-[A-Z2-9]{4}$/;
  if (!pattern.test(code)) return false;

  // Verify checksum
  const parts = code.split('-');
  if (parts.length !== 3) return false;

  const random = parts[1];
  const providedChecksum = parts[2];
  const computedChecksum = computeChecksum(random);

  return providedChecksum === computedChecksum;
}

// Helper to check if daily free is available
function isDailyFreeAvailable(lastFreeUsage: Date | null): boolean {
  if (!lastFreeUsage) return true;
  const now = new Date();
  const lastUsage = new Date(lastFreeUsage);
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return lastUsage < todayStart;
}

// Hours until daily reset
function hoursUntilReset(): number {
  const now = new Date();
  const tomorrow = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + 1
  );
  return Math.ceil((tomorrow.getTime() - now.getTime()) / (1000 * 60 * 60));
}

// ==========================================
// VOUCHER PACKAGES
// ==========================================

export const VOUCHER_PACKAGES = {
  single: {
    id: 'single',
    name: 'Single Interview',
    quantity: 1,
    price: 100, // $1.00 in cents
    displayPrice: '$1.00',
    perCodePrice: '$1.00',
    description: '1 mock interview (15 minutes)',
  },
  starter_pack: {
    id: 'starter_pack',
    name: 'Starter Pack',
    quantity: 5,
    price: 450, // $4.50 in cents
    displayPrice: '$4.50',
    perCodePrice: '$0.90',
    description: '5 mock interviews (75 minutes total)',
    savings: '10% off',
    popular: true,
  },
  pro_pack: {
    id: 'pro_pack',
    name: 'Pro Pack',
    quantity: 10,
    price: 800, // $8.00 in cents
    displayPrice: '$8.00',
    perCodePrice: '$0.80',
    description: '10 mock interviews (150 minutes total)',
    savings: '20% off',
  },
  team_pack: {
    id: 'team_pack',
    name: 'Team Pack',
    quantity: 25,
    price: 1750, // $17.50 in cents
    displayPrice: '$17.50',
    perCodePrice: '$0.70',
    description: '25 mock interviews (375 minutes total)',
    savings: '30% off',
    bestValue: true,
  },
} as const;

export type VoucherPackageId = keyof typeof VOUCHER_PACKAGES;

// ==========================================
// VOUCHER ROUTER
// ==========================================

export const voucherRouter = router({
  // Get available voucher packages
  getPackages: publicProcedure.query(() => {
    return Object.values(VOUCHER_PACKAGES);
  }),

  // Get user's voucher codes
  getMyCodes: publicProcedure
    .input(z.object({ userId: z.string() }))
    .query(async ({ ctx, input }) => {
      const codes = await ctx.prisma.voucherCode.findMany({
        where: { ownerId: input.userId },
        orderBy: [{ status: 'asc' }, { createdAt: 'desc' }],
        include: {
          usedForSession: {
            select: {
              id: true,
              type: true,
              targetRole: true,
              score: true,
              completedAt: true,
            },
          },
        },
      });

      // Get user's daily free status
      const user = await ctx.prisma.user.findUnique({
        where: { id: input.userId },
        select: { lastFreeUsage: true },
      });

      const dailyFreeAvailable = isDailyFreeAvailable(
        user?.lastFreeUsage ?? null
      );

      return {
        codes,
        summary: {
          total: codes.length,
          active: codes.filter((c) => c.status === 'ACTIVE').length,
          gifted: codes.filter((c) => c.status === 'GIFTED').length,
          used: codes.filter((c) => c.status === 'USED').length,
          expired: codes.filter((c) => c.status === 'EXPIRED').length,
        },
        dailyFree: {
          available: dailyFreeAvailable,
          hoursUntilReset: dailyFreeAvailable ? 0 : hoursUntilReset(),
        },
      };
    }),

  // Validate a voucher code (check if it's valid and available)
  validateCode: publicProcedure
    .input(z.object({ code: z.string() }))
    .query(async ({ ctx, input }) => {
      const normalizedCode = input.code.toUpperCase().trim();

      // Check format
      if (!isValidCodeFormat(normalizedCode)) {
        return {
          valid: false,
          reason: 'Invalid code format',
        };
      }

      // Check if code exists
      const voucher = await ctx.prisma.voucherCode.findUnique({
        where: { code: normalizedCode },
        include: {
          owner: { select: { name: true, email: true } },
        },
      });

      if (!voucher) {
        return {
          valid: false,
          reason: 'Code not found',
        };
      }

      if (voucher.status === 'USED') {
        return {
          valid: false,
          reason: 'This code has already been used',
          usedAt: voucher.usedAt,
        };
      }

      if (voucher.status === 'EXPIRED') {
        return {
          valid: false,
          reason: 'This code has expired',
        };
      }

      if (voucher.status === 'REVOKED') {
        return {
          valid: false,
          reason: 'This code has been revoked',
        };
      }

      if (voucher.expiresAt && new Date(voucher.expiresAt) < new Date()) {
        // Update status to expired
        await ctx.prisma.voucherCode.update({
          where: { id: voucher.id },
          data: { status: 'EXPIRED' },
        });
        return {
          valid: false,
          reason: 'This code has expired',
        };
      }

      return {
        valid: true,
        code: voucher.code,
        minutesValue: voucher.minutesValue,
        ownerName: voucher.owner?.name,
      };
    }),

  // Redeem a voucher code to start an interview
  redeemCode: publicProcedure
    .input(
      z.object({
        code: z.string(),
        userId: z.string(),
        interviewType: z.string(),
        targetRole: z.string().optional(),
        targetCompany: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const normalizedCode = input.code.toUpperCase().trim();

      // Validate format
      if (!isValidCodeFormat(normalizedCode)) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Invalid voucher code format',
        });
      }

      // Find the voucher
      const voucher = await ctx.prisma.voucherCode.findUnique({
        where: { code: normalizedCode },
      });

      if (!voucher) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Voucher code not found',
        });
      }

      if (voucher.status !== 'ACTIVE') {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: `This code is ${voucher.status.toLowerCase()}`,
        });
      }

      // Check expiry
      if (voucher.expiresAt && new Date(voucher.expiresAt) < new Date()) {
        await ctx.prisma.voucherCode.update({
          where: { id: voucher.id },
          data: { status: 'EXPIRED' },
        });
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'This voucher code has expired',
        });
      }

      // Get user
      const user = await ctx.prisma.user.findUnique({
        where: { id: input.userId },
      });

      if (!user) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'User not found',
        });
      }

      // Create interview session and mark voucher as used
      const [session, _] = await ctx.prisma.$transaction([
        ctx.prisma.interviewSession.create({
          data: {
            type: input.interviewType,
            targetRole: input.targetRole,
            targetCompany: input.targetCompany,
            minutesPurchased: voucher.minutesValue,
            email: user.email,
            userId: input.userId,
            isDailyFree: false,
            voucherCodeId: voucher.id,
            status: 'READY',
          },
        }),
        ctx.prisma.voucherCode.update({
          where: { id: voucher.id },
          data: {
            status: 'USED',
            usedAt: new Date(),
          },
        }),
      ]);

      return {
        success: true,
        session,
        minutesGranted: voucher.minutesValue,
      };
    }),

  // Gift a voucher code to someone else
  giftCode: publicProcedure
    .input(
      z.object({
        codeId: z.string(),
        fromUserId: z.string(),
        toEmail: z.string().email(),
        message: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Find the voucher
      const voucher = await ctx.prisma.voucherCode.findUnique({
        where: { id: input.codeId },
        include: { owner: true },
      });

      if (!voucher) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Voucher code not found',
        });
      }

      // Verify ownership
      if (voucher.ownerId !== input.fromUserId) {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: 'You can only gift codes you own',
        });
      }

      if (voucher.status !== 'ACTIVE') {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'This code cannot be gifted (already used or expired)',
        });
      }

      // Find or note the recipient
      const recipient = await ctx.prisma.user.findUnique({
        where: { email: input.toEmail },
      });

      // Update the voucher
      const updatedVoucher = await ctx.prisma.voucherCode.update({
        where: { id: input.codeId },
        data: {
          ownerId: recipient?.id ?? null, // If recipient has account, transfer ownership
          giftedAt: new Date(),
          giftedToEmail: input.toEmail,
          giftMessage: input.message,
        },
      });

      // TODO: Send email notification to recipient
      // This would be done via an email service like SendGrid, Resend, etc.

      return {
        success: true,
        code: updatedVoucher.code,
        giftedTo: input.toEmail,
        recipientHasAccount: !!recipient,
      };
    }),

  // Claim a gifted code (when recipient creates account or logs in)
  claimGiftedCodes: publicProcedure
    .input(z.object({ userId: z.string(), email: z.string().email() }))
    .mutation(async ({ ctx, input }) => {
      // Find all codes gifted to this email that aren't owned yet
      const giftedCodes = await ctx.prisma.voucherCode.findMany({
        where: {
          giftedToEmail: input.email,
          ownerId: null,
          status: 'ACTIVE',
        },
      });

      if (giftedCodes.length === 0) {
        return { claimed: 0 };
      }

      // Transfer ownership
      await ctx.prisma.voucherCode.updateMany({
        where: {
          id: { in: giftedCodes.map((c) => c.id) },
        },
        data: {
          ownerId: input.userId,
        },
      });

      return {
        claimed: giftedCodes.length,
        codes: giftedCodes.map((c) => c.code),
      };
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
      const purchases = await ctx.prisma.voucherPurchase.findMany({
        where: { userId: input.userId },
        orderBy: { createdAt: 'desc' },
        take: input.limit,
        include: {
          codes: {
            select: {
              id: true,
              code: true,
              status: true,
              usedAt: true,
            },
          },
        },
      });

      return purchases.map((p) => ({
        ...p,
        packageInfo: VOUCHER_PACKAGES[p.packageType as VoucherPackageId],
      }));
    }),

  // Admin: Generate codes for a purchase (internal use)
  generateCodesForPurchase: publicProcedure
    .input(
      z.object({
        purchaseId: z.string(),
        userId: z.string(),
        quantity: z.number().min(1).max(100),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const codes: string[] = [];
      const codeData: Array<{
        code: string;
        purchasedById: string;
        ownerId: string;
        purchaseId: string;
        status: string;
        minutesValue: number;
      }> = [];

      // Generate unique codes
      for (let i = 0; i < input.quantity; i++) {
        let code: string;
        let attempts = 0;

        // Ensure uniqueness (retry if collision)
        do {
          code = generateVoucherCode();
          attempts++;
        } while (
          attempts < 10 &&
          (await ctx.prisma.voucherCode.findUnique({ where: { code } }))
        );

        if (attempts >= 10) {
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Failed to generate unique voucher codes',
          });
        }

        codes.push(code);
        codeData.push({
          code,
          purchasedById: input.userId,
          ownerId: input.userId,
          purchaseId: input.purchaseId,
          status: 'ACTIVE',
          minutesValue: 15,
        });
      }

      // Batch create all codes
      await ctx.prisma.voucherCode.createMany({
        data: codeData,
      });

      return { codes };
    }),

  // Get user's balance summary (for quick display)
  getBalance: publicProcedure
    .input(z.object({ userId: z.string() }))
    .query(async ({ ctx, input }) => {
      const user = await ctx.prisma.user.findUnique({
        where: { id: input.userId },
        select: { lastFreeUsage: true },
      });

      if (!user) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'User not found',
        });
      }

      // Count active voucher codes
      const activeCodesCount = await ctx.prisma.voucherCode.count({
        where: {
          ownerId: input.userId,
          status: 'ACTIVE',
        },
      });

      const dailyFreeAvailable = isDailyFreeAvailable(user.lastFreeUsage);

      return {
        voucherCodes: activeCodesCount,
        dailyFreeAvailable,
        hoursUntilReset: dailyFreeAvailable ? 0 : hoursUntilReset(),
        totalInterviewsAvailable:
          activeCodesCount + (dailyFreeAvailable ? 1 : 0),
        minutesAvailable: activeCodesCount * 15 + (dailyFreeAvailable ? 15 : 0),
      };
    }),
});
