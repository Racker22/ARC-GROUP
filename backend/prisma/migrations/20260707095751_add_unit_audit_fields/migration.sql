-- AlterEnum
ALTER TYPE "UnitStatus" ADD VALUE 'RESERVED';

-- AlterTable
ALTER TABLE "Unit" ADD COLUMN     "createdBy" INTEGER,
ADD COLUMN     "isActive" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "updatedBy" INTEGER;
