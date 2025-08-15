-- AlterTable
ALTER TABLE "public"."site_settings" ADD COLUMN     "customBodyScripts" TEXT,
ADD COLUMN     "customHeadScripts" TEXT,
ADD COLUMN     "googleAdsId" TEXT,
ADD COLUMN     "metaPixelId" TEXT;
