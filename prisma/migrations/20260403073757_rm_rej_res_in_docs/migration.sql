/*
  Warnings:

  - You are about to drop the column `RejectionReason` on the `ExpertDocument` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "ExpertDocument" DROP COLUMN "RejectionReason",
ADD COLUMN     "rejectionReason" TEXT;
