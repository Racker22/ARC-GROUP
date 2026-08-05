/*
  Warnings:

  - You are about to drop the column `isPrimary` on the `UnitImage` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "UnitImage" DROP COLUMN "isPrimary",
ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "title" TEXT;
