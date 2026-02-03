-- AlterTable
ALTER TABLE "attendance" ALTER COLUMN "leave_request_status" DROP NOT NULL,
ALTER COLUMN "leave_request_status" DROP DEFAULT;
