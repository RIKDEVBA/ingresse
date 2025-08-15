-- AlterTable
ALTER TABLE "public"."orders" ADD COLUMN     "voucherSentAt" TIMESTAMP(3),
ADD COLUMN     "voucherSentBy" TEXT;

-- CreateTable
CREATE TABLE "public"."backblaze_settings" (
    "id" TEXT NOT NULL,
    "keyId" TEXT,
    "keyName" TEXT,
    "applicationKey" TEXT,
    "bucketName" TEXT,
    "endpoint" TEXT DEFAULT 'https://s3.us-west-002.backblazeb2.com',
    "lastUpdated" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedBy" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "backblaze_settings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."backup_history" (
    "id" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "fileSize" TEXT,
    "duration" TEXT,
    "status" TEXT NOT NULL,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),
    "createdBy" TEXT NOT NULL,
    "errorMessage" TEXT,
    "b2Uploaded" BOOLEAN NOT NULL DEFAULT false,
    "b2Url" TEXT,
    "scriptOutput" TEXT,

    CONSTRAINT "backup_history_pkey" PRIMARY KEY ("id")
);
