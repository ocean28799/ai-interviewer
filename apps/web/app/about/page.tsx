'use client';

import { useState, useRef } from 'react';
import Link from 'next/link';
import { motion, useScroll, useTransform } from 'framer-motion';
import {
  MessageSquare,
  ArrowRight,
  Heart,
  Target,
  Users,
  Sparkles,
  Mail,
  Twitter,
  Linkedin,
  Zap,
  Shield,
  Globe,
  Star,
  Quote,
  CheckCircle,
} from 'lucide-react';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: 'easeOut' as const },
  },
};

export default function AboutPage() {
  const heroRef = useRef<HTMLDivElement>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-50">
      {/* Modern Header */}
      <header className="sticky top-0 z-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between sm:h-20">
            <Link href="/" className="group flex items-center gap-2 sm:gap-3">
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 shadow-lg shadow-blue-500/25 sm:h-11 sm:w-11"
              >
                <span className="text-xl sm:text-2xl">🎯</span>
              </motion.div>
              <span className="text-xl font-bold text-gray-900 sm:text-2xl">
                Interview
                <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  AI
                </span>
              </span>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden items-center md:flex">
              <div className="flex items-center gap-1 rounded-full border border-gray-100 bg-white/80 px-2 py-2 shadow-lg shadow-gray-200/50 backdrop-blur-xl">
                <Link
                  href="/"
                  className="rounded-full px-4 py-2 text-sm font-medium text-gray-600 transition-all hover:bg-gray-100 hover:text-gray-900"
                >
                  Home
                </Link>
                <Link
                  href="/resume"
                  className="rounded-full px-4 py-2 text-sm font-medium text-gray-600 transition-all hover:bg-gray-100 hover:text-gray-900"
                >
                  CV Builder
                </Link>
              </div>
            </nav>

            {/* Desktop CTA */}
            <div className="hidden md:block">
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Link
                  href="/mock-interview"
                  className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/25 transition-all hover:shadow-xl"
                >
                  Start Interview
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </motion.div>
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="rounded-xl border border-gray-100 bg-white/80 p-2 shadow-lg shadow-gray-200/50 backdrop-blur-xl md:hidden"
            >
              <div className="flex h-5 w-6 flex-col justify-between">
                <span
                  className={`block h-0.5 w-6 transform bg-gray-600 transition-all ${mobileMenuOpen ? 'translate-y-2 rotate-45' : ''}`}
                />
                <span
                  className={`block h-0.5 w-6 bg-gray-600 transition-all ${mobileMenuOpen ? 'opacity-0' : ''}`}
                />
                <span
                  className={`block h-0.5 w-6 transform bg-gray-600 transition-all ${mobileMenuOpen ? '-translate-y-2 -rotate-45' : ''}`}
                />
              </div>
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        <div
          className={`fixed inset-0 z-40 transition-all duration-300 md:hidden ${mobileMenuOpen ? 'visible' : 'invisible'}`}
        >
          <div
            className={`absolute inset-0 bg-black/20 backdrop-blur-sm transition-opacity ${mobileMenuOpen ? 'opacity-100' : 'opacity-0'}`}
            onClick={() => setMobileMenuOpen(false)}
          />
          <div
            className={`absolute right-0 top-0 h-full w-full max-w-sm transform bg-white shadow-2xl transition-transform ${mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'}`}
          >
            <div className="flex h-full flex-col px-6 pb-6 pt-20">
              <nav className="flex-1 space-y-2">
                <Link
                  href="/"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 rounded-xl px-4 py-3 text-gray-700 hover:bg-gray-100"
                >
                  <span className="text-xl">🏠</span>
                  <span className="font-medium">Home</span>
                </Link>
                <Link
                  href="/resume"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 rounded-xl px-4 py-3 text-gray-700 hover:bg-gray-100"
                >
                  <span className="text-xl">📄</span>
                  <span className="font-medium">CV Builder</span>
                </Link>
              </nav>
              <div className="border-t pt-6">
                <Link
                  href="/mock-interview"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-5 py-3 font-semibold text-white"
                >
                  Start Interview
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section
        ref={heroRef}
        className="relative overflow-hidden px-4 pb-16 pt-20 sm:px-6 lg:px-8"
      >
        {/* Animated background */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-[radial-gradient(45%_40%_at_50%_60%,rgba(99,102,241,0.1),transparent)]" />
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}
            className="absolute -right-40 -top-40 h-[500px] w-[500px] rounded-full bg-gradient-to-br from-purple-100/30 via-violet-100/20 to-transparent blur-3xl"
          />
        </div>

        <motion.div
          initial="hidden"
          animate="visible"
          variants={containerVariants}
          className="mx-auto max-w-3xl"
        >
          <motion.div variants={itemVariants} className="text-center">
            <motion.span
              whileHover={{ scale: 1.05 }}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-rose-50 to-pink-50 px-4 py-2 text-sm font-medium text-rose-700 ring-1 ring-inset ring-rose-700/10"
            >
              <Heart className="h-4 w-4 text-rose-500" />
              Our Story
            </motion.span>
          </motion.div>

          <motion.h1
            variants={itemVariants}
            className="mt-8 text-center text-4xl font-bold tracking-tight text-slate-900 sm:text-6xl"
          >
            Making Interview Prep
            <br />
            <span className="relative">
              <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 bg-clip-text text-transparent">
                Accessible to Everyone
              </span>
              <motion.span
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="absolute -right-6 -top-4 text-3xl"
              >
                ✨
              </motion.span>
            </span>
          </motion.h1>
        </motion.div>
      </section>

      {/* The Problem Section */}
      <section className="px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="prose prose-lg prose-slate mx-auto"
          >
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-red-100 to-orange-100">
                <Target className="h-6 w-6 text-red-600" />
              </div>
              <h2 className="m-0 text-2xl font-bold text-slate-900">
                The Problem We Saw
              </h2>
            </div>
            <p className="text-lg leading-relaxed text-slate-600">
              Interview coaching is expensive.{' '}
              <span className="font-semibold text-slate-900">
                Really expensive.
              </span>{' '}
              A single hour with a professional interview coach can cost
              $100-500. For many people—especially those just starting their
              careers or transitioning to new fields—this is simply out of
              reach.
            </p>
            <p className="text-lg leading-relaxed text-slate-600">
              Meanwhile, the stakes are high. A single interview can change the
              trajectory of your career. Missing out on your dream job because
              you weren't prepared enough? That's a pain we've felt firsthand.
            </p>
          </motion.div>
        </div>
      </section>

      {/* The Vision Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-50 via-indigo-50/30 to-violet-50/30 px-4 py-20 sm:px-6 lg:px-8">
        {/* Decorative elements */}
        <div className="absolute left-0 top-0 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-100/40 blur-3xl" />
        <div className="absolute bottom-0 right-0 h-72 w-72 translate-x-1/2 translate-y-1/2 rounded-full bg-violet-100/40 blur-3xl" />

        <div className="relative mx-auto max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="prose prose-lg prose-slate mx-auto"
          >
            <div className="mb-6 flex items-center gap-3">
              <motion.div
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-100 to-purple-100"
              >
                <Sparkles className="h-6 w-6 text-violet-600" />
              </motion.div>
              <h2 className="m-0 text-2xl font-bold text-slate-900">
                Our Vision
              </h2>
            </div>
            <p className="text-lg leading-relaxed text-slate-600">
              We believe everyone deserves a fair shot at their dream job.
              That's why we built an AI-powered interview coach that costs less
              than a cup of coffee.
            </p>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="my-8 rounded-2xl bg-white p-6 shadow-lg ring-1 ring-slate-200/60"
            >
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-100 to-green-100">
                  <span className="text-3xl font-bold text-emerald-600">
                    $1
                  </span>
                </div>
                <div>
                  <p className="m-0 text-xl font-bold text-slate-900">
                    = 15 minutes
                  </p>
                  <p className="m-0 text-sm text-slate-500">
                    No subscriptions. No hidden fees. No gatekeeping.
                  </p>
                </div>
              </div>
            </motion.div>

            <p className="text-lg leading-relaxed text-slate-600">
              Our AI interviewer is trained on thousands of real interview
              scenarios. It adapts to your responses, asks follow-up questions,
              and provides genuine feedback—just like a human coach would, but
              at a fraction of the cost.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Why It Matters Section */}
      <section className="px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="prose prose-lg prose-slate mx-auto"
          >
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-100 to-indigo-100">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
              <h2 className="m-0 text-2xl font-bold text-slate-900">
                Why This Matters
              </h2>
            </div>
            <p className="text-lg leading-relaxed text-slate-600">
              Practice is the secret weapon of successful interviewing. The more
              you practice, the more confident you become. The more confident
              you are, the better you perform.
            </p>
            <p className="text-lg leading-relaxed text-slate-600">
              But not everyone has friends in the industry to practice with. Not
              everyone can afford a coach. Not everyone has the connections to
              get insider tips.
            </p>
            <p className="text-lg leading-relaxed text-slate-600">
              <span className="font-semibold text-slate-900">
                We're here to level that playing field.
              </span>{' '}
              Whether you're a first-generation college student, a career
              changer, or anyone who just wants to get better at interviews—we
              want to be in your corner.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Values Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-50 via-white to-indigo-50/20 px-4 py-24 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-16 text-center"
          >
            <span className="mb-4 inline-block rounded-full bg-indigo-100 px-4 py-1.5 text-sm font-medium text-indigo-700">
              Our Values
            </span>
            <h2 className="text-3xl font-bold text-slate-900 sm:text-4xl">
              What We Believe In
            </h2>
          </motion.div>

          <div className="grid gap-6 sm:grid-cols-3">
            {[
              {
                title: 'Accessibility',
                description:
                  'Quality interview prep should be available to everyone, regardless of their financial situation.',
                icon: Heart,
                color: 'from-rose-500 to-pink-600',
                bgLight: 'from-rose-100 to-pink-100',
              },
              {
                title: 'Transparency',
                description:
                  'Simple pricing you can understand. Pay for what you use, nothing more.',
                icon: Target,
                color: 'from-amber-500 to-orange-600',
                bgLight: 'from-amber-100 to-orange-100',
              },
              {
                title: 'Empowerment',
                description:
                  'We want to give you the tools and confidence to land the job you deserve.',
                icon: Sparkles,
                color: 'from-violet-500 to-purple-600',
                bgLight: 'from-violet-100 to-purple-100',
              },
            ].map((value, index) => (
              <motion.div
                key={value.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1, duration: 0.5 }}
                whileHover={{ y: -8, scale: 1.02 }}
                className="group rounded-3xl bg-white p-8 shadow-lg shadow-slate-200/50 ring-1 ring-slate-200/60 transition-all hover:shadow-xl"
              >
                <motion.div
                  whileHover={{ scale: 1.1, rotate: -5 }}
                  className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${value.color} shadow-lg`}
                >
                  <value.icon className="h-7 w-7 text-white" />
                </motion.div>
                <h3 className="mt-6 text-xl font-bold text-slate-900 transition-colors group-hover:text-indigo-600">
                  {value.title}
                </h3>
                <p className="mt-3 leading-relaxed text-slate-600">
                  {value.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="px-4 py-24 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <span className="mb-4 inline-block rounded-full bg-indigo-100 px-4 py-1.5 text-sm font-medium text-indigo-700">
              Contact Us
            </span>
            <h2 className="text-3xl font-bold text-slate-900 sm:text-4xl">
              Get in Touch
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-lg text-slate-600">
              Have questions, feedback, or just want to say hi? We'd love to
              hear from you.
            </p>

            <div className="mt-10 flex flex-wrap justify-center gap-4">
              {[
                {
                  href: 'mailto:hello@aiinterviewcoach.com',
                  icon: Mail,
                  label: 'Email us',
                  color: 'from-blue-500 to-cyan-500',
                },
                {
                  href: 'https://twitter.com',
                  icon: Twitter,
                  label: 'Twitter',
                  color: 'from-sky-400 to-blue-500',
                },
                {
                  href: 'https://linkedin.com',
                  icon: Linkedin,
                  label: 'LinkedIn',
                  color: 'from-blue-600 to-indigo-600',
                },
              ].map((item, index) => (
                <motion.a
                  key={item.label}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ y: -4, scale: 1.05 }}
                  href={item.href}
                  target={item.href.startsWith('mailto') ? undefined : '_blank'}
                  rel={
                    item.href.startsWith('mailto')
                      ? undefined
                      : 'noopener noreferrer'
                  }
                  className="group flex items-center gap-3 rounded-2xl bg-white px-6 py-4 shadow-lg ring-1 ring-slate-200/60 transition-all hover:shadow-xl"
                >
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${item.color}`}
                  >
                    <item.icon className="h-5 w-5 text-white" />
                  </div>
                  <span className="font-medium text-slate-700 group-hover:text-slate-900">
                    {item.label}
                  </span>
                </motion.a>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-600 px-4 py-24 sm:px-6 lg:px-8">
        {/* Animated background patterns */}
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0id2hpdGUiIHN0cm9rZS13aWR0aD0iMC41IiBzdHJva2Utb3BhY2l0eT0iMC4xIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-40" />
          <motion.div
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.3, 0.5, 0.3],
            }}
            transition={{ duration: 8, repeat: Infinity }}
            className="absolute -right-40 -top-40 h-96 w-96 rounded-full bg-white/10 blur-3xl"
          />
          <motion.div
            animate={{
              scale: [1.2, 1, 1.2],
              opacity: [0.2, 0.4, 0.2],
            }}
            transition={{ duration: 10, repeat: Infinity }}
            className="absolute -bottom-40 -left-40 h-96 w-96 rounded-full bg-white/10 blur-3xl"
          />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="relative mx-auto max-w-3xl text-center"
        >
          <motion.div
            initial={{ scale: 0 }}
            whileInView={{ scale: 1 }}
            viewport={{ once: true }}
            transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
            className="mb-6 inline-flex items-center justify-center"
          >
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-sm">
              <Sparkles className="h-8 w-8 text-white" />
            </div>
          </motion.div>

          <h2 className="text-3xl font-bold text-white sm:text-4xl lg:text-5xl">
            Ready to Start Practicing?
          </h2>
          <p className="mt-4 text-xl text-indigo-100">
            Your next great interview is just a practice session away.
          </p>

          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.98 }}>
            <Link
              href="/mock-interview"
              className="group mt-10 inline-flex items-center gap-3 rounded-2xl bg-white px-10 py-5 text-lg font-bold text-indigo-600 shadow-2xl shadow-black/20 transition-all hover:bg-indigo-50"
            >
              Start Practicing Now
              <motion.div
                animate={{ x: [0, 4, 0] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                <ArrowRight className="h-5 w-5" />
              </motion.div>
            </Link>
          </motion.div>

          <p className="mt-6 text-sm text-indigo-200">
            No credit card required to get started
          </p>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-gradient-to-b from-white to-slate-50 px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-8 sm:flex-row">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="flex items-center gap-3"
          >
            <motion.div
              whileHover={{ rotate: 360 }}
              transition={{ duration: 0.5 }}
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 shadow-lg shadow-indigo-500/30"
            >
              <MessageSquare className="h-5 w-5 text-white" />
            </motion.div>
            <span className="text-lg font-bold text-slate-900">
              AI Interview Coach
            </span>
          </motion.div>

          <nav className="flex gap-8 text-sm font-medium">
            {[
              { href: '/', label: 'Home' },
              { href: '/mock-interview', label: 'Practice' },
              { href: '/about', label: 'About' },
            ].map((link, index) => (
              <motion.div
                key={link.href}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <Link
                  href={link.href}
                  className="text-slate-600 transition-colors hover:text-indigo-600"
                >
                  {link.label}
                </Link>
              </motion.div>
            ))}
          </nav>

          <motion.p
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="text-sm text-slate-500"
          >
            © {new Date().getFullYear()} AI Interview Coach
          </motion.p>
        </div>
      </footer>
    </div>
  );
}
