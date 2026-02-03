/*
  Warnings:

  - Added the required column `attendance_type` to the `attendance` table without a default value. This is not possible if the table is not empty.
  - Added the required column `attendance_type` to the `attendance_logs` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "AttendanceType" AS ENUM ('FullAttendance', 'NoAttendance', 'SinglePunch');

-- AlterTable
ALTER TABLE "attendance" ADD COLUMN     "attendance_type" "AttendanceType" NOT NULL,
ADD COLUMN     "time_spent" TIME;

-- AlterTable
ALTER TABLE "attendance_logs" ADD COLUMN     "attendance_type" "AttendanceType" NOT NULL,
ADD COLUMN     "time_spent" TIME;

-- AlterTable
ALTER TABLE "swipe_reports" ADD COLUMN     "attendance_type" "AttendanceType" NOT NULL DEFAULT 'FullAttendance',
ADD COLUMN     "time_spent" TIME;
