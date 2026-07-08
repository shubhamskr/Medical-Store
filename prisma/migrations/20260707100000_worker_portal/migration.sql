CREATE TYPE "WorkerStatus" AS ENUM ('PENDING_APPROVAL', 'APPROVED', 'REJECTED', 'SUSPENDED');

CREATE TABLE "WorkerSequence" (
    "id" TEXT NOT NULL DEFAULT 'nestro_worker',
    "lastNumber" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "WorkerSequence_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Worker" (
    "id" TEXT NOT NULL,
    "workerNumber" TEXT NOT NULL,
    "workerSequence" INTEGER NOT NULL,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "mobile" TEXT NOT NULL,
    "email" TEXT,
    "gender" "Gender" NOT NULL,
    "address" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "pincode" TEXT,
    "primaryTrade" TEXT NOT NULL,
    "skills" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "experienceYears" INTEGER,
    "idProofType" TEXT,
    "idProofNumber" TEXT,
    "bankAccountName" TEXT,
    "bankAccountNumber" TEXT,
    "bankIfsc" TEXT,
    "bio" TEXT,
    "status" "WorkerStatus" NOT NULL DEFAULT 'PENDING_APPROVAL',
    "mobileVerified" BOOLEAN NOT NULL DEFAULT true,
    "emailVerified" BOOLEAN NOT NULL DEFAULT false,
    "approvedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Worker_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "Worker_workerNumber_key" ON "Worker"("workerNumber");
CREATE UNIQUE INDEX "Worker_workerSequence_key" ON "Worker"("workerSequence");
CREATE UNIQUE INDEX "Worker_mobile_key" ON "Worker"("mobile");
CREATE UNIQUE INDEX "Worker_email_key" ON "Worker"("email");
