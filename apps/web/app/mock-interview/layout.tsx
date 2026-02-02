import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Free AI Mock Interview Practice',
  description:
    'Start your free AI mock interview now! Practice behavioral, technical, and case study interviews with instant AI feedback. No credit card required.',
  keywords: [
    'mock interview',
    'AI interview',
    'behavioral interview practice',
    'technical interview practice',
    'case study interview',
    'interview feedback',
    'free interview practice',
  ],
  openGraph: {
    title: 'Free AI Mock Interview Practice - InterviewAI',
    description:
      'Start your free AI mock interview now! Practice behavioral, technical, and case study interviews with instant AI feedback.',
  },
};

export default function MockInterviewLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
