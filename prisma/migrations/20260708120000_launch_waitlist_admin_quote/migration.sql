-- AlterTable
ALTER TABLE "Customer" ADD COLUMN "city" TEXT;

-- AlterTable
ALTER TABLE "MaterialOrder" ADD COLUMN "adminQuoteNotes" TEXT;

-- CreateEnum
CREATE TYPE "LaunchWaitlistRole" AS ENUM ('CUSTOMER', 'WORKER');

-- CreateTable
CREATE TABLE "LaunchWaitlist" (
    "id" TEXT NOT NULL,
    "role" "LaunchWaitlistRole" NOT NULL,
    "city" TEXT NOT NULL,
    "mobile" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LaunchWaitlist_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "LaunchWaitlist_role_idx" ON "LaunchWaitlist"("role");

-- CreateIndex
CREATE UNIQUE INDEX "LaunchWaitlist_role_mobile_city_key" ON "LaunchWaitlist"("role", "mobile", "city");
