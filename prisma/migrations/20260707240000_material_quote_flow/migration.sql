-- CreateEnum
CREATE TYPE "MaterialOrderStatus" AS ENUM (
  'QUOTE_REQUESTED',
  'QUOTE_SENT',
  'QUOTE_EXPIRED',
  'ORDER_CONFIRMED',
  'IN_DELIVERY',
  'DELIVERED',
  'COMPLETED',
  'REJECTED',
  'CANCELLED'
);

-- AlterTable
ALTER TABLE "MaterialOrder" ADD COLUMN "quoteRequestedAt" TIMESTAMP(3),
ADD COLUMN "quoteDeadlineAt" TIMESTAMP(3),
ADD COLUMN "quotedUnitPrice" INTEGER,
ADD COLUMN "quotedTotalPrice" INTEGER,
ADD COLUMN "quotedAt" TIMESTAMP(3),
ADD COLUMN "quoteAcceptedAt" TIMESTAMP(3),
ADD COLUMN "depositAmount" INTEGER,
ADD COLUMN "balanceAmount" INTEGER,
ADD COLUMN "depositPaidAt" TIMESTAMP(3),
ADD COLUMN "deliveryOtp" TEXT,
ADD COLUMN "deliveryOtpGeneratedAt" TIMESTAMP(3),
ADD COLUMN "deliveryOtpVerifiedAt" TIMESTAMP(3),
ADD COLUMN "deliveredAt" TIMESTAMP(3);

ALTER TABLE "MaterialOrder" ALTER COLUMN "deliveryAddress" DROP NOT NULL;
ALTER TABLE "MaterialOrder" ALTER COLUMN "preferredDeliveryAt" DROP NOT NULL;
ALTER TABLE "MaterialOrder" ALTER COLUMN "unitPrice" SET DEFAULT 0;
ALTER TABLE "MaterialOrder" ALTER COLUMN "totalPrice" SET DEFAULT 0;

ALTER TABLE "MaterialOrder" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "MaterialOrder" ALTER COLUMN "status" TYPE "MaterialOrderStatus" USING (
  CASE "status"::text
    WHEN 'PENDING_ADMIN_APPROVAL' THEN 'QUOTE_REQUESTED'::"MaterialOrderStatus"
    WHEN 'WORKER_ASSIGNED' THEN 'QUOTE_SENT'::"MaterialOrderStatus"
    WHEN 'IN_PROGRESS' THEN 'IN_DELIVERY'::"MaterialOrderStatus"
    WHEN 'COMPLETED' THEN 'COMPLETED'::"MaterialOrderStatus"
    WHEN 'REJECTED' THEN 'REJECTED'::"MaterialOrderStatus"
    WHEN 'CANCELLED' THEN 'CANCELLED'::"MaterialOrderStatus"
    ELSE 'QUOTE_REQUESTED'::"MaterialOrderStatus"
  END
);
ALTER TABLE "MaterialOrder" ALTER COLUMN "status" SET DEFAULT 'QUOTE_REQUESTED';
