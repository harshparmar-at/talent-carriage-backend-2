/*
  Warnings:

  - The `status` column on the `attendance` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `expected_status` column on the `discrepancy` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- CreateEnum
CREATE TYPE "AttendanceStatus" AS ENUM ('present', 'absent', 'on_approved_leave', 'pending_approval', 'weekly_off', 'holiday', 'unscheduled_work', 'incomplete_hours', 'late_coming', 'early_leaving', 'present_overtime', 'unauthorized_work');

-- AlterTable
ALTER TABLE "attendance" DROP COLUMN "status",
ADD COLUMN     "status" "AttendanceStatus";

-- AlterTable
ALTER TABLE "discrepancy" DROP COLUMN "expected_status",
ADD COLUMN     "expected_status" "AttendanceStatus";
