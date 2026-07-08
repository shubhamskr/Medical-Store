-- CreateEnum
CREATE TYPE "CustomerStatus" AS ENUM ('ACTIVE', 'PAUSED', 'SUSPENDED');

-- AlterEnum
ALTER TYPE "WorkerStatus" ADD VALUE 'PAUSED';

-- AlterTable
ALTER TABLE "Customer" ADD COLUMN "status" "CustomerStatus" NOT NULL DEFAULT 'ACTIVE';
