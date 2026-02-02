import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'About Us - Our Mission & Story',
  description:
    'Learn about InterviewAI mission to make interview preparation accessible to everyone. We believe everyone deserves a fair chance at their dream job.',
  openGraph: {
    title: 'About InterviewAI - Our Mission & Story',
    description:
      'Learn about InterviewAI mission to make interview preparation accessible to everyone.',
  },
};

export default function AboutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
