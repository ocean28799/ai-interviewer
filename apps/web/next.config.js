/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ['@repo/api', '@repo/db'],
  experimental: {
    // Optimize barrel file imports for better bundle size
    // This automatically transforms barrel imports to direct imports at build time
    optimizePackageImports: ['lucide-react', 'framer-motion'],
  },
};

module.exports = nextConfig;
