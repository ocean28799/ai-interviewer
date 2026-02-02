import { z } from 'zod';
import { router, publicProcedure } from '../trpc';

// Achievement definitions
export const ACHIEVEMENTS = {
  FIRST_INTERVIEW: {
    id: 'first_interview',
    name: 'First Steps',
    description: 'Complete your first mock interview',
    icon: '🎯',
    xp: 50,
  },
  STREAK_3: {
    id: 'streak_3',
    name: 'Getting Consistent',
    description: 'Practice 3 days in a row',
    icon: '🔥',
    xp: 100,
  },
  STREAK_7: {
    id: 'streak_7',
    name: 'Week Warrior',
    description: 'Practice 7 days in a row',
    icon: '⚡',
    xp: 250,
  },
  STREAK_30: {
    id: 'streak_30',
    name: 'Interview Champion',
    description: 'Practice 30 days in a row',
    icon: '👑',
    xp: 1000,
  },
  SCORE_80: {
    id: 'score_80',
    name: 'Impressive Performance',
    description: 'Score 80+ on an interview',
    icon: '⭐',
    xp: 100,
  },
  SCORE_90: {
    id: 'score_90',
    name: 'Outstanding',
    description: 'Score 90+ on an interview',
    icon: '🌟',
    xp: 200,
  },
  SCORE_95: {
    id: 'score_95',
    name: 'Near Perfect',
    description: 'Score 95+ on an interview',
    icon: '💎',
    xp: 500,
  },
  INTERVIEWS_5: {
    id: 'interviews_5',
    name: 'Getting Started',
    description: 'Complete 5 interviews',
    icon: '📝',
    xp: 150,
  },
  INTERVIEWS_10: {
    id: 'interviews_10',
    name: 'Dedicated Practitioner',
    description: 'Complete 10 interviews',
    icon: '📚',
    xp: 300,
  },
  INTERVIEWS_25: {
    id: 'interviews_25',
    name: 'Interview Pro',
    description: 'Complete 25 interviews',
    icon: '🏆',
    xp: 500,
  },
  INTERVIEWS_50: {
    id: 'interviews_50',
    name: 'Interview Master',
    description: 'Complete 50 interviews',
    icon: '🎖️',
    xp: 1000,
  },
  ALL_TYPES: {
    id: 'all_types',
    name: 'Well-Rounded',
    description: 'Try all interview types',
    icon: '🎨',
    xp: 200,
  },
  QUICK_LEARNER: {
    id: 'quick_learner',
    name: 'Quick Learner',
    description: 'Improve score by 20+ points',
    icon: '📈',
    xp: 250,
  },
  EARLY_BIRD: {
    id: 'early_bird',
    name: 'Early Bird',
    description: 'Practice before 8 AM',
    icon: '🌅',
    xp: 75,
  },
  NIGHT_OWL: {
    id: 'night_owl',
    name: 'Night Owl',
    description: 'Practice after 10 PM',
    icon: '🦉',
    xp: 75,
  },
  SPEED_DEMON: {
    id: 'speed_demon',
    name: 'Speed Demon',
    description: 'Complete 3 quick practice sessions in one day',
    icon: '⚡',
    xp: 150,
  },
};

// XP rewards
const XP_REWARDS = {
  COMPLETE_INTERVIEW: 25,
  SCORE_BONUS_PER_10: 5, // +5 XP for each 10 points above 50
  QUICK_PRACTICE: 15,
  STREAK_BONUS: 10, // per day of streak
};

// Helper to check if it's a new day
function isNewDay(lastDate: Date | null): boolean {
  if (!lastDate) return true;
  const now = new Date();
  const last = new Date(lastDate);
  return (
    now.getFullYear() !== last.getFullYear() ||
    now.getMonth() !== last.getMonth() ||
    now.getDate() !== last.getDate()
  );
}

// Helper to check if streak is still valid (practiced yesterday or today)
function isStreakValid(lastDate: Date | null): boolean {
  if (!lastDate) return false;
  const now = new Date();
  const last = new Date(lastDate);
  const diffTime = now.getTime() - last.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  return diffDays <= 1;
}

// Helper to check if same week
function isSameWeek(date1: Date | null, date2: Date): boolean {
  if (!date1) return false;
  const d1 = new Date(date1);
  const d2 = new Date(date2);
  const startOfWeek1 = new Date(d1.setDate(d1.getDate() - d1.getDay()));
  const startOfWeek2 = new Date(d2.setDate(d2.getDate() - d2.getDay()));
  return startOfWeek1.toDateString() === startOfWeek2.toDateString();
}

export const gamificationRouter = router({
  // Get user's gamification stats
  getStats: publicProcedure
    .input(z.object({ userId: z.string() }))
    .query(async ({ ctx, input }) => {
      const user = await ctx.prisma.user.findUnique({
        where: { id: input.userId },
        select: {
          totalXp: true,
          currentStreak: true,
          longestStreak: true,
          lastPracticeDate: true,
          totalInterviews: true,
          averageScore: true,
          achievements: true,
          weeklyXp: true,
          name: true,
        },
      });

      if (!user) {
        return {
          totalXp: 0,
          currentStreak: 0,
          longestStreak: 0,
          totalInterviews: 0,
          averageScore: null,
          achievements: [],
          weeklyXp: 0,
          level: 1,
          xpToNextLevel: 100,
          rank: null,
        };
      }

      // Calculate level (every 500 XP = 1 level)
      const level = Math.floor(user.totalXp / 500) + 1;
      const xpInCurrentLevel = user.totalXp % 500;
      const xpToNextLevel = 500 - xpInCurrentLevel;

      // Check if streak is still valid
      let currentStreak = user.currentStreak;
      if (!isStreakValid(user.lastPracticeDate)) {
        currentStreak = 0;
      }

      return {
        totalXp: user.totalXp,
        currentStreak,
        longestStreak: user.longestStreak,
        totalInterviews: user.totalInterviews,
        averageScore: user.averageScore,
        achievements: (user.achievements as string[]) || [],
        weeklyXp: user.weeklyXp,
        level,
        xpToNextLevel,
        xpInCurrentLevel,
        name: user.name,
      };
    }),

  // Get all achievements with unlock status
  getAchievements: publicProcedure
    .input(z.object({ userId: z.string() }))
    .query(async ({ ctx, input }) => {
      const user = await ctx.prisma.user.findUnique({
        where: { id: input.userId },
        select: { achievements: true },
      });

      const unlockedIds = (user?.achievements as string[]) || [];

      return Object.values(ACHIEVEMENTS).map((achievement) => ({
        ...achievement,
        unlocked: unlockedIds.includes(achievement.id),
      }));
    }),

  // Get weekly leaderboard
  getLeaderboard: publicProcedure
    .input(
      z.object({
        type: z.enum(['weekly', 'allTime']).default('weekly'),
        limit: z.number().min(1).max(100).default(20),
      })
    )
    .query(async ({ ctx, input }) => {
      const orderBy = input.type === 'weekly' ? 'weeklyXp' : 'totalXp';

      const users = await ctx.prisma.user.findMany({
        where: {
          isGuest: false,
          [orderBy]: { gt: 0 },
        },
        orderBy: { [orderBy]: 'desc' },
        take: input.limit,
        select: {
          id: true,
          name: true,
          totalXp: true,
          weeklyXp: true,
          currentStreak: true,
          longestStreak: true,
          totalInterviews: true,
          averageScore: true,
        },
      });

      return users.map((user, index) => ({
        rank: index + 1,
        id: user.id,
        name: user.name || 'Anonymous',
        xp: input.type === 'weekly' ? user.weeklyXp : user.totalXp,
        streak: user.currentStreak,
        interviews: user.totalInterviews,
        averageScore: user.averageScore,
        level: Math.floor(user.totalXp / 500) + 1,
      }));
    }),

  // Get user's rank on leaderboard
  getUserRank: publicProcedure
    .input(
      z.object({
        userId: z.string(),
        type: z.enum(['weekly', 'allTime']).default('weekly'),
      })
    )
    .query(async ({ ctx, input }) => {
      const user = await ctx.prisma.user.findUnique({
        where: { id: input.userId },
        select: { totalXp: true, weeklyXp: true },
      });

      if (!user) return null;

      const xp = input.type === 'weekly' ? user.weeklyXp : user.totalXp;
      const field = input.type === 'weekly' ? 'weeklyXp' : 'totalXp';

      const rank = await ctx.prisma.user.count({
        where: {
          isGuest: false,
          [field]: { gt: xp },
        },
      });

      return rank + 1;
    }),

  // Award XP and check achievements after completing an interview
  awardInterviewCompletion: publicProcedure
    .input(
      z.object({
        userId: z.string(),
        score: z.number().min(0).max(100),
        interviewType: z.string(),
        mode: z.string().default('STANDARD'),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const user = await ctx.prisma.user.findUnique({
        where: { id: input.userId },
        select: {
          totalXp: true,
          weeklyXp: true,
          weekStartDate: true,
          currentStreak: true,
          longestStreak: true,
          lastPracticeDate: true,
          totalInterviews: true,
          averageScore: true,
          achievements: true,
        },
      });

      if (!user) throw new Error('User not found');

      const currentAchievements = (user.achievements as string[]) || [];
      const newAchievements: string[] = [];
      let xpEarned = 0;

      // Base XP for completing interview
      xpEarned +=
        input.mode === 'QUICK'
          ? XP_REWARDS.QUICK_PRACTICE
          : XP_REWARDS.COMPLETE_INTERVIEW;

      // Bonus XP for high scores
      if (input.score > 50) {
        xpEarned +=
          Math.floor((input.score - 50) / 10) * XP_REWARDS.SCORE_BONUS_PER_10;
      }

      // Update streak
      let newStreak = user.currentStreak;
      const isNewPracticeDay = isNewDay(user.lastPracticeDate);

      if (isNewPracticeDay) {
        if (isStreakValid(user.lastPracticeDate)) {
          newStreak = user.currentStreak + 1;
        } else {
          newStreak = 1;
        }
        // Streak bonus
        xpEarned += newStreak * XP_REWARDS.STREAK_BONUS;
      }

      const newLongestStreak = Math.max(user.longestStreak, newStreak);
      const newTotalInterviews = user.totalInterviews + 1;

      // Calculate new average score
      const newAverageScore = user.averageScore
        ? (user.averageScore * user.totalInterviews + input.score) /
          newTotalInterviews
        : input.score;

      // Check weekly XP reset
      const now = new Date();
      let newWeeklyXp = user.weeklyXp;
      let newWeekStartDate = user.weekStartDate;

      if (!isSameWeek(user.weekStartDate, now)) {
        newWeeklyXp = 0;
        newWeekStartDate = now;
      }
      newWeeklyXp += xpEarned;

      // Check achievements
      // First interview
      if (!currentAchievements.includes('first_interview')) {
        newAchievements.push('first_interview');
        xpEarned += ACHIEVEMENTS.FIRST_INTERVIEW.xp;
      }

      // Streak achievements
      if (newStreak >= 3 && !currentAchievements.includes('streak_3')) {
        newAchievements.push('streak_3');
        xpEarned += ACHIEVEMENTS.STREAK_3.xp;
      }
      if (newStreak >= 7 && !currentAchievements.includes('streak_7')) {
        newAchievements.push('streak_7');
        xpEarned += ACHIEVEMENTS.STREAK_7.xp;
      }
      if (newStreak >= 30 && !currentAchievements.includes('streak_30')) {
        newAchievements.push('streak_30');
        xpEarned += ACHIEVEMENTS.STREAK_30.xp;
      }

      // Score achievements
      if (input.score >= 80 && !currentAchievements.includes('score_80')) {
        newAchievements.push('score_80');
        xpEarned += ACHIEVEMENTS.SCORE_80.xp;
      }
      if (input.score >= 90 && !currentAchievements.includes('score_90')) {
        newAchievements.push('score_90');
        xpEarned += ACHIEVEMENTS.SCORE_90.xp;
      }
      if (input.score >= 95 && !currentAchievements.includes('score_95')) {
        newAchievements.push('score_95');
        xpEarned += ACHIEVEMENTS.SCORE_95.xp;
      }

      // Interview count achievements
      if (
        newTotalInterviews >= 5 &&
        !currentAchievements.includes('interviews_5')
      ) {
        newAchievements.push('interviews_5');
        xpEarned += ACHIEVEMENTS.INTERVIEWS_5.xp;
      }
      if (
        newTotalInterviews >= 10 &&
        !currentAchievements.includes('interviews_10')
      ) {
        newAchievements.push('interviews_10');
        xpEarned += ACHIEVEMENTS.INTERVIEWS_10.xp;
      }
      if (
        newTotalInterviews >= 25 &&
        !currentAchievements.includes('interviews_25')
      ) {
        newAchievements.push('interviews_25');
        xpEarned += ACHIEVEMENTS.INTERVIEWS_25.xp;
      }
      if (
        newTotalInterviews >= 50 &&
        !currentAchievements.includes('interviews_50')
      ) {
        newAchievements.push('interviews_50');
        xpEarned += ACHIEVEMENTS.INTERVIEWS_50.xp;
      }

      // Time-based achievements
      const hour = now.getHours();
      if (hour < 8 && !currentAchievements.includes('early_bird')) {
        newAchievements.push('early_bird');
        xpEarned += ACHIEVEMENTS.EARLY_BIRD.xp;
      }
      if (hour >= 22 && !currentAchievements.includes('night_owl')) {
        newAchievements.push('night_owl');
        xpEarned += ACHIEVEMENTS.NIGHT_OWL.xp;
      }

      // Update user
      await ctx.prisma.user.update({
        where: { id: input.userId },
        data: {
          totalXp: user.totalXp + xpEarned,
          weeklyXp: newWeeklyXp,
          weekStartDate: newWeekStartDate,
          currentStreak: newStreak,
          longestStreak: newLongestStreak,
          lastPracticeDate: now,
          totalInterviews: newTotalInterviews,
          averageScore: newAverageScore,
          achievements: [...currentAchievements, ...newAchievements],
        },
      });

      return {
        xpEarned,
        newAchievements: newAchievements.map((id) =>
          Object.values(ACHIEVEMENTS).find((a) => a.id === id)
        ),
        newStreak,
        newLevel: Math.floor((user.totalXp + xpEarned) / 500) + 1,
        totalXp: user.totalXp + xpEarned,
      };
    }),

  // Simple XP award for flash card practice and other activities
  awardXP: publicProcedure
    .input(
      z.object({
        userId: z.string(),
        xp: z.number().min(1).max(200),
        reason: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const user = await ctx.prisma.user.findUnique({
        where: { id: input.userId },
        select: {
          totalXp: true,
          weeklyXp: true,
          weekStartDate: true,
          currentStreak: true,
          longestStreak: true,
          lastPracticeDate: true,
        },
      });

      if (!user) throw new Error('User not found');

      // Check weekly XP reset
      const now = new Date();
      let newWeeklyXp = user.weeklyXp;
      let newWeekStartDate = user.weekStartDate;

      if (!isSameWeek(user.weekStartDate, now)) {
        newWeeklyXp = 0;
        newWeekStartDate = now;
      }
      newWeeklyXp += input.xp;

      // Update streak if new practice day
      let newStreak = user.currentStreak;
      const isNewPracticeDay = isNewDay(user.lastPracticeDate);

      if (isNewPracticeDay) {
        if (isStreakValid(user.lastPracticeDate)) {
          newStreak = user.currentStreak + 1;
        } else {
          newStreak = 1;
        }
      }

      const newLongestStreak = Math.max(user.longestStreak, newStreak);

      // Update user
      await ctx.prisma.user.update({
        where: { id: input.userId },
        data: {
          totalXp: user.totalXp + input.xp,
          weeklyXp: newWeeklyXp,
          weekStartDate: newWeekStartDate,
          currentStreak: newStreak,
          longestStreak: newLongestStreak,
          lastPracticeDate: now,
        },
      });

      return {
        xpEarned: input.xp,
        totalXp: user.totalXp + input.xp,
        newStreak,
        newLevel: Math.floor((user.totalXp + input.xp) / 500) + 1,
      };
    }),
});
