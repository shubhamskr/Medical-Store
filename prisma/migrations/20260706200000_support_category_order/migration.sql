CREATE TYPE "SupportCategory" AS ENUM ('ORDER_RELATED', 'GENERAL_QUERY', 'WEBSITE_RELATED');

ALTER TABLE "SupportTicket" ADD COLUMN "category" "SupportCategory";
ALTER TABLE "SupportTicket" ADD COLUMN "orderId" TEXT;

UPDATE "SupportTicket" SET "category" = 'GENERAL_QUERY' WHERE "category" IS NULL;

ALTER TABLE "SupportTicket" ALTER COLUMN "category" SET NOT NULL;

CREATE INDEX "SupportTicket_orderId_idx" ON "SupportTicket"("orderId");

ALTER TABLE "SupportTicket" ADD CONSTRAINT "SupportTicket_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "ServiceOrder"("id") ON DELETE SET NULL ON UPDATE CASCADE;
