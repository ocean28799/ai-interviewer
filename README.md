# CareerCoach AI - Full-Stack Interview Preparation Platform

An AI-powered career coaching application built with **Next.js**, **tRPC**, **Prisma**, and **Groq AI** (free tier). Features AI mock interviews, job application tracking, and interview question bank.

## 🎯 Features

- **AI Mock Interviews** - Practice with AI interviewer using free Groq API
  - Behavioral, Technical, System Design interviews
  - Real-time feedback and scoring
  - Browser-based text-to-speech (no API costs)
  - Interview history and progress tracking

- **Job Application Tracker** - Manage your job search
  - Track applications through pipeline stages
  - Company information and notes
  - Interview scheduling and follow-ups

- **Question Bank** - Curated interview questions
  - Practice answers with AI feedback
  - Organize by category and difficulty
  - Save favorite questions

- **Analytics Dashboard** - Track your progress
  - Interview performance metrics
  - Application statistics
  - Improvement trends

## 🏗️ Project Structure

```
full-stack/
├── apps/
│   └── web/                 # Next.js frontend application
│       ├── app/
│       │   ├── api/         # API routes (NextAuth, tRPC)
│       │   ├── auth/        # Authentication pages
│       │   ├── jobs/        # Job tracking pages
│       │   ├── mock-interview/  # AI interview pages
│       │   ├── questions/   # Question bank pages
│       │   ├── lib/         # Utilities, tRPC, speech API
│       │   └── components/  # Shared components
│       └── ...
├── packages/
│   ├── api/                 # tRPC API backend
│   │   └── src/
│   │       ├── lib/
│   │       │   └── ai.ts    # Groq AI integration (FREE)
│   │       ├── routers/     # API route handlers
│   │       └── index.ts
│   └── db/                  # Prisma database
│       ├── prisma/
│       │   └── schema.prisma  # PostgreSQL schema
│       └── src/
│           └── index.ts
├── .env.example             # Environment variables template
└── ...
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- PostgreSQL database (free options: [Neon](https://neon.tech), [Supabase](https://supabase.com), [PlanetScale](https://planetscale.com))
- Groq API key (free: [console.groq.com](https://console.groq.com))

### Installation

1. **Clone and install dependencies**

   ```bash
   cd full-stack
   npm install
   ```

2. **Set up environment variables**

   ```bash
   cp .env.example .env
   ```

   Edit `.env` and configure:

   ```env
   # Required: Get free API key at https://console.groq.com
   GROQ_API_KEY=gsk_your_api_key_here

   # Required: PostgreSQL connection string
   # Get free database at https://neon.tech or https://supabase.com
   DATABASE_URL="postgresql://user:password@host:5432/careercoach?sslmode=require"

   # Required: Generate with: openssl rand -base64 32
   NEXTAUTH_SECRET=your_random_secret_here
   NEXTAUTH_URL=http://localhost:3000

   # Optional: OAuth providers
   GOOGLE_CLIENT_ID=...
   GOOGLE_CLIENT_SECRET=...
   GITHUB_CLIENT_ID=...
   GITHUB_CLIENT_SECRET=...
   ```

3. **Set up the database**

   ```bash
   # Generate Prisma client
   npm run db:generate

   # Create database tables
   npm run db:push

   # (Optional) Seed with sample data
   cd packages/db && npm run db:seed
   ```

4. **Start development**

   ```bash
   npm run dev
   ```

   Access the app at: http://localhost:3000

## 📚 Tech Stack

### Frontend

- **Next.js 14** - React framework with App Router
- **NextAuth.js** - Authentication with OAuth support
- **TailwindCSS** - Utility-first CSS framework
- **Framer Motion** - Animation library
- **Lottie** - Animation player
- **Web Speech API** - Browser-based text-to-speech (FREE)

### Backend

- **tRPC** - Type-safe API layer
- **Prisma** - Database ORM
- **PostgreSQL** - Production database
- **Groq SDK** - AI integration (FREE tier)

### AI Services (FREE Tier)

- **Groq API** - 14,400 requests/day, 6,000 tokens/minute
  - Model: Llama 3.1 70B (high quality responses)
  - Zero cost for personal projects
- **Web Speech API** - Browser-based TTS (no server costs)

### Tooling

- **TypeScript** - Type safety across the stack
- **Turborepo** - Monorepo build system
- **ESLint** - Code linting
- **Prettier** - Code formatting

## 🛠️ Available Scripts

### Root Level

```bash
npm run dev          # Start web app in development mode
npm run build        # Build all packages and apps
npm run lint         # Lint all packages
npm run clean        # Clean all build artifacts
npm run db:push      # Push database schema changes
npm run db:generate  # Generate Prisma client
```

### Individual Apps

```bash
# Frontend (apps/web)
cd apps/web
npm run dev          # Start Next.js dev server (port 3000)
npm run build        # Build for production
npm run start        # Start production server
```

## 🗄️ Database

The project uses **PostgreSQL** for production reliability and scalability.

### Free PostgreSQL Options

1. **Neon** (Recommended)
   - 0.5 GB storage free
   - Autoscaling, branching
   - Sign up: [neon.tech](https://neon.tech)

2. **Supabase**
   - 500 MB storage free
   - Built-in auth (can use later)
   - Sign up: [supabase.com](https://supabase.com)

3. **PlanetScale**
   - 5 GB storage free
   - MySQL-compatible
   - Sign up: [planetscale.com](https://planetscale.com)

### Database Migrations

```bash
# Development: Push schema changes
npm run db:push

# Production: Use migrations
npx prisma migrate dev --name migration_name
npx prisma migrate deploy
```

## 🔐 Authentication

The app uses NextAuth.js with multiple authentication strategies:

1. **Email/Password** (Development only)
2. **GitHub OAuth** (Optional)
3. **Google OAuth** (Optional)

### Setting up OAuth Providers

**GitHub:**

1. Go to GitHub Settings → Developer settings → OAuth Apps
2. Create new OAuth app
3. Set authorization callback URL: `http://localhost:3000/api/auth/callback/github`
4. Add credentials to `.env`

**Google:**

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create new project and enable Google+ API
3. Create OAuth 2.0 credentials
4. Set authorized redirect URI: `http://localhost:3000/api/auth/callback/google`
5. Add credentials to `.env`

## 🤖 AI Integration

### Groq API Setup (FREE)

1. Sign up at [console.groq.com](https://console.groq.com)
2. Generate API key (free tier: 14,400 requests/day)
3. Add to `.env`:
   ```env
   GROQ_API_KEY=gsk_your_api_key_here
   ```

### Features Using AI

- **Mock Interviews**: AI interviewer asks questions and provides feedback
- **Answer Scoring**: Automatic scoring of interview responses
- **Feedback Generation**: Constructive feedback on answers

### Text-to-Speech

The app uses browser-based Web Speech API for text-to-speech:

- Zero server costs
- Works offline
- Natural voices (depends on browser/OS)
- Implemented in `apps/web/app/lib/speech.ts`

## 🚀 Deployment

### Vercel (Recommended)

1. Push code to GitHub
2. Import project in [Vercel](https://vercel.com)
3. Configure environment variables
4. Deploy

### Environment Variables for Production

```env
# Database
DATABASE_URL=your_production_postgres_url

# AI
GROQ_API_KEY=your_groq_api_key

# Auth
NEXTAUTH_SECRET=your_production_secret
NEXTAUTH_URL=https://your-domain.com

# OAuth (optional)
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
GITHUB_CLIENT_ID=...
GITHUB_CLIENT_SECRET=...
```

## 📖 Best Practices Implemented

This project follows React and Next.js best practices from the included guides:

- **Bundle Size Optimization**: Direct imports, dynamic loading
- **Eliminating Waterfalls**: Parallel data fetching, Promise.all
- **Server-Side Performance**: React.cache, efficient data serialization
- **Client-Side Performance**: Functional setState, lazy initialization
- **Re-render Optimization**: Memoization, narrow dependencies
- **Code Quality**: TypeScript strict mode, ESLint rules

See [REACT-BEST-PRACTICES-AGENTS.md](REACT-BEST-PRACTICES-AGENTS.md) for detailed guidelines.

## 📝 License

MIT

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📁 Adding New Features

### Adding a new API endpoint

1. Create a new router in `packages/api/src/routers/`:

   ```typescript
   // packages/api/src/routers/user.ts
   import { z } from 'zod';
   import { router, publicProcedure } from '../trpc';

   export const userRouter = router({
     getAll: publicProcedure.query(({ ctx }) => {
       return ctx.prisma.user.findMany();
     }),
   });
   ```

2. Add to the app router in `packages/api/src/index.ts`:

   ```typescript
   import { userRouter } from './routers/user';

   export const appRouter = router({
     // ... existing routes
     user: userRouter,
   });
   ```

3. Use in your frontend:
   ```typescript
   const { data: users } = trpc.user.getAll.useQuery();
   ```

## 🚢 Deployment

### Frontend (Vercel)

```bash
cd apps/web
vercel deploy
```

### Backend (Railway/Render)

The Express server can be deployed to any Node.js hosting platform.

## 📝 License

MIT
