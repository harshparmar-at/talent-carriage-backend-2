/*
  Warnings:

  - The `time_spent` column on the `attendance` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `time_spent` column on the `attendance_logs` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `time_spent` column on the `swipe_reports` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- AlterTable
ALTER TABLE "attendance" DROP COLUMN "time_spent",
ADD COLUMN     "time_spent" INTEGER;

-- AlterTable
ALTER TABLE "attendance_logs" DROP COLUMN "time_spent",
ADD COLUMN     "time_spent" INTEGER;

-- AlterTable
ALTER TABLE "swipe_reports" DROP COLUMN "time_spent",
ADD COLUMN     "time_spent" INTEGER;
