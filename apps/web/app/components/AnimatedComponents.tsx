'use client';

import { useEffect, useRef, useState, ReactNode } from 'react';

// Hook for scroll-triggered animations
export function useScrollAnimation(threshold = 0.1) {
  const ref = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(entry.target);
        }
      },
      { threshold }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => observer.disconnect();
  }, [threshold]);

  return { ref, isVisible };
}

// Animated Section Wrapper
export function AnimatedSection({
  children,
  className = '',
  delay = 0,
  direction = 'up',
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  direction?: 'up' | 'left' | 'right' | 'scale';
}) {
  const { ref, isVisible } = useScrollAnimation();

  const directionClasses = {
    up: 'translate-y-10',
    left: 'translate-x-10',
    right: '-translate-x-10',
    scale: 'scale-95',
  };

  return (
    <div
      ref={ref}
      className={`transition-all duration-700 ease-out ${className} ${
        isVisible
          ? 'translate-x-0 translate-y-0 scale-100 opacity-100'
          : `opacity-0 ${directionClasses[direction]}`
      }`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

// Animated Counter with easing
export function AnimatedCounter({
  end,
  duration = 2000,
  suffix = '',
  prefix = '',
  className = '',
}: {
  end: number;
  duration?: number;
  suffix?: string;
  prefix?: string;
  className?: string;
}) {
  const { ref, isVisible } = useScrollAnimation();
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!isVisible) return;

    let startTime: number;
    const animate = (currentTime: number) => {
      if (!startTime) startTime = currentTime;
      const progress = Math.min((currentTime - startTime) / duration, 1);
      // Easing function for smooth animation
      const easeOutQuart = 1 - Math.pow(1 - progress, 4);
      setCount(Math.floor(easeOutQuart * end));
      if (progress < 1) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  }, [isVisible, end, duration]);

  return (
    <span ref={ref} className={className}>
      {prefix}
      {count.toLocaleString()}
      {suffix}
    </span>
  );
}

// Floating Card with 3D Effect
export function FloatingCard({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = (y - centerY) / 20;
    const rotateY = (centerX - x) / 20;

    cardRef.current.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
  };

  const handleMouseLeave = () => {
    if (!cardRef.current) return;
    cardRef.current.style.transform =
      'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
  };

  return (
    <div
      ref={cardRef}
      className={`transition-transform duration-300 ease-out ${className}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {children}
    </div>
  );
}

// Particle Background
export function ParticleBackground({ className = '' }: { className?: string }) {
  return (
    <div
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      {[...Array(20)].map((_, i) => (
        <div
          key={i}
          className="animate-float absolute h-2 w-2 rounded-full bg-blue-400/20"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            animationDelay: `${Math.random() * 5}s`,
            animationDuration: `${3 + Math.random() * 4}s`,
          }}
        />
      ))}
    </div>
  );
}

// Gradient Orb Animation
export function GradientOrbs() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="animate-morph-blob absolute -right-40 -top-40 h-96 w-96 rounded-full bg-gradient-to-br from-blue-400/30 to-purple-500/30 blur-3xl" />
      <div
        className="animate-morph-blob absolute -bottom-40 -left-40 h-96 w-96 rounded-full bg-gradient-to-br from-pink-400/30 to-orange-400/30 blur-3xl"
        style={{ animationDelay: '-4s' }}
      />
      <div
        className="animate-morph-blob absolute left-1/2 top-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-br from-cyan-400/20 to-blue-400/20 blur-3xl"
        style={{ animationDelay: '-2s' }}
      />
    </div>
  );
}

// Interactive Demo Preview
export function DemoPreview() {
  const [activeStep, setActiveStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  const steps = [
    {
      title: 'AI Asks Question',
      content: '"Tell me about a time you led a challenging project."',
      avatar: '🤖',
      type: 'ai',
    },
    {
      title: 'You Respond',
      content:
        '"In my previous role, I led the migration of our legacy system..."',
      avatar: '👤',
      type: 'user',
    },
    {
      title: 'AI Gives Feedback',
      content:
        'Great use of STAR method! Score: 85/100. Tip: Add more metrics.',
      avatar: '✨',
      type: 'feedback',
    },
  ];

  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % steps.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [isPlaying, steps.length]);

  return (
    <div className="relative overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-2xl">
      {/* Window Controls */}
      <div className="flex items-center gap-2 border-b border-gray-200 bg-gray-50 px-4 py-3">
        <div className="h-3 w-3 rounded-full bg-red-400" />
        <div className="h-3 w-3 rounded-full bg-yellow-400" />
        <div className="h-3 w-3 rounded-full bg-green-400" />
        <span className="ml-4 text-sm text-gray-500">InterviewAI Demo</span>
      </div>

      {/* Demo Content */}
      <div className="min-h-[300px] p-6">
        <div className="space-y-4">
          {steps.map((step, i) => (
            <div
              key={i}
              className={`flex gap-3 transition-all duration-500 ${
                i <= activeStep
                  ? 'translate-x-0 opacity-100'
                  : 'translate-x-4 opacity-0'
              }`}
              style={{ transitionDelay: `${i * 200}ms` }}
            >
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-full text-xl ${
                  step.type === 'ai'
                    ? 'bg-blue-100'
                    : step.type === 'user'
                      ? 'bg-purple-100'
                      : 'bg-green-100'
                }`}
              >
                {step.avatar}
              </div>
              <div
                className={`flex-1 rounded-2xl p-4 ${
                  step.type === 'ai'
                    ? 'border border-blue-100 bg-blue-50'
                    : step.type === 'user'
                      ? 'border border-purple-100 bg-purple-50'
                      : 'border border-green-100 bg-green-50'
                }`}
              >
                <p className="mb-1 text-xs font-medium text-gray-500">
                  {step.title}
                </p>
                <p className="text-sm text-gray-700">{step.content}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Progress Dots */}
        <div className="mt-6 flex justify-center gap-2">
          {steps.map((_, i) => (
            <button
              key={i}
              onClick={() => {
                setActiveStep(i);
                setIsPlaying(false);
              }}
              className={`h-2 w-2 rounded-full transition-all ${
                i === activeStep
                  ? 'w-6 bg-blue-500'
                  : 'bg-gray-300 hover:bg-gray-400'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

// Company Logo Marquee
export function CompanyMarquee() {
  const companies = [
    { name: 'Google', logo: '🔵' },
    { name: 'Microsoft', logo: '🟦' },
    { name: 'Amazon', logo: '🟠' },
    { name: 'Meta', logo: '🔷' },
    { name: 'Apple', logo: '⚪' },
    { name: 'Netflix', logo: '🔴' },
    { name: 'Spotify', logo: '🟢' },
    { name: 'Uber', logo: '⚫' },
    { name: 'Airbnb', logo: '🔶' },
    { name: 'Tesla', logo: '🔺' },
  ];

  return (
    <div className="relative overflow-hidden py-6">
      <div className="animate-marquee flex">
        {[...companies, ...companies].map((company, i) => (
          <div
            key={i}
            className="mx-8 flex items-center gap-2 whitespace-nowrap rounded-full border border-gray-200 bg-white/80 px-6 py-3 shadow-sm backdrop-blur-sm"
          >
            <span className="text-2xl">{company.logo}</span>
            <span className="font-medium text-gray-600">{company.name}</span>
          </div>
        ))}
      </div>
      {/* Gradient Overlays */}
      <div className="pointer-events-none absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-slate-50 to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-slate-50 to-transparent" />
    </div>
  );
}

// Testimonial Card with Animation
export function TestimonialCard({
  name,
  role,
  image,
  text,
  rating,
  delay = 0,
}: {
  name: string;
  role: string;
  image: string;
  text: string;
  rating: number;
  delay?: number;
}) {
  const { ref, isVisible } = useScrollAnimation();

  return (
    <div
      ref={ref}
      className={`rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition-all duration-700 ${
        isVisible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'
      }`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      <div className="mb-4 flex items-center gap-1">
        {[...Array(rating)].map((_, j) => (
          <span
            key={j}
            className="animate-pop-in text-yellow-400"
            style={{ animationDelay: `${j * 100}ms` }}
          >
            ⭐
          </span>
        ))}
      </div>
      <p className="mb-6 leading-relaxed text-gray-600">"{text}"</p>
      <div className="flex items-center gap-3">
        <div className="text-3xl">{image}</div>
        <div>
          <div className="font-semibold text-gray-900">{name}</div>
          <div className="text-sm text-gray-500">{role}</div>
        </div>
      </div>
    </div>
  );
}

// Pulsing Badge
export function PulsingBadge({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`relative inline-flex ${className}`}>
      <span className="absolute inset-0 animate-ping rounded-full bg-green-400 opacity-25" />
      <span className="relative inline-flex items-center gap-2 rounded-full border border-green-200 bg-green-50 px-4 py-2 text-sm font-medium text-green-700">
        {children}
      </span>
    </div>
  );
}

// Feature Card with Icon Animation
export function FeatureCard({
  icon,
  title,
  description,
  gradient,
  border,
  delay = 0,
}: {
  icon: string;
  title: string;
  description: string;
  gradient: string;
  border: string;
  delay?: number;
}) {
  const { ref, isVisible } = useScrollAnimation();
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div
      ref={ref}
      className={`bg-gradient-to-br ${gradient} rounded-2xl border p-6 ${border} cursor-pointer transition-all duration-500 ${
        isVisible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'
      } ${isHovered ? '-translate-y-2 scale-[1.02] shadow-xl' : 'shadow-sm'}`}
      style={{ transitionDelay: `${delay}ms` }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div
        className={`mb-4 text-4xl transition-transform duration-300 ${isHovered ? 'animate-heartbeat scale-125' : ''}`}
      >
        {icon}
      </div>
      <h3 className="mb-2 font-semibold text-gray-900">{title}</h3>
      <p className="text-sm text-gray-600">{description}</p>
    </div>
  );
}

export default {
  AnimatedSection,
  AnimatedCounter,
  FloatingCard,
  ParticleBackground,
  GradientOrbs,
  DemoPreview,
  CompanyMarquee,
  TestimonialCard,
  PulsingBadge,
  FeatureCard,
  useScrollAnimation,
};
