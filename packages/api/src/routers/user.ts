import { z } from 'zod';
import { publicProcedure, router } from '../trpc';
import { TRPCError } from '@trpc/server';
import Groq from 'groq-sdk';
import * as crypto from 'crypto';

// Initialize Groq client for CV generation
let groqClient: Groq | null = null;
function getGroq(): Groq {
  if (!groqClient) {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'GROQ_API_KEY is not configured',
      });
    }
    groqClient = new Groq({ apiKey });
  }
  return groqClient;
}

// Simple password hashing (in production, use bcrypt)
function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password).digest('hex');
}

function verifyPassword(password: string, hash: string): boolean {
  return hashPassword(password) === hash;
}

// Check if daily free usage is available
function isDailyFreeAvailable(lastFreeUsage: Date | null): boolean {
  if (!lastFreeUsage) return true;
  const now = new Date();
  const lastUsage = new Date(lastFreeUsage);
  // Reset at midnight UTC
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return lastUsage < todayStart;
}

// Career options for dropdown
export const CAREER_OPTIONS = [
  'Software Engineer',
  'Frontend Developer',
  'Backend Developer',
  'Full Stack Developer',
  'Mobile Developer',
  'DevOps Engineer',
  'Data Scientist',
  'Data Analyst',
  'Machine Learning Engineer',
  'Product Manager',
  'Project Manager',
  'UX Designer',
  'UI Designer',
  'Business Analyst',
  'QA Engineer',
  'Security Engineer',
  'Cloud Architect',
  'Solutions Architect',
  'Technical Lead',
  'Engineering Manager',
  'Marketing Manager',
  'Sales Representative',
  'Customer Success Manager',
  'HR Manager',
  'Financial Analyst',
  'Accountant',
  'Consultant',
  'Other',
];

export const EXPERIENCE_LEVELS = [
  { value: 0, label: 'Entry Level (0-1 years)' },
  { value: 1, label: 'Junior (1-2 years)' },
  { value: 3, label: 'Mid-Level (3-5 years)' },
  { value: 5, label: 'Senior (5-8 years)' },
  { value: 8, label: 'Lead/Principal (8+ years)' },
  { value: 10, label: 'Director/VP (10+ years)' },
];

export const userRouter = router({
  // Create guest user (no email/password required)
  createGuestUser: publicProcedure.mutation(async ({ ctx }) => {
    // Generate a unique guest identifier
    const guestId = `guest_${crypto.randomUUID()}`;
    const guestEmail = `${guestId}@guest.interviewai.com`;

    // Create guest user
    const user = await ctx.prisma.user.create({
      data: {
        email: guestEmail,
        name: 'Guest User',
        isGuest: true,
        credits: 0,
      },
    });

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      isGuest: true,
    };
  }),

  // Register new user
  register: publicProcedure
    .input(
      z.object({
        email: z.string().email(),
        password: z.string().min(6),
        name: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Check if email already exists
      const existing = await ctx.prisma.user.findUnique({
        where: { email: input.email },
      });

      if (existing) {
        throw new TRPCError({
          code: 'CONFLICT',
          message: 'An account with this email already exists',
        });
      }

      // Create new user
      const user = await ctx.prisma.user.create({
        data: {
          email: input.email,
          password: hashPassword(input.password),
          name: input.name,
          credits: 0, // Start with 0 premium credits
          lastFreeUsage: null, // No free usage yet - they get 1 free/day
        },
      });

      return {
        id: user.id,
        email: user.email,
        name: user.name,
      };
    }),

  // Login user
  login: publicProcedure
    .input(
      z.object({
        email: z.string().email(),
        password: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const user = await ctx.prisma.user.findUnique({
        where: { email: input.email },
      });

      if (!user) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'No account found with this email',
        });
      }

      if (!user.password || !verifyPassword(input.password, user.password)) {
        throw new TRPCError({
          code: 'UNAUTHORIZED',
          message: 'Invalid password',
        });
      }

      return {
        id: user.id,
        email: user.email,
        name: user.name,
      };
    }),

  // Get user profile
  getProfile: publicProcedure
    .input(z.object({ userId: z.string() }))
    .query(async ({ ctx, input }) => {
      const user = await ctx.prisma.user.findUnique({
        where: { id: input.userId },
      });

      if (!user) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'User not found',
        });
      }

      return user;
    }),

  // Get or create user by email with profile info
  getOrCreateUser: publicProcedure
    .input(
      z.object({
        email: z.string().email(),
        name: z.string().optional(),
        career: z.string().optional(),
        targetRole: z.string().optional(),
        experienceYears: z.number().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const existingUser = await ctx.prisma.user.findUnique({
        where: { email: input.email },
      });

      if (existingUser) {
        // Update profile info if provided
        if (
          input.career ||
          input.targetRole ||
          input.experienceYears !== undefined
        ) {
          return await ctx.prisma.user.update({
            where: { id: existingUser.id },
            data: {
              name: input.name || existingUser.name,
              career: input.career || existingUser.career,
              targetRole: input.targetRole || existingUser.targetRole,
              experienceYears:
                input.experienceYears ?? existingUser.experienceYears,
            },
          });
        }
        return existingUser;
      }

      // Create new user
      const user = await ctx.prisma.user.create({
        data: {
          email: input.email,
          name: input.name,
          career: input.career,
          targetRole: input.targetRole,
          experienceYears: input.experienceYears,
          credits: 0,
        },
      });

      return user;
    }),

  // Get user by ID
  getUser: publicProcedure
    .input(z.object({ userId: z.string() }))
    .query(async ({ ctx, input }) => {
      const user = await ctx.prisma.user.findUnique({
        where: { id: input.userId },
        include: {
          interviews: {
            orderBy: { createdAt: 'desc' },
            take: 10,
          },
        },
      });

      if (!user) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'User not found',
        });
      }

      return {
        ...user,
        dailyFreeAvailable: isDailyFreeAvailable(user.lastFreeUsage),
      };
    }),

  // Get user by email
  getUserByEmail: publicProcedure
    .input(z.object({ email: z.string().email() }))
    .query(async ({ ctx, input }) => {
      const user = await ctx.prisma.user.findUnique({
        where: { email: input.email },
      });

      return user;
    }),

  // Update user profile
  updateProfile: publicProcedure
    .input(
      z.object({
        userId: z.string(),
        name: z.string().optional(),
        career: z.string().optional(),
        targetRole: z.string().optional(),
        experienceYears: z.number().optional(),
        skills: z.array(z.string()).optional(),
        education: z.string().optional(),
        bio: z.string().optional(),
        resumeUrl: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { userId, skills, ...data } = input;

      return await ctx.prisma.user.update({
        where: { id: userId },
        data: {
          ...data,
          skills: skills ? JSON.stringify(skills) : undefined,
        },
      });
    }),

  // Generate CV based on user profile and target role
  generateCV: publicProcedure
    .input(
      z.object({
        userId: z.string(),
        targetRole: z.string(),
        targetCompany: z.string().optional(),
        additionalInfo: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const user = await ctx.prisma.user.findUnique({
        where: { id: input.userId },
      });

      if (!user) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'User not found',
        });
      }

      const userSkills = user.skills ? JSON.parse(user.skills as string) : [];
      const experienceLevel = user.experienceYears || 0;
      const levelDescription =
        experienceLevel === 0
          ? 'Entry-level/Fresh Graduate'
          : experienceLevel <= 2
            ? 'Junior (1-2 years)'
            : experienceLevel <= 5
              ? 'Mid-level (3-5 years)'
              : experienceLevel <= 8
                ? 'Senior (5-8 years)'
                : 'Lead/Principal (8+ years)';

      // Use Groq with JSON mode for CV generation
      const groq = getGroq();

      const prompt = `You are a senior career coach with 20+ years of experience helping professionals land their dream jobs. Generate an extremely detailed and personalized CV optimization plan.

=== CANDIDATE PROFILE ===
Name: ${user.name || 'Candidate'}
Current Role: ${user.career || 'Not specified'}
Experience Level: ${levelDescription} (${experienceLevel} years)
Current Skills: ${userSkills.length > 0 ? userSkills.join(', ') : 'Not specified - assume basic skills for their level'}
Education: ${user.education || 'Not specified'}
Background: ${user.bio || 'Not provided'}

=== TARGET POSITION ===
Target Role: ${input.targetRole}
${input.targetCompany ? `Target Company: ${input.targetCompany}` : 'Target Company: General market'}
${input.additionalInfo ? `Additional Context: ${input.additionalInfo}` : ''}

=== REQUIREMENTS ===
Generate a COMPREHENSIVE JSON response. Be VERY DETAILED and SPECIFIC to their experience level (${levelDescription}).

CRITICAL: ALL array items must be PLAIN STRINGS, not objects. No nested {text: "..."} objects.

1. **summary** (string): Write a compelling 3-4 sentence professional summary that:
   - Opens with years of experience and core expertise
   - Highlights 2-3 key achievements with metrics if possible
   - Shows passion and career direction toward ${input.targetRole}
   - Uses power words appropriate for ${levelDescription} level

2. **skills** (object with string arrays):
   - current: ["skill1", "skill2", ...] - 8-10 skills they likely have
   - recommended: ["skill1", "skill2", ...] - 6-8 NEW in-demand skills for ${input.targetRole} in 2024-2025
   - highlighted: ["skill1", "skill2", ...] - 5-6 TOP skills to emphasize

3. **experience** (array of objects):
   Each with: title (string), company (string), description (string), achievements (string array), duration (string), keywords (string array)
   - achievements: ["Increased X by Y%", "Delivered Z project", ...] - 4-5 SPECIFIC with METRICS
   - keywords: ["ATS keyword 1", "keyword 2", ...] - 4-5 ATS-friendly terms

4. **education** (object):
   - formal: "Degree description" (string)
   - certifications: ["AWS Solutions Architect - Amazon", "Google Cloud Professional", ...] (string array)
   - courses: ["React - The Complete Guide (Udemy)", "System Design (Educative)", ...] (string array)
   - bootcamps: ["Bootcamp name (Provider)", ...] (string array)

5. **improvementRoadmap** (array of objects) - MARKET-ALIGNED 6-MONTH PLAN:
   Create a roadmap based on CURRENT MARKET DEMANDS for ${input.targetRole} in 2024-2025:
   - Focus on skills employers are ACTIVELY hiring for
   - Include trending technologies and frameworks
   - Prioritize skills that will remain relevant for 3+ years
   Each item:
   - skill: "Specific skill name" (string)
   - priority: "high" | "medium" | "low" (string)
   - currentLevel: "none" | "beginner" | "intermediate" | "advanced" (string)
   - targetLevel: "intermediate" | "advanced" | "expert" (string)
   - timeEstimate: "4-6 weeks" (string)
   - resources: ["Course name (Platform)", "Book title by Author", "Project: Build X"] (string array - 3-4 items)
   - milestones: ["Complete certification", "Build portfolio project", "Contribute to open source"] (string array - 2-3 items)

6. **interviewTips** (string array): 8-10 SPECIFIC tips for ${input.targetRole}:
   ["Prepare for behavioral questions using STAR method", "Review system design fundamentals", ...]
   Include: common questions, technical topics, soft skills, questions to ask

7. **cvSections** (object with string arrays):
   - summaryDos: ["Action 1", "Action 2", "Action 3"] - 3 things TO DO
   - summaryDonts: ["Avoid 1", "Avoid 2", "Avoid 3"] - 3 things to AVOID
   - formatTips: ["Tip 1", "Tip 2", "Tip 3"] - formatting tips
   - lengthAdvice: "1-2 pages ideal for this level" (string)
   - atsOptimization: ["Use keywords from job description", ...] - 3 ATS tips

8. **salaryInsights** (object):
   - entryRange: "$XX,XXX - $XX,XXX" (string)
   - midRange: "$XX,XXX - $XX,XXX" (string)
   - seniorRange: "$XXX,XXX - $XXX,XXX" (string)
   - negotiationTips: ["Tip 1", "Tip 2", "Tip 3"] (string array)

Return ONLY valid JSON. ALL array items must be PLAIN STRINGS, not objects. Every recommendation should be actionable and tailored to ${levelDescription} level targeting ${input.targetRole} in the current job market.`;

      try {
        const completion = await groq.chat.completions.create({
          model: 'llama-3.3-70b-versatile',
          messages: [
            {
              role: 'system',
              content:
                'You are an elite career coach and CV optimization expert. Provide extremely detailed, actionable, and personalized career advice. Always respond with comprehensive, well-structured JSON. Include specific names, metrics, and actionable steps.',
            },
            {
              role: 'user',
              content: prompt,
            },
          ],
          temperature: 0.7,
          max_tokens: 4000,
          response_format: { type: 'json_object' },
        });

        const content = completion.choices[0]?.message?.content || '{}';
        const cv = JSON.parse(content);

        // Helper to ensure value is a string
        const toString = (val: any): string => {
          if (typeof val === 'string') return val;
          if (typeof val === 'object' && val !== null) {
            return (
              val.text ||
              val.name ||
              val.title ||
              val.value ||
              JSON.stringify(val)
            );
          }
          return String(val || '');
        };

        // Helper to ensure array contains only strings
        const toStringArray = (arr: any): string[] => {
          if (!Array.isArray(arr)) return [];
          return arr.map((item) => toString(item)).filter(Boolean);
        };

        // Validate and ensure all required fields exist with enhanced structure
        const validatedCV = {
          summary:
            toString(cv.summary) ||
            'Professional with experience seeking new opportunities.',
          skills: {
            current: toStringArray(cv.skills?.current),
            recommended: toStringArray(cv.skills?.recommended),
            highlighted: toStringArray(cv.skills?.highlighted),
          },
          experience: Array.isArray(cv.experience)
            ? cv.experience.map((exp: any) => ({
                title: toString(exp.title) || 'Role Title',
                company: toString(exp.company) || 'Company',
                description: toString(exp.description) || '',
                achievements: toStringArray(exp.achievements),
                duration: toString(exp.duration) || '',
                keywords: toStringArray(exp.keywords),
              }))
            : [],
          education: {
            formal: cv.education?.formal
              ? toString(cv.education.formal)
              : undefined,
            certifications: toStringArray(cv.education?.certifications),
            courses: toStringArray(cv.education?.courses),
            bootcamps: toStringArray(cv.education?.bootcamps),
          },
          improvementRoadmap: Array.isArray(cv.improvementRoadmap)
            ? cv.improvementRoadmap.map((item: any) => ({
                skill: toString(item.skill) || 'Skill',
                priority: toString(item.priority) || 'medium',
                currentLevel: toString(item.currentLevel) || 'beginner',
                targetLevel: toString(item.targetLevel) || 'intermediate',
                timeEstimate: toString(item.timeEstimate) || '1-2 months',
                resources: toStringArray(item.resources),
                milestones: toStringArray(item.milestones),
              }))
            : [],
          interviewTips: toStringArray(cv.interviewTips),
          cvSections: cv.cvSections
            ? {
                summaryDos: toStringArray(cv.cvSections.summaryDos),
                summaryDonts: toStringArray(cv.cvSections.summaryDonts),
                formatTips: toStringArray(cv.cvSections.formatTips),
                lengthAdvice:
                  toString(cv.cvSections.lengthAdvice) || 'Keep it concise',
                atsOptimization: toStringArray(cv.cvSections.atsOptimization),
              }
            : null,
          salaryInsights: cv.salaryInsights
            ? {
                entryRange:
                  toString(cv.salaryInsights.entryRange) || 'Not available',
                midRange:
                  toString(cv.salaryInsights.midRange) || 'Not available',
                seniorRange:
                  toString(cv.salaryInsights.seniorRange) || 'Not available',
                negotiationTips: toStringArray(
                  cv.salaryInsights.negotiationTips
                ),
              }
            : null,
        };

        // Save generated CV to user
        await ctx.prisma.user.update({
          where: { id: input.userId },
          data: {
            generatedCV: validatedCV as any,
            targetRole: input.targetRole,
          },
        });

        return validatedCV;
      } catch (error: any) {
        console.error('CV generation error:', error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to generate CV. Please try again.',
        });
      }
    }),

  // Get generated CV
  getGeneratedCV: publicProcedure
    .input(z.object({ userId: z.string() }))
    .query(async ({ ctx, input }) => {
      const user = await ctx.prisma.user.findUnique({
        where: { id: input.userId },
        select: {
          generatedCV: true,
          targetRole: true,
        },
      });

      if (!user) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'User not found',
        });
      }

      return user.generatedCV;
    }),

  // Get career options
  getCareerOptions: publicProcedure.query(() => {
    return {
      careers: CAREER_OPTIONS,
      experienceLevels: EXPERIENCE_LEVELS,
    };
  }),

  // Get interview history
  getInterviewHistory: publicProcedure
    .input(
      z.object({
        userId: z.string(),
        limit: z.number().min(1).max(100).default(20),
        cursor: z.string().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const interviews = await ctx.prisma.interviewSession.findMany({
        where: { userId: input.userId },
        take: input.limit + 1,
        cursor: input.cursor ? { id: input.cursor } : undefined,
        orderBy: { createdAt: 'desc' },
      });

      let nextCursor: string | undefined = undefined;
      if (interviews.length > input.limit) {
        const nextItem = interviews.pop();
        nextCursor = nextItem?.id;
      }

      return {
        interviews,
        nextCursor,
      };
    }),

  // Get interview details
  getInterviewDetails: publicProcedure
    .input(z.object({ interviewId: z.string() }))
    .query(async ({ ctx, input }) => {
      const interview = await ctx.prisma.interviewSession.findUnique({
        where: { id: input.interviewId },
      });

      if (!interview) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Interview not found',
        });
      }

      return interview;
    }),
});
