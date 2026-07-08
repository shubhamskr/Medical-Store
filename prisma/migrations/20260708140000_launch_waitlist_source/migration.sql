-- CreateEnum
CREATE TYPE "LaunchWaitlistSource" AS ENUM ('LOGIN', 'HOMEPAGE');

-- AlterTable
ALTER TABLE "LaunchWaitlist" ADD COLUMN "source" "LaunchWaitlistSource" NOT NULL DEFAULT 'LOGIN';
ALTER TABLE "LaunchWaitlist" ADD COLUMN "name" TEXT;

-- DropIndex
DROP INDEX "LaunchWaitlist_role_mobile_city_key";

-- CreateIndex
CREATE UNIQUE INDEX "LaunchWaitlist_source_role_mobile_city_key" ON "LaunchWaitlist"("source", "role", "mobile", "city");
CREATE INDEX "LaunchWaitlist_source_idx" ON "LaunchWaitlist"("source");
