-- AlterTable
ALTER TABLE "public"."orders" ADD COLUMN     "promoterId" TEXT;

-- CreateTable
CREATE TABLE "public"."promoters" (
    "id" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "documentId" TEXT NOT NULL,
    "referralCode" TEXT NOT NULL,
    "commissionRate" DECIMAL(65,30) NOT NULL DEFAULT 5.0,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "promoters_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "promoters_email_key" ON "public"."promoters"("email");

-- CreateIndex
CREATE UNIQUE INDEX "promoters_documentId_key" ON "public"."promoters"("documentId");

-- CreateIndex
CREATE UNIQUE INDEX "promoters_referralCode_key" ON "public"."promoters"("referralCode");

-- AddForeignKey
ALTER TABLE "public"."orders" ADD CONSTRAINT "orders_promoterId_fkey" FOREIGN KEY ("promoterId") REFERENCES "public"."promoters"("id") ON DELETE SET NULL ON UPDATE CASCADE;
