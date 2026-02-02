import { z } from 'zod';
import { router, publicProcedure } from '../trpc';
import Stripe from 'stripe';

// Only initialize Stripe if not in DEV_MODE
let stripe: Stripe | null = null;
if (process.env.DEV_MODE !== 'true') {
  if (!process.env.STRIPE_SECRET_KEY) {
    console.error(
      '⚠️ STRIPE_SECRET_KEY not set. Payment will not work in production mode.'
    );
  } else {
    stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: '2023-10-16',
    });
  }
}

const PRICING = {
  15: 100, // $1.00
  30: 200, // $2.00
  60: 350, // $3.50
} as const;

type Minutes = keyof typeof PRICING;

export const paymentRouter = router({
  // Create Stripe checkout session for interview payment
  createCheckout: publicProcedure
    .input(
      z.object({
        minutes: z.enum(['15', '30', '60']),
        interviewType: z.string(),
        targetRole: z.string().optional(),
        targetCompany: z.string().optional(),
        email: z.string().email().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const mins = parseInt(input.minutes) as Minutes;
      const amount = PRICING[mins];

      console.log('🔍 Payment createCheckout called');
      console.log('  DEV_MODE:', process.env.DEV_MODE);
      console.log('  DEV_MODE === "true":', process.env.DEV_MODE === 'true');

      // DEV MODE: Bypass payment and mark as PAID immediately
      if (process.env.DEV_MODE === 'true') {
        console.log('✅ DEV MODE: Bypassing payment, creating PAID session');

        // Generate unique paymentId for each dev session to avoid constraint violation
        const devPaymentId = `dev-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;

        const session = await ctx.prisma.interviewSession.create({
          data: {
            type: input.interviewType,
            targetRole: input.targetRole,
            targetCompany: input.targetCompany,
            minutesPurchased: mins,
            email: input.email,
            status: 'PAID',
            paymentId: devPaymentId,
          },
        });

        await ctx.prisma.payment.create({
          data: {
            amount,
            minutesPurchased: mins,
            sessionToken: session.sessionToken,
            email: input.email,
            status: 'succeeded',
            stripePaymentIntentId: devPaymentId,
          },
        });

        return {
          checkoutUrl: null,
          sessionToken: session.sessionToken,
          interviewId: session.id,
          devMode: true,
        };
      }

      // Production mode: Require Stripe
      if (!stripe) {
        throw new Error(
          'Payment system not configured. Please contact support.'
        );
      }

      // Create interview session first (pending payment)
      const session = await ctx.prisma.interviewSession.create({
        data: {
          type: input.interviewType,
          targetRole: input.targetRole,
          targetCompany: input.targetCompany,
          minutesPurchased: mins,
          email: input.email,
          status: 'PENDING_PAYMENT',
        },
      });

      // Create Stripe checkout session
      const checkoutSession = await stripe.checkout.sessions.create({
        mode: 'payment',
        payment_method_types: ['card'],
        line_items: [
          {
            price_data: {
              currency: 'usd',
              product_data: {
                name: `AI Mock Interview - ${mins} minutes`,
                description: `Practice ${input.interviewType.toLowerCase()} interview questions with AI`,
              },
              unit_amount: amount,
            },
            quantity: 1,
          },
        ],
        success_url: `${process.env.NEXT_PUBLIC_APP_URL}/mock-interview/${session.id}?payment=success`,
        cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/mock-interview?payment=cancelled`,
        metadata: {
          sessionToken: session.sessionToken,
          interviewId: session.id,
          minutes: mins.toString(),
        },
        customer_email: input.email,
      });

      // Save payment record
      await ctx.prisma.payment.create({
        data: {
          amount,
          minutesPurchased: mins,
          stripeSessionId: checkoutSession.id,
          sessionToken: session.sessionToken,
          email: input.email,
        },
      });

      return {
        checkoutUrl: checkoutSession.url,
        sessionToken: session.sessionToken,
        interviewId: session.id,
      };
    }),

  // Verify payment status for an interview
  verifyPayment: publicProcedure
    .input(z.object({ interviewId: z.string() }))
    .query(async ({ ctx, input }) => {
      const session = await ctx.prisma.interviewSession.findUnique({
        where: { id: input.interviewId },
      });

      // DEV MODE: Always return paid=true
      if (process.env.DEV_MODE === 'true') {
        return {
          paid: true,
          session,
          devMode: true,
        };
      }

      return {
        paid: session?.status !== 'PENDING_PAYMENT',
        session,
      };
    }),

  // Create checkout for adding more time to existing session
  addTime: publicProcedure
    .input(
      z.object({
        interviewId: z.string(),
        minutes: z.enum(['15', '30', '60']),
        email: z.string().email().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const mins = parseInt(input.minutes) as Minutes;
      const amount = PRICING[mins];

      // Find existing session
      const existingSession = await ctx.prisma.interviewSession.findUnique({
        where: { id: input.interviewId },
      });

      if (!existingSession) {
        throw new Error('Interview session not found');
      }

      // DEV MODE: Bypass payment and add time immediately
      if (process.env.DEV_MODE === 'true') {
        const currentExpiry = existingSession.expiresAt
          ? new Date(existingSession.expiresAt)
          : new Date();

        const newExpiry = new Date(currentExpiry.getTime() + mins * 60000);
        const devPaymentId = `dev-addtime-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;

        await ctx.prisma.interviewSession.update({
          where: { id: input.interviewId },
          data: {
            minutesPurchased: existingSession.minutesPurchased + mins,
            expiresAt: newExpiry,
          },
        });

        await ctx.prisma.payment.create({
          data: {
            amount,
            minutesPurchased: mins,
            sessionToken: existingSession.sessionToken,
            email: input.email || existingSession.email,
            status: 'succeeded',
            stripePaymentIntentId: devPaymentId,
          },
        });

        return {
          checkoutUrl: null,
          devMode: true,
        };
      }

      // Production mode: Require Stripe
      if (!stripe) {
        throw new Error(
          'Payment system not configured. Please contact support.'
        );
      }

      // Create Stripe checkout for additional time
      const checkoutSession = await stripe.checkout.sessions.create({
        mode: 'payment',
        payment_method_types: ['card'],
        line_items: [
          {
            price_data: {
              currency: 'usd',
              product_data: {
                name: `Add ${mins} minutes to Interview`,
                description: 'Additional interview practice time',
              },
              unit_amount: amount,
            },
            quantity: 1,
          },
        ],
        success_url: `${process.env.NEXT_PUBLIC_APP_URL}/mock-interview/${input.interviewId}?time_added=success`,
        cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/mock-interview/${input.interviewId}`,
        metadata: {
          sessionToken: existingSession.sessionToken,
          interviewId: input.interviewId,
          minutes: mins.toString(),
          isAddTime: 'true',
        },
        customer_email: input.email || existingSession.email || undefined,
      });

      // Save payment record
      await ctx.prisma.payment.create({
        data: {
          amount,
          minutesPurchased: mins,
          stripeSessionId: checkoutSession.id,
          sessionToken: existingSession.sessionToken,
          email: input.email || existingSession.email,
        },
      });

      return {
        checkoutUrl: checkoutSession.url,
      };
    }),

  // Get pricing info
  getPricing: publicProcedure.query(() => {
    return {
      options: [
        { minutes: 15, price: 100, display: '$1.00' },
        { minutes: 30, price: 200, display: '$2.00' },
        { minutes: 60, price: 350, display: '$3.50' },
      ],
    };
  }),

  // Create checkout for credit package purchase (legacy - keeping for backward compatibility)
  createCreditCheckout: publicProcedure
    .input(
      z.object({
        packageId: z.enum(['single', 'five_pack', 'ten_pack']),
        userId: z.string(),
        email: z.string().email(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const CREDIT_PACKAGES = {
        single: {
          name: '1 Credit',
          credits: 1,
          price: 100,
          description: '15 minutes of interview time',
        },
        five_pack: {
          name: '5 Credits',
          credits: 5,
          price: 450,
          description: '75 minutes of interview time',
        },
        ten_pack: {
          name: '10 Credits',
          credits: 10,
          price: 800,
          description: '150 minutes of interview time',
        },
      };

      const package_ = CREDIT_PACKAGES[input.packageId];

      // DEV MODE: Bypass payment and add credits immediately
      if (process.env.DEV_MODE === 'true') {
        const devPaymentId = `dev-credits-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;

        const [purchase, user] = await ctx.prisma.$transaction([
          ctx.prisma.creditPurchase.create({
            data: {
              userId: input.userId,
              packageType: input.packageId,
              credits: package_.credits,
              amount: package_.price,
              stripePaymentIntentId: devPaymentId,
              status: 'succeeded',
            },
          }),
          ctx.prisma.user.update({
            where: { id: input.userId },
            data: {
              credits: { increment: package_.credits },
            },
          }),
        ]);

        return {
          checkoutUrl: null,
          creditsAdded: package_.credits,
          newBalance: user.credits,
          purchaseId: purchase.id,
          devMode: true,
        };
      }

      // Production mode: Require Stripe
      if (!stripe) {
        throw new Error(
          'Payment system not configured. Please contact support.'
        );
      }

      // Create Stripe checkout for credits
      const checkoutSession = await stripe.checkout.sessions.create({
        mode: 'payment',
        payment_method_types: ['card'],
        line_items: [
          {
            price_data: {
              currency: 'usd',
              product_data: {
                name: package_.name,
                description: package_.description,
              },
              unit_amount: package_.price,
            },
            quantity: 1,
          },
        ],
        success_url: `${process.env.NEXT_PUBLIC_APP_URL}/pricing?purchase=success&credits=${package_.credits}`,
        cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/pricing?purchase=cancelled`,
        metadata: {
          userId: input.userId,
          packageId: input.packageId,
          credits: package_.credits.toString(),
          type: 'credits',
        },
        customer_email: input.email,
      });

      // Create pending purchase record
      await ctx.prisma.creditPurchase.create({
        data: {
          userId: input.userId,
          packageType: input.packageId,
          credits: package_.credits,
          amount: package_.price,
          stripeSessionId: checkoutSession.id,
          status: 'pending',
        },
      });

      return {
        checkoutUrl: checkoutSession.url,
        sessionId: checkoutSession.id,
      };
    }),

  // ==========================================
  // NEW: VOUCHER CODE PURCHASES
  // ==========================================

  // Create checkout for voucher code purchase
  createVoucherCheckout: publicProcedure
    .input(
      z.object({
        packageId: z.enum(['single', 'starter_pack', 'pro_pack', 'team_pack']),
        userId: z.string(),
        email: z.string().email(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const VOUCHER_PACKAGES = {
        single: {
          name: 'Single Interview',
          quantity: 1,
          price: 100,
          description: '1 mock interview (15 minutes)',
        },
        starter_pack: {
          name: 'Starter Pack',
          quantity: 5,
          price: 450,
          description: '5 mock interviews (75 minutes total)',
        },
        pro_pack: {
          name: 'Pro Pack',
          quantity: 10,
          price: 800,
          description: '10 mock interviews (150 minutes total)',
        },
        team_pack: {
          name: 'Team Pack',
          quantity: 25,
          price: 1750,
          description: '25 mock interviews (375 minutes total)',
        },
      };

      const package_ = VOUCHER_PACKAGES[input.packageId];

      // Helper to generate voucher codes
      const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

      function computeChecksum(str: string): string {
        const sum = str
          .split('')
          .reduce((acc, char) => acc + char.charCodeAt(0), 0);
        return Array.from(
          { length: 4 },
          (_, i) => CODE_CHARS[(sum + i * 7) % CODE_CHARS.length]
        ).join('');
      }

      function generateVoucherCode(): string {
        const random = Array.from(
          { length: 5 },
          () => CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]
        ).join('');
        const checksum = computeChecksum(random);
        return `INT-${random}-${checksum}`;
      }

      // DEV MODE: Bypass payment and create vouchers immediately
      if (process.env.DEV_MODE === 'true') {
        const devPaymentId = `dev-voucher-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;

        // Create purchase record
        const purchase = await ctx.prisma.voucherPurchase.create({
          data: {
            userId: input.userId,
            packageType: input.packageId,
            quantity: package_.quantity,
            amount: package_.price,
            stripePaymentIntentId: devPaymentId,
            status: 'succeeded',
          },
        });

        // Generate voucher codes
        const codes: string[] = [];
        for (let i = 0; i < package_.quantity; i++) {
          let code: string;
          let attempts = 0;
          do {
            code = generateVoucherCode();
            attempts++;
            const exists = await ctx.prisma.voucherCode.findUnique({
              where: { code },
            });
            if (!exists) break;
          } while (attempts < 10);

          codes.push(code);

          await ctx.prisma.voucherCode.create({
            data: {
              code,
              purchasedById: input.userId,
              ownerId: input.userId,
              purchaseId: purchase.id,
              status: 'ACTIVE',
              minutesValue: 15,
            },
          });
        }

        return {
          checkoutUrl: null,
          codesGenerated: package_.quantity,
          codes,
          purchaseId: purchase.id,
          devMode: true,
        };
      }

      // Production mode: Require Stripe
      if (!stripe) {
        throw new Error(
          'Payment system not configured. Please contact support.'
        );
      }

      // Create Stripe checkout for vouchers
      const checkoutSession = await stripe.checkout.sessions.create({
        mode: 'payment',
        payment_method_types: ['card'],
        line_items: [
          {
            price_data: {
              currency: 'usd',
              product_data: {
                name: package_.name,
                description: package_.description,
              },
              unit_amount: package_.price,
            },
            quantity: 1,
          },
        ],
        success_url: `${process.env.NEXT_PUBLIC_APP_URL}/profile/codes?purchase=success&quantity=${package_.quantity}`,
        cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/pricing?purchase=cancelled`,
        metadata: {
          userId: input.userId,
          packageId: input.packageId,
          quantity: package_.quantity.toString(),
          type: 'voucher',
        },
        customer_email: input.email,
      });

      // Create pending purchase record
      await ctx.prisma.voucherPurchase.create({
        data: {
          userId: input.userId,
          packageType: input.packageId,
          quantity: package_.quantity,
          amount: package_.price,
          stripeSessionId: checkoutSession.id,
          status: 'pending',
        },
      });

      return {
        checkoutUrl: checkoutSession.url,
        sessionId: checkoutSession.id,
      };
    }),
});
