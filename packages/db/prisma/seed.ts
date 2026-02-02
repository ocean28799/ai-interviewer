import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Clean up existing data
  await prisma.payment.deleteMany();
  await prisma.interviewSession.deleteMany();

  // Create a sample completed interview session
  const completedSession = await prisma.interviewSession.create({
    data: {
      type: 'BEHAVIORAL',
      status: 'COMPLETED',
      targetRole: 'Software Engineer',
      targetCompany: 'Google',
      difficulty: 'INTERMEDIATE',
      minutesPurchased: 30,
      minutesUsed: 28,
      startedAt: new Date(Date.now() - 30 * 60 * 1000), // 30 mins ago
      completedAt: new Date(Date.now() - 2 * 60 * 1000), // 2 mins ago
      expiresAt: new Date(Date.now() - 2 * 60 * 1000),
      score: 85,
      feedback:
        'Great performance! You demonstrated strong problem-solving skills and communicated effectively. Consider providing more specific examples from your experience.',
      conversation: [
        {
          role: 'ai',
          content:
            "Welcome! I'll be your interviewer today for a behavioral interview targeting the Software Engineer role at Google. Let's start with a classic question: Tell me about yourself and what draws you to this role.",
          timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
        },
        {
          role: 'user',
          content:
            "Thank you! I'm a software engineer with 5 years of experience. I'm particularly passionate about building scalable systems and solving complex problems. Google's engineering culture and the opportunity to work on products used by billions really excites me.",
          timestamp: new Date(Date.now() - 28 * 60 * 1000).toISOString(),
        },
        {
          role: 'ai',
          content:
            'Excellent response! Now, tell me about a time when you had to deal with a challenging technical problem. How did you approach it?',
          timestamp: new Date(Date.now() - 27 * 60 * 1000).toISOString(),
        },
      ],
      email: 'demo@example.com',
      paymentId: 'demo_payment_1',
    },
  });

  // Create sample payment
  await prisma.payment.create({
    data: {
      sessionToken: completedSession.sessionToken,
      stripeSessionId: 'demo_checkout_1',
      stripePaymentIntentId: 'demo_pi_1',
      amount: 200,
      currency: 'usd',
      status: 'succeeded',
      email: 'demo@example.com',
      minutesPurchased: 30,
    },
  });

  console.log('✅ Seed complete!');
  console.log('Created:');
  console.log('- 1 completed interview session');
  console.log('- 1 payment record');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
