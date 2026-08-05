-- CreateTable
CREATE TABLE "UnitDocument" (
    "id" SERIAL NOT NULL,
    "title" TEXT NOT NULL,
    "documentType" TEXT NOT NULL,
    "fileUrl" TEXT NOT NULL,
    "publicId" TEXT,
    "remarks" TEXT,
    "uploadedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "uploadedBy" INTEGER,
    "unitId" INTEGER NOT NULL,

    CONSTRAINT "UnitDocument_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "UnitDocument" ADD CONSTRAINT "UnitDocument_unitId_fkey" FOREIGN KEY ("unitId") REFERENCES "Unit"("id") ON DELETE CASCADE ON UPDATE CASCADE;
