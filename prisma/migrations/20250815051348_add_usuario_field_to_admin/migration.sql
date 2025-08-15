/*
  Warnings:

  - A unique constraint covering the columns `[usuario]` on the table `admins` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "public"."admins" ADD COLUMN     "usuario" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "admins_usuario_key" ON "public"."admins"("usuario");
