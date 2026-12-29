-- AlterTable
ALTER TABLE "invoices" ADD COLUMN     "billingMonth" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "ElectricReading_meterId_readingDate_key" ON "ElectricReading"("meterId", "readingDate");

-- CreateIndex
CREATE UNIQUE INDEX "invoices_tenantId_billingMonth_key" ON "invoices"("tenantId", "billingMonth");
