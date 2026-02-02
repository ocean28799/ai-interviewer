import { router, publicProcedure } from './trpc';
import { interviewRouter } from './routers/interview';
import { paymentRouter } from './routers/payment';
import { userRouter } from './routers/user';
import { creditsRouter } from './routers/credits';
import { resumeRouter } from './routers/resume';
import { voucherRouter } from './routers/voucher';
import { gamificationRouter } from './routers/gamification';

export const appRouter = router({
  // Health check endpoint
  health: publicProcedure.query(() => {
    return { status: 'ok', timestamp: new Date().toISOString() };
  }),

  // AI Mock Interview routes (simplified, no auth)
  interview: interviewRouter,
  payment: paymentRouter,
  user: userRouter,
  credits: creditsRouter,
  resume: resumeRouter,
  voucher: voucherRouter,
  gamification: gamificationRouter,
});

// Export type router type signature
export type AppRouter = typeof appRouter;
