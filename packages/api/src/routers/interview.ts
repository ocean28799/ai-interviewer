import { z } from 'zod';
import { router, publicProcedure } from '../trpc';
import {
  generateInterviewResponse,
  generateInterviewFeedback,
  generateAnswerSuggestion,
  evaluateAnswer,
  getQuickPracticePrompt,
  QUICK_PRACTICE_QUESTIONS,
  type InterviewResponseWithScore,
} from '../lib/ai';
import { generateInterviewReportPDF } from '../lib/pdf';
import { Prisma } from '@prisma/client';

const InterviewTypeEnum = z.enum([
  'BEHAVIORAL',
  'TECHNICAL',
  'CASE_STUDY',
  'GENERAL',
]);

const DifficultyEnum = z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED']);

// Message type for conversation
interface ConversationMessage {
  role: 'ai' | 'user';
  content: string;
  timestamp: string;
  quickScore?: {
    score: number;
    feedback: string;
  };
}

// Helper to check daily free availability
function isDailyFreeAvailable(lastFreeUsage: Date | null): boolean {
  if (!lastFreeUsage) return true;
  const now = new Date();
  const lastUsage = new Date(lastFreeUsage);
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return lastUsage < todayStart;
}

// Max duration constant (60 minutes for free)
const MAX_FREE_MINUTES = 60;

export const interviewRouter = router({
  // Create a free interview session (no restrictions during launch)
  createFreeSession: publicProcedure
    .input(
      z.object({
        type: z.string(),
        minutes: z.number().min(5).max(60), // Allow 5 min for quick practice
        targetRole: z.string().optional(),
        targetCompany: z.string().optional(),
        userId: z.string(),
        quickPracticeTopic: z.string().optional(), // Topic for quick practice mode
      })
    )
    .mutation(async ({ ctx, input }) => {
      // User must be logged in
      const user = await ctx.prisma.user.findUnique({
        where: { id: input.userId },
      });

      if (!user) {
        throw new Error('User not found. Please sign in.');
      }

      // Create the session - completely free during launch!
      const session = await ctx.prisma.interviewSession.create({
        data: {
          type: input.type,
          mode: input.quickPracticeTopic ? 'QUICK' : 'STANDARD', // Set mode based on topic
          targetRole: input.targetRole || input.quickPracticeTopic, // Use topic as targetRole for quick practice
          targetCompany: input.targetCompany,
          minutesPurchased: input.minutes,
          email: user.email,
          userId: input.userId,
          isDailyFree: true,
          creditsUsed: 0,
          status: 'READY',
        },
      });

      return session;
    }),

  // Legacy: Create a new interview session (for daily free usage)
  createSession: publicProcedure
    .input(
      z.object({
        type: z.string(),
        minutes: z.number().min(15).max(150),
        targetRole: z.string().optional(),
        targetCompany: z.string().optional(),
        userId: z.string(), // Required - must be logged in
        useDailyFree: z.boolean().optional().default(false),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // User must be logged in
      const user = await ctx.prisma.user.findUnique({
        where: { id: input.userId },
      });

      if (!user) {
        throw new Error('User not found. Please sign in.');
      }

      // During free launch, allow all sessions without restrictions
      const session = await ctx.prisma.interviewSession.create({
        data: {
          type: input.type,
          targetRole: input.targetRole,
          targetCompany: input.targetCompany,
          minutesPurchased: input.minutes,
          email: user.email,
          userId: input.userId,
          isDailyFree: true,
          creditsUsed: 0,
          status: 'READY',
        },
      });

      return session;
    }),

  // Get session by ID
  getSession: publicProcedure
    .input(
      z.object({
        id: z.string().optional(),
        sessionToken: z.string().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      if (!input.id && !input.sessionToken) {
        throw new Error('Either id or sessionToken is required');
      }

      const session = await ctx.prisma.interviewSession.findFirst({
        where: input.id
          ? { id: input.id }
          : { sessionToken: input.sessionToken },
      });

      if (!session) {
        throw new Error('Session not found');
      }

      // Calculate remaining time
      let remainingMinutes = session.minutesPurchased - session.minutesUsed;

      if (session.expiresAt && session.status === 'IN_PROGRESS') {
        const now = new Date();
        const expiresAt = new Date(session.expiresAt);
        remainingMinutes = Math.max(
          0,
          Math.floor((expiresAt.getTime() - now.getTime()) / 60000)
        );
      }

      return {
        ...session,
        remainingMinutes,
        conversation: session.conversation as unknown as ConversationMessage[],
      };
    }),

  // Start the interview (after payment confirmed)
  startInterview: publicProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const session = await ctx.prisma.interviewSession.findUnique({
        where: { id: input.id },
      });

      if (!session) {
        throw new Error('Session not found');
      }

      // DEV MODE: Allow starting even without payment
      if (
        session.status === 'PENDING_PAYMENT' &&
        process.env.DEV_MODE !== 'true'
      ) {
        throw new Error('Payment required before starting interview');
      }

      // DEV MODE: Auto-upgrade session from PENDING_PAYMENT to PAID
      if (
        session.status === 'PENDING_PAYMENT' &&
        process.env.DEV_MODE === 'true'
      ) {
        const devPaymentId = `dev-start-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
        await ctx.prisma.interviewSession.update({
          where: { id: input.id },
          data: {
            status: 'PAID',
            paymentId: devPaymentId,
          },
        });
      }

      if (session.status === 'IN_PROGRESS') {
        // Already started, return current state
        return session;
      }

      if (session.status === 'COMPLETED') {
        throw new Error('Interview already completed');
      }

      // Start the interview - set timer
      const now = new Date();
      const expiresAt = new Date(
        now.getTime() + session.minutesPurchased * 60000
      );

      // Check if this is a quick practice session
      const isQuickPractice = session.mode === 'QUICK';
      let greeting: string;

      if (isQuickPractice && session.targetRole) {
        // Get the topic from targetRole (we stored it there)
        const topic = session.targetRole.toUpperCase().replace(/\s+/g, '_');
        // Find the matching topic key
        const topicKey =
          Object.keys(QUICK_PRACTICE_QUESTIONS).find(
            (key) =>
              key === topic ||
              session.targetRole
                ?.toLowerCase()
                .includes(key.toLowerCase().replace('_', ' '))
          ) || 'BEHAVIORAL';

        const questions =
          QUICK_PRACTICE_QUESTIONS[topicKey] ||
          QUICK_PRACTICE_QUESTIONS.BEHAVIORAL;
        const firstQuestion = questions[0];

        greeting = `Hey there! 👋 I'm Alex, your interview coach. Today we're doing a quick 5-question practice session focused on "${session.targetRole}". Let's get started!\n\n${firstQuestion}`;
      } else {
        // Generate initial AI greeting (no scoring needed for greeting)
        const greetingResult = await generateInterviewResponse(
          [],
          session.type,
          session.difficulty,
          session.targetRole || undefined,
          session.targetCompany || undefined,
          false // No scoring for initial greeting
        );

        greeting =
          typeof greetingResult === 'string'
            ? greetingResult
            : greetingResult.response;
      }

      const initialConversation: ConversationMessage[] = [
        {
          role: 'ai',
          content: greeting,
          timestamp: now.toISOString(),
        },
      ];

      const updatedSession = await ctx.prisma.interviewSession.update({
        where: { id: input.id },
        data: {
          status: 'IN_PROGRESS',
          startedAt: now,
          expiresAt,
          conversation: initialConversation as unknown as Prisma.InputJsonValue,
        },
      });

      return {
        ...updatedSession,
        remainingMinutes: session.minutesPurchased,
        conversation: initialConversation,
      };
    }),

  // Send a message in the interview
  sendMessage: publicProcedure
    .input(
      z.object({
        id: z.string(),
        message: z.string().min(1).max(5000),
        includeQuickScore: z.boolean().optional().default(false), // Optional: get quick score in same API call
      })
    )
    .mutation(async ({ ctx, input }) => {
      const session = await ctx.prisma.interviewSession.findUnique({
        where: { id: input.id },
      });

      if (!session) {
        throw new Error('Session not found');
      }

      if (session.status !== 'IN_PROGRESS') {
        throw new Error('Interview is not in progress');
      }

      // Check if time has expired
      const now = new Date();
      if (session.expiresAt && now > new Date(session.expiresAt)) {
        // Auto-complete the interview
        await ctx.prisma.interviewSession.update({
          where: { id: input.id },
          data: {
            status: 'COMPLETED',
            completedAt: now,
          },
        });
        throw new Error('Interview time has expired');
      }

      const conversation =
        session.conversation as unknown as ConversationMessage[];

      // Add user message
      const userMessage: ConversationMessage = {
        role: 'user',
        content: input.message,
        timestamp: now.toISOString(),
      };
      conversation.push(userMessage);

      // Check if this is Quick Practice mode
      const isQuickPractice = session.mode === 'QUICK';

      // Count user answers (to know which question we're on)
      const userAnswerCount = conversation.filter(
        (m) => m.role === 'user'
      ).length;

      // Generate AI response (optionally with inline scoring - saves 1 API call)
      let aiResponseContent: string;
      let quickScore: { score: number; feedback: string } | undefined;

      if (isQuickPractice) {
        // Quick Practice: Use structured question flow
        const topic = session.targetRole?.toUpperCase().replace(/\s+/g, '_');
        const topicKey =
          Object.keys(QUICK_PRACTICE_QUESTIONS).find(
            (key) =>
              key === topic ||
              session.targetRole
                ?.toLowerCase()
                .includes(key.toLowerCase().replace('_', ' '))
          ) || 'BEHAVIORAL';

        const questions =
          QUICK_PRACTICE_QUESTIONS[topicKey] ||
          QUICK_PRACTICE_QUESTIONS.BEHAVIORAL;

        // Check if we've completed 5 questions
        if (userAnswerCount >= 5) {
          // Final message - congratulate and summarize
          const scores = conversation
            .filter((m) => m.role === 'user' && m.quickScore?.score)
            .map((m) => m.quickScore!.score);
          const avgScore =
            scores.length > 0
              ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
              : 70;

          aiResponseContent = `🎉 Great job completing all 5 questions! Your average score is ${avgScore}/100.\n\nYou've finished this quick practice session on "${session.targetRole}". Keep practicing to improve your interview skills!\n\nTip: Review your answers and focus on being more specific with examples.`;

          // Auto-end the session
          await ctx.prisma.interviewSession.update({
            where: { id: input.id },
            data: {
              status: 'COMPLETED',
              completedAt: now,
              score: avgScore,
            },
          });
        } else {
          // Get next question
          const nextQuestionIndex = userAnswerCount; // 0-indexed
          const nextQuestion = questions[nextQuestionIndex];

          // Generate brief feedback + next question
          const feedbackPrompt = `You are Alex, an interview coach. The candidate just answered a question about "${topicKey.replace('_', ' ')}".

Their answer: "${input.message}"

Provide:
1. Brief encouraging feedback (1-2 sentences) on their answer
2. Then ask the next question: "${nextQuestion}"

Also include a score at the end.

Format your response like this:
[Brief feedback, then the next question naturally]

---SCORE---
{"score": <0-100>, "feedback": "<1 sentence summary>"}

Keep the total response under 4 sentences.`;

          const response = await generateInterviewResponse(
            [{ role: 'user', content: feedbackPrompt }],
            session.type,
            session.difficulty,
            session.targetRole || undefined,
            undefined,
            true // Include scoring
          );

          if (typeof response === 'string') {
            aiResponseContent = response + `\n\n${nextQuestion}`;
          } else {
            aiResponseContent = response.response;
            quickScore = response.quickScore;

            // If the response doesn't include the next question, append it
            if (
              !aiResponseContent
                .toLowerCase()
                .includes(nextQuestion.toLowerCase().slice(0, 30))
            ) {
              aiResponseContent = `${aiResponseContent}\n\n${nextQuestion}`;
            }
          }
        }
      } else {
        // Standard interview mode
        const aiMessages = conversation.map((msg) => ({
          role: msg.role === 'ai' ? ('assistant' as const) : ('user' as const),
          content: msg.content,
        }));

        const responseResult = await generateInterviewResponse(
          aiMessages,
          session.type,
          session.difficulty,
          session.targetRole || undefined,
          session.targetCompany || undefined,
          input.includeQuickScore // When true, gets score in same call
        );

        // Extract response and optional score
        if (typeof responseResult === 'string') {
          aiResponseContent = responseResult;
        } else {
          aiResponseContent = responseResult.response;
          quickScore = responseResult.quickScore;
        }
      }

      // If we got a quick score, attach it to the user message
      if (quickScore) {
        userMessage.quickScore = quickScore;
      }

      const aiMessage: ConversationMessage = {
        role: 'ai',
        content: aiResponseContent,
        timestamp: new Date().toISOString(),
      };
      conversation.push(aiMessage);

      // Update minutes used
      const minutesUsed = session.startedAt
        ? Math.ceil(
            (now.getTime() - new Date(session.startedAt).getTime()) / 60000
          )
        : 0;

      const updatedSession = await ctx.prisma.interviewSession.update({
        where: { id: input.id },
        data: {
          conversation: conversation as unknown as Prisma.InputJsonValue,
          minutesUsed: Math.min(minutesUsed, session.minutesPurchased),
        },
      });

      // Calculate remaining time
      let remainingMinutes = session.minutesPurchased - minutesUsed;
      if (session.expiresAt) {
        remainingMinutes = Math.max(
          0,
          Math.floor(
            (new Date(session.expiresAt).getTime() - now.getTime()) / 60000
          )
        );
      }

      return {
        ...updatedSession,
        remainingMinutes,
        conversation,
        latestMessage: aiMessage,
        quickScore, // Include quick score if requested
      };
    }),

  // End interview and get feedback
  endInterview: publicProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const session = await ctx.prisma.interviewSession.findUnique({
        where: { id: input.id },
      });

      if (!session) {
        throw new Error('Session not found');
      }

      if (session.status === 'COMPLETED') {
        return session;
      }

      const conversation =
        session.conversation as unknown as ConversationMessage[];

      // Collect pre-computed scores from conversation (from quick scores during sendMessage)
      // This avoids making extra API calls if scores were already computed inline
      const precomputedScores = conversation
        .filter((m) => m.role === 'user' && m.quickScore?.score)
        .map((m) => m.quickScore!.score);

      // Generate feedback using pre-computed scores when available
      const messages = conversation.map((msg) => ({
        role: msg.role,
        content: msg.content,
        score: msg.quickScore?.score,
      }));

      const { feedback, averageScore } = await generateInterviewFeedback(
        messages,
        session.type,
        precomputedScores.length > 0 ? precomputedScores : undefined
      );

      // Use the computed average score, or calculate based on engagement
      const userMessages = conversation.filter((m) => m.role === 'user');
      const finalScore =
        precomputedScores.length > 0
          ? Math.round(averageScore)
          : Math.min(100, 50 + userMessages.length * 5);

      const now = new Date();
      const minutesUsed = session.startedAt
        ? Math.ceil(
            (now.getTime() - new Date(session.startedAt).getTime()) / 60000
          )
        : 0;

      const updatedSession = await ctx.prisma.interviewSession.update({
        where: { id: input.id },
        data: {
          status: 'COMPLETED',
          completedAt: now,
          feedback,
          score: finalScore,
          minutesUsed: Math.min(minutesUsed, session.minutesPurchased),
        },
      });

      return {
        ...updatedSession,
        conversation,
        averageScore: finalScore,
      };
    }),

  // Get remaining time
  getRemainingTime: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      const session = await ctx.prisma.interviewSession.findUnique({
        where: { id: input.id },
        select: {
          status: true,
          minutesPurchased: true,
          minutesUsed: true,
          expiresAt: true,
          startedAt: true,
        },
      });

      if (!session) {
        throw new Error('Session not found');
      }

      if (session.status !== 'IN_PROGRESS' || !session.expiresAt) {
        return {
          remainingSeconds: 0,
          expired: session.status === 'COMPLETED',
        };
      }

      const now = new Date();
      const expiresAt = new Date(session.expiresAt);
      const remainingSeconds = Math.max(
        0,
        Math.floor((expiresAt.getTime() - now.getTime()) / 1000)
      );

      return {
        remainingSeconds,
        expired: remainingSeconds <= 0,
      };
    }),

  // Get answer suggestion for the current question
  getSuggestion: publicProcedure
    .input(
      z.object({
        id: z.string(),
        question: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const session = await ctx.prisma.interviewSession.findUnique({
        where: { id: input.id },
      });

      if (!session) {
        throw new Error('Session not found');
      }

      // Get the last AI question from conversation
      const conversation =
        session.conversation as unknown as ConversationMessage[];

      let question = input.question;

      if (!question) {
        // Find the last AI message (the current question)
        const lastAiMessage = [...conversation]
          .reverse()
          .find((msg) => msg.role === 'ai');

        if (!lastAiMessage) {
          throw new Error('No question found to suggest an answer for');
        }

        question = lastAiMessage.content;
      }

      // Generate suggestion
      const suggestion = await generateAnswerSuggestion(
        question,
        session.type,
        session.difficulty,
        session.targetRole || undefined
      );

      return {
        suggestion,
        question,
      };
    }),

  // Evaluate user's answer with detailed feedback
  evaluateAnswer: publicProcedure
    .input(
      z.object({
        id: z.string(),
        messageIndex: z.number().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const session = await ctx.prisma.interviewSession.findUnique({
        where: { id: input.id },
      });

      if (!session) {
        throw new Error('Session not found');
      }

      const conversation =
        session.conversation as unknown as ConversationMessage[];

      // Find the user message to evaluate and the preceding AI question
      let userMessageIndex = input.messageIndex;

      if (userMessageIndex === undefined) {
        // Find the last user message
        for (let i = conversation.length - 1; i >= 0; i--) {
          if (conversation[i].role === 'user') {
            userMessageIndex = i;
            break;
          }
        }
      }

      if (userMessageIndex === undefined || userMessageIndex < 0) {
        throw new Error('No user message found to evaluate');
      }

      const userMessage = conversation[userMessageIndex];
      if (!userMessage || userMessage.role !== 'user') {
        throw new Error('Invalid message index');
      }

      // Find the preceding AI question
      let aiQuestion = '';
      for (let i = userMessageIndex - 1; i >= 0; i--) {
        if (conversation[i].role === 'ai') {
          aiQuestion = conversation[i].content;
          break;
        }
      }

      if (!aiQuestion) {
        throw new Error('No question found for this answer');
      }

      // Evaluate the answer
      const evaluation = await evaluateAnswer(
        aiQuestion,
        userMessage.content,
        session.type,
        session.difficulty,
        session.targetRole || undefined
      );

      return {
        evaluation,
        question: aiQuestion,
        answer: userMessage.content,
        messageIndex: userMessageIndex,
      };
    }),

  // Generate PDF report for completed interview
  generateReport: publicProcedure
    .input(
      z.object({
        interviewId: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const session = await ctx.prisma.interviewSession.findUnique({
        where: { id: input.interviewId },
      });

      if (!session) {
        throw new Error('Interview session not found');
      }

      if (session.status !== 'COMPLETED') {
        throw new Error('Interview must be completed before generating report');
      }

      const conversation = session.conversation as any as ConversationMessage[];

      // Generate PDF
      const pdfBuffer = await generateInterviewReportPDF({
        interviewId: session.id,
        targetRole: session.targetRole || undefined,
        targetCompany: session.targetCompany || undefined,
        type: session.type,
        difficulty: session.difficulty,
        score: session.score || undefined,
        minutesUsed: session.minutesUsed,
        completedAt: session.completedAt || new Date(),
        feedback: session.feedback || undefined,
        strengths: (session.strengths as string[]) || undefined,
        improvements: (session.improvements as string[]) || undefined,
        conversation,
      });

      // In production, upload to cloud storage (S3, Vercel Blob, etc.)
      // For now, return base64 encoded PDF
      const base64PDF = pdfBuffer.toString('base64');
      const reportUrl = `data:application/pdf;base64,${base64PDF}`;

      // Update session with report URL
      await ctx.prisma.interviewSession.update({
        where: { id: input.interviewId },
        data: {
          reportUrl,
        },
      });

      return {
        reportUrl,
        pdfBuffer: base64PDF,
      };
    }),
});
