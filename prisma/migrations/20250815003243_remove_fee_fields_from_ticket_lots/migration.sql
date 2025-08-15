/*
  Warnings:

  - You are about to drop the column `feeApplication` on the `ticket_lots` table. All the data in the column will be lost.
  - You are about to drop the column `feeType` on the `ticket_lots` table. All the data in the column will be lost.
  - You are about to drop the column `feeValue` on the `ticket_lots` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "public"."ticket_lots" DROP COLUMN "feeApplication",
DROP COLUMN "feeType",
DROP COLUMN "feeValue";
