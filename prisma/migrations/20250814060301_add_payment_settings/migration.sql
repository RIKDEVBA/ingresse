-- CreateTable
CREATE TABLE "public"."payment_settings" (
    "id" TEXT NOT NULL,
    "mpPublicKey" TEXT,
    "mpAccessToken" TEXT,
    "mpWebhookSecret" TEXT,
    "hostUrl" TEXT,
    "lastUpdated" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedBy" TEXT,

    CONSTRAINT "payment_settings_pkey" PRIMARY KEY ("id")
);
