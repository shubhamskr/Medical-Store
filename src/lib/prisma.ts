import { PrismaClient } from "@prisma/client";

const PRISMA_SCHEMA_VERSION = "20260708140000";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
  prismaVersion?: string;
};

function createPrismaClient() {
  return new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });
}

function getPrismaClient() {
  const cached = globalForPrisma.prisma;
  const versionMatch = globalForPrisma.prismaVersion === PRISMA_SCHEMA_VERSION;
  if (cached && versionMatch && typeof cached.launchWaitlist?.findMany === "function") {
    return cached;
  }
  if (cached) {
    cached.$disconnect().catch(() => {});
  }
  const client = createPrismaClient();
  if (process.env.NODE_ENV !== "production") {
    globalForPrisma.prisma = client;
    globalForPrisma.prismaVersion = PRISMA_SCHEMA_VERSION;
  }
  return client;
}

export const prisma = getPrismaClient();
