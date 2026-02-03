-- AlterTable
ALTER TABLE "attendance_logs" ALTER COLUMN "leave_request_status" DROP NOT NULL,
ALTER COLUMN "leave_request_status" DROP DEFAULT;
