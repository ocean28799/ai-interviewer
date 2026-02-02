import type { CreateExpressContextOptions } from '@trpc/server/adapters/express';
import { prisma } from '@repo/db';

export const createContext = ({ req, res }: CreateExpressContextOptions) => {
  return {
    req,
    res,
    prisma,
  };
};

export type Context = Awaited<ReturnType<typeof createContext>>;
