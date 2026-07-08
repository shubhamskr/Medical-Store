-- AlterTable
ALTER TABLE "ServiceOrder" ADD COLUMN "reviewText" TEXT;

ALTER TABLE "MaterialOrder" ADD COLUMN "rating" INTEGER,
ADD COLUMN "ratedAt" TIMESTAMP(3),
ADD COLUMN "reviewText" TEXT;
