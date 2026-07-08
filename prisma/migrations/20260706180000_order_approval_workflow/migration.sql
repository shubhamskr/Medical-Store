-- Clear legacy orders before schema change
DELETE FROM "ServiceOrder";

-- Create OrderSequence table
CREATE TABLE "OrderSequence" (
    "year" INTEGER NOT NULL,
    "lastNumber" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "OrderSequence_pkey" PRIMARY KEY ("year")
);

-- Drop old enum and recreate
ALTER TABLE "ServiceOrder" DROP COLUMN IF EXISTS "address";

ALTER TABLE "ServiceOrder" ADD COLUMN "orderYear" INTEGER;
ALTER TABLE "ServiceOrder" ADD COLUMN "orderSequence" INTEGER;
ALTER TABLE "ServiceOrder" ADD COLUMN "visitAddress" TEXT;
ALTER TABLE "ServiceOrder" ADD COLUMN "preferredVisitAt" TIMESTAMP(3);
ALTER TABLE "ServiceOrder" ADD COLUMN "assignedWorkerName" TEXT;
ALTER TABLE "ServiceOrder" ADD COLUMN "customerMessage" TEXT;
ALTER TABLE "ServiceOrder" ADD COLUMN "approvedAt" TIMESTAMP(3);

-- Migrate enum values
ALTER TYPE "ServiceOrderStatus" RENAME TO "ServiceOrderStatus_old";

CREATE TYPE "ServiceOrderStatus" AS ENUM (
  'PENDING_ADMIN_APPROVAL',
  'WORKER_ASSIGNED',
  'IN_PROGRESS',
  'COMPLETED',
  'CANCELLED',
  'REJECTED'
);

ALTER TABLE "ServiceOrder"
  ALTER COLUMN "status" DROP DEFAULT,
  ALTER COLUMN "status" TYPE "ServiceOrderStatus"
    USING (
      CASE "status"::text
        WHEN 'REQUESTED' THEN 'PENDING_ADMIN_APPROVAL'
        WHEN 'CONFIRMED' THEN 'WORKER_ASSIGNED'
        ELSE "status"::text
      END
    )::"ServiceOrderStatus",
  ALTER COLUMN "status" SET DEFAULT 'PENDING_ADMIN_APPROVAL';

DROP TYPE "ServiceOrderStatus_old";

-- Set NOT NULL on new columns (safe after delete)
ALTER TABLE "ServiceOrder" ALTER COLUMN "orderYear" SET NOT NULL;
ALTER TABLE "ServiceOrder" ALTER COLUMN "orderSequence" SET NOT NULL;
ALTER TABLE "ServiceOrder" ALTER COLUMN "visitAddress" SET NOT NULL;
ALTER TABLE "ServiceOrder" ALTER COLUMN "preferredVisitAt" SET NOT NULL;

CREATE INDEX "ServiceOrder_status_idx" ON "ServiceOrder"("status");
CREATE UNIQUE INDEX "ServiceOrder_orderYear_orderSequence_key" ON "ServiceOrder"("orderYear", "orderSequence");
