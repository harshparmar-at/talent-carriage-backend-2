/*
  Warnings:

  - You are about to drop the column `attendance_type` on the `attendance` table. All the data in the column will be lost.
  - You are about to drop the column `time_spent` on the `attendance` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "attendance" DROP COLUMN "attendance_type",
DROP COLUMN "time_spent";
