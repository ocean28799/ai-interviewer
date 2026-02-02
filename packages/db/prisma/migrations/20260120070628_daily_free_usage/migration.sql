/*
  Warnings:

  - You are about to drop the column `freeTrialUsed` on the `User` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "InterviewSession" ADD COLUMN     "isDailyFree" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "User" DROP COLUMN "freeTrialUsed",
ADD COLUMN     "lastFreeUsage" TIMESTAMP(3),
ADD COLUMN     "password" TEXT;
