import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Free AI CV Builder - Create Professional Resumes',
  description:
    'Build your professional CV with AI assistance. Get personalized suggestions, skill recommendations, and interview tips tailored to your target role. 100% free.',
  keywords: [
    'AI CV builder',
    'resume builder',
    'free CV maker',
    'professional resume',
    'AI resume writer',
    'career advice',
    'job application',
  ],
  openGraph: {
    title: 'Free AI CV Builder - Create Professional Resumes | InterviewAI',
    description:
      'Build your professional CV with AI assistance. Get personalized suggestions tailored to your target role.',
  },
};

export default function ResumeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
