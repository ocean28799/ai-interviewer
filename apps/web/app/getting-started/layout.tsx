import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Getting Started Guide - How to Use InterviewAI',
  description:
    'Complete guide on how to use InterviewAI for mock interview practice. Learn about interview types, AI feedback system, and tips for success.',
  keywords: [
    'interview guide',
    'how to prepare for interview',
    'mock interview tips',
    'behavioral interview guide',
    'technical interview preparation',
    'STAR method',
  ],
  openGraph: {
    title: 'Getting Started with InterviewAI - Complete Guide',
    description:
      'Complete guide on how to use InterviewAI for mock interview practice. Learn tips for success.',
  },
};

export default function GettingStartedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
