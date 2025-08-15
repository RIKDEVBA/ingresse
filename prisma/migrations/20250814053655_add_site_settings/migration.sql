/*
  Warnings:

  - You are about to drop the column `eventId` on the `ticket_lots` table. All the data in the column will be lost.
  - You are about to drop the column `convenienceFee` on the `ticket_types` table. All the data in the column will be lost.
  - You are about to drop the column `processingFee` on the `ticket_types` table. All the data in the column will be lost.
  - You are about to alter the column `basePrice` on the `ticket_types` table. The data in that column could be lost. The data in that column will be cast from `DoublePrecision` to `Decimal(65,30)`.
  - You are about to drop the `events` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[documentId]` on the table `pre_sale_signups` will be added. If there are existing duplicate values, this will fail.

*/
-- DropForeignKey
ALTER TABLE "public"."ticket_lots" DROP CONSTRAINT "ticket_lots_eventId_fkey";

-- AlterTable
ALTER TABLE "public"."pre_sale_signups" ALTER COLUMN "phone" DROP NOT NULL,
ALTER COLUMN "purchaseStatus" SET DEFAULT 'PENDING';

-- AlterTable
ALTER TABLE "public"."ticket_lots" DROP COLUMN "eventId",
ADD COLUMN     "feeType" TEXT NOT NULL DEFAULT 'PERCENTAGE',
ADD COLUMN     "feeValue" DECIMAL(65,30) NOT NULL DEFAULT 10.0;

-- AlterTable
ALTER TABLE "public"."ticket_types" DROP COLUMN "convenienceFee",
DROP COLUMN "processingFee",
ALTER COLUMN "basePrice" SET DATA TYPE DECIMAL(65,30);

-- DropTable
DROP TABLE "public"."events";

-- CreateTable
CREATE TABLE "public"."site_settings" (
    "id" TEXT NOT NULL,
    "maintenanceMode" BOOLEAN NOT NULL DEFAULT false,
    "countdownTarget" TIMESTAMP(3),
    "maintenanceTitle" TEXT NOT NULL DEFAULT 'A tripulação está preparando o navio...',
    "maintenanceText" TEXT NOT NULL DEFAULT 'As vendas para a jornada mais psicodélica do ano começarão em breve. Fique atento!',
    "accessPin" TEXT,

    CONSTRAINT "site_settings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "pre_sale_signups_documentId_key" ON "public"."pre_sale_signups"("documentId");
