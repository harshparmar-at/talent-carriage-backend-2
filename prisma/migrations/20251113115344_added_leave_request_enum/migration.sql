/*
  Warnings:

  - The `leave_request_status` column on the `attendance` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `leave_request_status` column on the `attendance_imports` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `leave_request_status` column on the `attendance_logs` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- CreateEnum
CREATE TYPE "LeaveRequestStatus" AS ENUM ('approved', 'pending', 'rejected', 'no_leave');

-- AlterTable
ALTER TABLE "attendance" DROP COLUMN "leave_request_status",
ADD COLUMN     "leave_request_status" "LeaveRequestStatus" NOT NULL DEFAULT 'no_leave';

-- AlterTable
ALTER TABLE "attendance_imports" DROP COLUMN "leave_request_status",
ADD COLUMN     "leave_request_status" "LeaveRequestStatus" NOT NULL DEFAULT 'no_leave';

-- AlterTable
ALTER TABLE "attendance_logs" DROP COLUMN "leave_request_status",
ADD COLUMN     "leave_request_status" "LeaveRequestStatus" NOT NULL DEFAULT 'no_leave';
