-- AlterTable
ALTER TABLE "public"."orders" ADD COLUMN     "installments" INTEGER,
ADD COLUMN     "issuerId" TEXT,
ADD COLUMN     "paymentMethodId" TEXT,
ADD COLUMN     "paymentTypeId" TEXT;
