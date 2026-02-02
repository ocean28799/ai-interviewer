-- AlterTable
ALTER TABLE "Payment" ADD COLUMN     "creditsAdded" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "Subscription" ADD COLUMN     "creditBalance" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "totalCreditsAdded" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "UsageTracking" ADD COLUMN     "creditsSpent" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "minutesUsed" INTEGER NOT NULL DEFAULT 0;
