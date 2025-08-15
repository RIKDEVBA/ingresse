-- CreateTable
CREATE TABLE "public"."payment_fees" (
    "id" TEXT NOT NULL,
    "creditCardPercentage" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "creditCardFixed" DECIMAL(65,30) NOT NULL DEFAULT 4.00,
    "pixFixed" DECIMAL(65,30) NOT NULL DEFAULT 1.00,
    "feeApplication" TEXT NOT NULL DEFAULT 'PER_TICKET',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "payment_fees_pkey" PRIMARY KEY ("id")
);
