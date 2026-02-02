/*
  Warnings:

  - You are about to drop the column `creditsAdded` on the `Payment` table. All the data in the column will be lost.
  - You are about to drop the column `description` on the `Payment` table. All the data in the column will be lost.
  - You are about to drop the column `stripePaymentId` on the `Payment` table. All the data in the column will be lost.
  - You are about to drop the column `userId` on the `Payment` table. All the data in the column will be lost.
  - You are about to drop the `Account` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `MockInterview` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `MockInterviewMessage` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Question` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Session` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Subscription` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `UsageTracking` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `User` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `UserAnswer` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `VerificationToken` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[stripeSessionId]` on the table `Payment` will be added. If there are existing duplicate values, this will fail.

*/
-- DropForeignKey
ALTER TABLE "Account" DROP CONSTRAINT "Account_userId_fkey";

-- DropForeignKey
ALTER TABLE "MockInterview" DROP CONSTRAINT "MockInterview_userId_fkey";

-- DropForeignKey
ALTER TABLE "MockInterviewMessage" DROP CONSTRAINT "MockInterviewMessage_mockInterviewId_fkey";

-- DropForeignKey
ALTER TABLE "Payment" DROP CONSTRAINT "Payment_userId_fkey";

-- DropForeignKey
ALTER TABLE "Question" DROP CONSTRAINT "Question_userId_fkey";

-- DropForeignKey
ALTER TABLE "Session" DROP CONSTRAINT "Session_userId_fkey";

-- DropForeignKey
ALTER TABLE "Subscription" DROP CONSTRAINT "Subscription_userId_fkey";

-- DropForeignKey
ALTER TABLE "UsageTracking" DROP CONSTRAINT "UsageTracking_userId_fkey";

-- DropForeignKey
ALTER TABLE "UserAnswer" DROP CONSTRAINT "UserAnswer_questionId_fkey";

-- DropForeignKey
ALTER TABLE "UserAnswer" DROP CONSTRAINT "UserAnswer_userId_fkey";

-- DropIndex
DROP INDEX "Payment_stripePaymentId_key";

-- DropIndex
DROP INDEX "Payment_userId_idx";

-- AlterTable
ALTER TABLE "Payment" DROP COLUMN "creditsAdded",
DROP COLUMN "description",
DROP COLUMN "stripePaymentId",
DROP COLUMN "userId",
ADD COLUMN     "email" TEXT,
ADD COLUMN     "minutesPurchased" INTEGER NOT NULL DEFAULT 15,
ADD COLUMN     "sessionToken" TEXT,
ADD COLUMN     "stripePaymentIntentId" TEXT,
ADD COLUMN     "stripeSessionId" TEXT,
ALTER COLUMN "status" SET DEFAULT 'pending';

-- DropTable
DROP TABLE "Account";

-- DropTable
DROP TABLE "MockInterview";

-- DropTable
DROP TABLE "MockInterviewMessage";

-- DropTable
DROP TABLE "Question";

-- DropTable
DROP TABLE "Session";

-- DropTable
DROP TABLE "Subscription";

-- DropTable
DROP TABLE "UsageTracking";

-- DropTable
DROP TABLE "User";

-- DropTable
DROP TABLE "UserAnswer";

-- DropTable
DROP TABLE "VerificationToken";

-- CreateTable
CREATE TABLE "InterviewSession" (
    "id" TEXT NOT NULL,
    "sessionToken" TEXT NOT NULL,
    "type" TEXT NOT NULL DEFAULT 'GENERAL',
    "status" TEXT NOT NULL DEFAULT 'PENDING_PAYMENT',
    "targetRole" TEXT,
    "targetCompany" TEXT,
    "difficulty" TEXT NOT NULL DEFAULT 'INTERMEDIATE',
    "minutesPurchased" INTEGER NOT NULL DEFAULT 15,
    "minutesUsed" INTEGER NOT NULL DEFAULT 0,
    "startedAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "expiresAt" TIMESTAMP(3),
    "score" INTEGER,
    "feedback" TEXT,
    "conversation" JSONB NOT NULL DEFAULT '[]',
    "paymentId" TEXT,
    "email" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "InterviewSession_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "InterviewSession_sessionToken_key" ON "InterviewSession"("sessionToken");

-- CreateIndex
CREATE UNIQUE INDEX "InterviewSession_paymentId_key" ON "InterviewSession"("paymentId");

-- CreateIndex
CREATE INDEX "InterviewSession_sessionToken_idx" ON "InterviewSession"("sessionToken");

-- CreateIndex
CREATE INDEX "InterviewSession_status_idx" ON "InterviewSession"("status");

-- CreateIndex
CREATE UNIQUE INDEX "Payment_stripeSessionId_key" ON "Payment"("stripeSessionId");

-- CreateIndex
CREATE INDEX "Payment_sessionToken_idx" ON "Payment"("sessionToken");

-- CreateIndex
CREATE INDEX "Payment_stripeSessionId_idx" ON "Payment"("stripeSessionId");
