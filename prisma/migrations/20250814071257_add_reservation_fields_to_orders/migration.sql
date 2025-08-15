-- AlterTable
ALTER TABLE "public"."orders" ADD COLUMN     "reservationId" TEXT,
ADD COLUMN     "reservationStatus" TEXT DEFAULT 'pending';
