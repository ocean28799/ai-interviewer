import { z } from 'zod'
import { publicProcedure, router } from '../trpc'
import Groq from 'groq-sdk'
import { TRPCError } from '@trpc/server'

// Initialize Groq client
let groqClient: Groq | null = null
function getGroq(): Groq {
  if (!groqClient) {
    const apiKey = process.env.GROQ_API_KEY
    if (!apiKey) {
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'GROQ_API_KEY is not configured',
      })
    }
    groqClient = new Groq({ apiKey })
  }
  return groqClient
}

export const resumeRouter = router({
  // Analyze resume with AI
  analyzeResume: publicProcedure
    .input(
      z.object({
        userId: z.string(),
        resumeText: z.string(),
        targetRole: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Check if user exists (no subscription check - this is a free feature)
      const user = await ctx.prisma.user.findUnique({
        where: { id: input.userId },
      })

      if (!user) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'User not found',
        })
      }

      // Analyze resume using Groq (free AI)
      const groq = getGroq()
      const completion = await groq.chat.completions.create({
        model: 'llama-3.3-70b-versatile', // Free Groq model
        messages: [
          {
            role: 'system',
            content: `Analyze this resume concisely for ${input.targetRole || 'the target role'}. Focus on skills and growth potential.

Return JSON:
{
  "overallScore": <1-100>,
  "summary": "<2 sentence assessment>",
  "relevantSkills": [
    {"skill": "<skill name>", "level": "beginner|intermediate|advanced", "relevance": "high|medium|low", "growth": "<how to improve>"}
  ],
  "missingSkills": [
    {"skill": "<skill name>", "priority": "must-have|nice-to-have", "learnPath": "<quick suggestion>"}
  ],
  "strengths": ["<3 key strengths>"],
  "quickWins": ["<3 easy improvements>"],
  "atsKeywords": ["<5-7 keywords to add>"]
}

Be direct. Focus on actionable insights.`,
          },
          {
            role: 'user',
            content: `Target: ${input.targetRole || 'General'}\n\nResume:\n${input.resumeText}`,
          },
        ],
        temperature: 0.5,
        response_format: { type: 'json_object' },
      })

      const analysis = JSON.parse(
        completion.choices[0].message.content || '{}'
      )

      // Store analysis in user profile
      await ctx.prisma.user.update({
        where: { id: input.userId },
        data: {
          resumeAnalysis: analysis,
        },
      })

      return analysis
    }),

  // Generate interview questions from resume
  generateQuestionsFromResume: publicProcedure
    .input(
      z.object({
        userId: z.string(),
        interviewType: z.enum([
          'BEHAVIORAL',
          'TECHNICAL',
          'CASE_STUDY',
          'GENERAL',
        ]),
        count: z.number().min(3).max(15).default(10),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const user = await ctx.prisma.user.findUnique({
        where: { id: input.userId },
      })

      if (!user?.resumeAnalysis) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Resume must be analyzed first',
        })
      }

      const analysis = user.resumeAnalysis as any

      const groq = getGroq()
      const completion = await groq.chat.completions.create({
        model: 'llama-3.3-70b-versatile', // Free Groq model
        messages: [
          {
            role: 'system',
            content: `Based on the candidate's resume analysis, generate ${input.count} relevant ${input.interviewType} interview questions.
Make questions specific to their experience and skills mentioned in the resume.
Format as JSON array of objects with "question" and "rationale" fields.`,
          },
          {
            role: 'user',
            content: JSON.stringify(analysis),
          },
        ],
        temperature: 0.8,
        response_format: { type: 'json_object' },
      })

      const questions = JSON.parse(
        completion.choices[0].message.content || '{"questions": []}'
      )

      return questions
    }),

  // Get stored resume analysis
  getResumeAnalysis: publicProcedure
    .input(z.object({ userId: z.string() }))
    .query(async ({ ctx, input }) => {
      const user = await ctx.prisma.user.findUnique({
        where: { id: input.userId },
        select: {
          resumeUrl: true,
          resumeAnalysis: true,
        },
      })

      if (!user) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'User not found',
        })
      }

      return user
    }),
})
