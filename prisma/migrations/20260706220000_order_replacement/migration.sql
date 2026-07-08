ALTER TABLE "ServiceOrder" ADD COLUMN "replacementCount" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "ServiceOrder" ADD COLUMN "replacementRequestedAt" TIMESTAMP(3);
ALTER TABLE "ServiceOrder" ADD COLUMN "replacementReason" TEXT;
ALTER TABLE "ServiceOrder" ADD COLUMN "previousWorkerName" TEXT;
