// Database client placeholder
// Prisma client will be available after running `npx prisma generate`
// For now, we use local storage through Zustand stores

// @ts-ignore - PrismaClient won't exist until `npx prisma generate` is run
let prisma: any = null;

try {
  // Try to import PrismaClient if it exists
  const { PrismaClient } = require('@prisma/client');

  const globalForPrisma = globalThis as unknown as {
    prisma: typeof PrismaClient | undefined
  }

  prisma = globalForPrisma.prisma ?? new PrismaClient();

  if (process.env.NODE_ENV !== 'production') {
    globalForPrisma.prisma = prisma;
  }
} catch (e) {
  // PrismaClient not available - using local storage mode
  console.log('Prisma not initialized - using local storage mode');
  prisma = null;
}

export { prisma };
export default prisma;
