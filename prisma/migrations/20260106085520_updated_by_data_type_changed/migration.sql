/*
  Warnings:

  - The `updated_by` column on the `attendance` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The `updated_by` column on the `attendance_logs` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- DropIndex
DROP INDEX "public"."swipe_reports_employee_id_work_date_key";

-- AlterTable
ALTER TABLE "attendance" DROP COLUMN "updated_by",
ADD COLUMN     "updated_by" UUID;

-- AlterTable
ALTER TABLE "attendance_logs" DROP COLUMN "updated_by",
ADD COLUMN     "updated_by" UUID;
