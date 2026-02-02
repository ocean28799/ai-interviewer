import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Create Free Account',
  description:
    'Create your free InterviewAI account and start practicing mock interviews with AI. No credit card required - 100% free during launch.',
  openGraph: {
    title: 'Create Free Account | InterviewAI',
    description:
      'Create your free InterviewAI account and start practicing mock interviews with AI.',
  },
};

export default function RegisterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
