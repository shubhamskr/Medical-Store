-- Customer ID sequence (01/Nestro, 02/Nestro, ...)
CREATE TABLE "CustomerSequence" (
    "id" TEXT NOT NULL DEFAULT 'nestro',
    "lastNumber" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "CustomerSequence_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "Customer" ADD COLUMN "customerNumber" TEXT;
ALTER TABLE "Customer" ADD COLUMN "customerSequence" INTEGER;

WITH numbered AS (
    SELECT id, ROW_NUMBER() OVER (ORDER BY "createdAt" ASC) AS rn
    FROM "Customer"
)
UPDATE "Customer" AS c
SET
    "customerSequence" = n.rn,
    "customerNumber" = LPAD(n.rn::text, 2, '0') || '/Nestro'
FROM numbered AS n
WHERE c.id = n.id;

INSERT INTO "CustomerSequence" ("id", "lastNumber")
SELECT 'nestro', COALESCE((SELECT MAX("customerSequence") FROM "Customer"), 0)
ON CONFLICT ("id") DO UPDATE SET "lastNumber" = EXCLUDED."lastNumber";

ALTER TABLE "Customer" ALTER COLUMN "customerNumber" SET NOT NULL;
ALTER TABLE "Customer" ALTER COLUMN "customerSequence" SET NOT NULL;

CREATE UNIQUE INDEX "Customer_customerNumber_key" ON "Customer"("customerNumber");
CREATE UNIQUE INDEX "Customer_customerSequence_key" ON "Customer"("customerSequence");
