/*
  Warnings:

  - You are about to drop the column `changedBy` on the `PriceHistory` table. All the data in the column will be lost.
  - You are about to drop the column `code` on the `Tower` table. All the data in the column will be lost.
  - You are about to drop the column `description` on the `Unit` table. All the data in the column will be lost.
  - You are about to drop the column `floorArea` on the `Unit` table. All the data in the column will be lost.
  - You are about to drop the column `floorPlanUrl` on the `Unit` table. All the data in the column will be lost.
  - You are about to drop the column `isFeatured` on the `Unit` table. All the data in the column will be lost.
  - You are about to drop the column `loadingPercentage` on the `Unit` table. All the data in the column will be lost.
  - You are about to drop the column `parking` on the `Unit` table. All the data in the column will be lost.
  - You are about to drop the column `superBuiltupArea` on the `Unit` table. All the data in the column will be lost.
  - You are about to drop the column `virtualTourUrl` on the `Unit` table. All the data in the column will be lost.
  - You are about to drop the column `displayOrder` on the `UnitImage` table. All the data in the column will be lost.
  - Added the required column `updatedAt` to the `Tower` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `Unit` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "Booking" DROP CONSTRAINT "Booking_leadId_fkey";

-- DropForeignKey
ALTER TABLE "Booking" DROP CONSTRAINT "Booking_projectId_fkey";

-- AlterTable
ALTER TABLE "Booking" ALTER COLUMN "bookingDate" DROP DEFAULT,
ALTER COLUMN "bookingStatus" DROP DEFAULT;

-- AlterTable
ALTER TABLE "PriceHistory" DROP COLUMN "changedBy",
ADD COLUMN     "remarks" TEXT;

-- AlterTable
ALTER TABLE "Tower" DROP COLUMN "code",
ADD COLUMN     "totalFloors" INTEGER,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL;

-- AlterTable
ALTER TABLE "Unit" DROP COLUMN "description",
DROP COLUMN "floorArea",
DROP COLUMN "floorPlanUrl",
DROP COLUMN "isFeatured",
DROP COLUMN "loadingPercentage",
DROP COLUMN "parking",
DROP COLUMN "superBuiltupArea",
DROP COLUMN "virtualTourUrl",
ADD COLUMN     "otherCharges" BIGINT,
ADD COLUMN     "parkingCount" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "parkingType" TEXT,
ADD COLUMN     "possessionDate" TIMESTAMP(3),
ADD COLUMN     "remarks" TEXT,
ADD COLUMN     "saleableArea" DOUBLE PRECISION,
ADD COLUMN     "terraceArea" DOUBLE PRECISION,
ADD COLUMN     "unitCode" TEXT,
ADD COLUMN     "unitType" TEXT,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL;

-- AlterTable
ALTER TABLE "UnitImage" DROP COLUMN "displayOrder";

-- AddForeignKey
ALTER TABLE "Booking" ADD CONSTRAINT "Booking_leadId_fkey" FOREIGN KEY ("leadId") REFERENCES "Lead"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Booking" ADD CONSTRAINT "Booking_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
