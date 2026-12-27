/*
  Warnings:

  - You are about to drop the column `Phone` on the `Inquiry` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Inquiry" DROP COLUMN "Phone",
ADD COLUMN     "phone" TEXT;
