#!/bin/bash

# CareerCoach AI - Quick Setup Script
# This script automates the initial setup process

set -e  # Exit on any error

echo "🚀 CareerCoach AI - Quick Setup"
echo "================================"
echo ""

# Check prerequisites
echo "📋 Checking prerequisites..."

if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ from https://nodejs.org"
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js version must be 18 or higher. Current version: $(node -v)"
    exit 1
fi

echo "✅ Node.js $(node -v) detected"

# Install dependencies
echo ""
echo "📦 Installing dependencies..."
npm install

# Install specific packages
echo ""
echo "📦 Installing AI packages..."
cd packages/api
npm install groq-sdk
cd ../..

echo ""
echo "📦 Installing authentication packages..."
cd apps/web
npm install next-auth @auth/prisma-adapter
cd ../..

# Check for .env file
echo ""
echo "🔧 Checking environment configuration..."

if [ ! -f .env ]; then
    echo "⚠️  .env file not found. Creating from .env.example..."
    cp .env.example .env
    echo "✅ Created .env file"
    echo ""
    echo "⚠️  IMPORTANT: You need to configure .env with:"
    echo "   1. GROQ_API_KEY - Get free key at https://console.groq.com"
    echo "   2. DATABASE_URL - Get free PostgreSQL at https://neon.tech"
    echo "   3. NEXTAUTH_SECRET - Generate with: openssl rand -base64 32"
    echo ""
    read -p "Press Enter when you've updated .env file..."
else
    echo "✅ .env file exists"
fi

# Generate Prisma client
echo ""
echo "🗄️  Generating Prisma client..."
npm run db:generate

# Ask about database push
echo ""
read -p "Do you want to create database tables now? (y/n) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "🗄️  Creating database tables..."
    npm run db:push
    echo "✅ Database tables created"
else
    echo "⚠️  Skipped database setup. Run 'npm run db:push' when ready."
fi

# Success message
echo ""
echo "🎉 Setup complete!"
echo ""
echo "📝 Next steps:"
echo "   1. Make sure .env is configured:"
echo "      - GROQ_API_KEY (get from https://console.groq.com)"
echo "      - DATABASE_URL (get from https://neon.tech)"
echo "      - NEXTAUTH_SECRET (generate with: openssl rand -base64 32)"
echo ""
echo "   2. If you haven't created database tables yet:"
echo "      npm run db:push"
echo ""
echo "   3. Start development server:"
echo "      npm run dev"
echo ""
echo "   4. Open http://localhost:3000 in your browser"
echo ""
echo "📚 For more help:"
echo "   - SETUP_GUIDE.md - Detailed setup instructions"
echo "   - README.md - Full documentation"
echo "   - MIGRATION_GUIDE.md - Migrating from OpenAI"
echo ""
echo "✨ Happy coding!"
