/*
  Warnings:

  - You are about to drop the column `clock_in_time` on the `attendance` table. All the data in the column will be lost.
  - You are about to drop the column `clock_out_time` on the `attendance` table. All the data in the column will be lost.
  - You are about to drop the column `early_departure_grace_minutes` on the `attendance` table. All the data in the column will be lost.
  - You are about to drop the column `employee_name` on the `attendance` table. All the data in the column will be lost.
  - You are about to drop the column `late_arrival_grace_minutes` on the `attendance` table. All the data in the column will be lost.
  - You are about to drop the column `leave_request_status` on the `attendance` table. All the data in the column will be lost.
  - You are about to drop the column `manager_email` on the `attendance` table. All the data in the column will be lost.
  - You are about to drop the column `manager_id` on the `attendance` table. All the data in the column will be lost.
  - You are about to drop the column `manager_name` on the `attendance` table. All the data in the column will be lost.
  - You are about to drop the column `organization_name` on the `attendance` table. All the data in the column will be lost.
  - You are about to drop the column `shift_end_time` on the `attendance` table. All the data in the column will be lost.
  - You are about to drop the column `shift_start_time` on the `attendance` table. All the data in the column will be lost.
  - You are about to drop the column `shift_type` on the `attendance` table. All the data in the column will be lost.
  - You are about to drop the column `clock_in_time` on the `attendance_logs` table. All the data in the column will be lost.
  - You are about to drop the column `clock_out_time` on the `attendance_logs` table. All the data in the column will be lost.
  - You are about to drop the column `deleted_at` on the `attendance_logs` table. All the data in the column will be lost.
  - You are about to drop the column `early_departure_grace_minutes` on the `attendance_logs` table. All the data in the column will be lost.
  - You are about to drop the column `employee_name` on the `attendance_logs` table. All the data in the column will be lost.
  - You are about to drop the column `late_arrival_grace_minutes` on the `attendance_logs` table. All the data in the column will be lost.
  - You are about to drop the column `leave_request_status` on the `attendance_logs` table. All the data in the column will be lost.
  - You are about to drop the column `manager_email` on the `attendance_logs` table. All the data in the column will be lost.
  - You are about to drop the column `manager_id` on the `attendance_logs` table. All the data in the column will be lost.
  - You are about to drop the column `manager_name` on the `attendance_logs` table. All the data in the column will be lost.
  - You are about to drop the column `organization_name` on the `attendance_logs` table. All the data in the column will be lost.
  - You are about to drop the column `shift_end_time` on the `attendance_logs` table. All the data in the column will be lost.
  - You are about to drop the column `shift_start_time` on the `attendance_logs` table. All the data in the column will be lost.
  - You are about to drop the column `shift_type` on the `attendance_logs` table. All the data in the column will be lost.
  - You are about to drop the column `updated_at` on the `attendance_logs` table. All the data in the column will be lost.
  - You are about to drop the column `attendance_import_id` on the `attendance_mapping` table. All the data in the column will be lost.
  - You are about to drop the `attendance_imports` table. If the table is not empty, all the data it contains will be lost.
  - Changed the type of `employee_id` on the `attendance` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `organization_id` on the `attendance` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `employee_id` on the `attendance_logs` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `organization_id` on the `attendance_logs` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Added the required column `swipe_report_id` to the `attendance_mapping` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "public"."attendance_mapping" DROP CONSTRAINT "attendance_mapping_attendance_import_id_fkey";

-- AlterTable
ALTER TABLE "attendance" DROP COLUMN "clock_in_time",
DROP COLUMN "clock_out_time",
DROP COLUMN "early_departure_grace_minutes",
DROP COLUMN "employee_name",
DROP COLUMN "late_arrival_grace_minutes",
DROP COLUMN "leave_request_status",
DROP COLUMN "manager_email",
DROP COLUMN "manager_id",
DROP COLUMN "manager_name",
DROP COLUMN "organization_name",
DROP COLUMN "shift_end_time",
DROP COLUMN "shift_start_time",
DROP COLUMN "shift_type",
ADD COLUMN     "in_time" TIMESTAMP(3),
ADD COLUMN     "out_time" TIMESTAMP(3),
DROP COLUMN "employee_id",
ADD COLUMN     "employee_id" UUID NOT NULL,
DROP COLUMN "organization_id",
ADD COLUMN     "organization_id" UUID NOT NULL;

-- AlterTable
ALTER TABLE "attendance_logs" DROP COLUMN "clock_in_time",
DROP COLUMN "clock_out_time",
DROP COLUMN "deleted_at",
DROP COLUMN "early_departure_grace_minutes",
DROP COLUMN "employee_name",
DROP COLUMN "late_arrival_grace_minutes",
DROP COLUMN "leave_request_status",
DROP COLUMN "manager_email",
DROP COLUMN "manager_id",
DROP COLUMN "manager_name",
DROP COLUMN "organization_name",
DROP COLUMN "shift_end_time",
DROP COLUMN "shift_start_time",
DROP COLUMN "shift_type",
DROP COLUMN "updated_at",
ADD COLUMN     "in_time" TIMESTAMP(3),
ADD COLUMN     "out_time" TIMESTAMP(3),
DROP COLUMN "employee_id",
ADD COLUMN     "employee_id" UUID NOT NULL,
DROP COLUMN "organization_id",
ADD COLUMN     "organization_id" UUID NOT NULL;

-- AlterTable
ALTER TABLE "attendance_mapping" DROP COLUMN "attendance_import_id",
ADD COLUMN     "swipe_report_id" UUID NOT NULL;

-- DropTable
DROP TABLE "public"."attendance_imports";

-- DropEnum
DROP TYPE "public"."LeaveRequestStatus";

-- CreateTable
CREATE TABLE "swipe_reports" (
    "id" UUID NOT NULL,
    "employee_id" UUID NOT NULL,
    "organization_id" UUID NOT NULL,
    "work_date" DATE NOT NULL,
    "in_time" TIMESTAMP(3),
    "out_time" TIMESTAMP(3),
    "status" "AttendanceStatus" NOT NULL,
    "is_attendance_processed" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "swipe_reports_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "employees" (
    "id" UUID NOT NULL,
    "organization_id" UUID NOT NULL,
    "code" VARCHAR(20) NOT NULL,
    "name" VARCHAR(200) NOT NULL,
    "department" VARCHAR(200) NOT NULL,
    "phone_number" VARCHAR(100) NOT NULL,
    "date_of_joining" DATE NOT NULL,
    "date_of_leaving" DATE NOT NULL,

    CONSTRAINT "employees_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "employee_penalty_days" (
    "id" UUID NOT NULL,
    "employee_id" UUID NOT NULL,
    "organization_id" UUID NOT NULL,
    "total_penalty_days" INTEGER NOT NULL,
    "incident_date" DATE NOT NULL,

    CONSTRAINT "employee_penalty_days_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "employee_manager" (
    "id" UUID NOT NULL,
    "employee_id" UUID NOT NULL,
    "manager_id" UUID NOT NULL,
    "organization_id" UUID NOT NULL,

    CONSTRAINT "employee_manager_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "organizations" (
    "id" UUID NOT NULL,
    "code" VARCHAR(20) NOT NULL,
    "name" VARCHAR(200) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "organizations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "shifts" (
    "id" UUID NOT NULL,
    "organization_id" UUID NOT NULL,
    "name" VARCHAR(200) NOT NULL,
    "session_one_start_time" TIME NOT NULL,
    "session_one_end_time" TIME NOT NULL,
    "session_two_start_time" TIME NOT NULL,
    "session_two_end_time" TIME NOT NULL,
    "half_day_hours" INTEGER NOT NULL,
    "full_day_hours" INTEGER NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "is_late_rule_applicable" BOOLEAN NOT NULL DEFAULT true,
    "is_early_rule_applicable" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "shifts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "employee_shifts" (
    "id" UUID NOT NULL,
    "employee_id" UUID NOT NULL,
    "shift_id" UUID NOT NULL,
    "organization_id" UUID NOT NULL,

    CONSTRAINT "employee_shifts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "rules" (
    "id" UUID NOT NULL,
    "name" VARCHAR(200) NOT NULL,
    "default_value" VARCHAR(200) NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "rules_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "organization_rules" (
    "id" UUID NOT NULL,
    "organization_id" UUID NOT NULL,
    "rule_id" UUID NOT NULL,
    "value" VARCHAR(200) NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "organization_rules_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "employee_manager_employee_id_key" ON "employee_manager"("employee_id");

-- CreateIndex
CREATE UNIQUE INDEX "employee_shifts_employee_id_key" ON "employee_shifts"("employee_id");

-- AddForeignKey
ALTER TABLE "swipe_reports" ADD CONSTRAINT "swipe_reports_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "swipe_reports" ADD CONSTRAINT "swipe_reports_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employees" ADD CONSTRAINT "employees_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employee_penalty_days" ADD CONSTRAINT "employee_penalty_days_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employee_penalty_days" ADD CONSTRAINT "employee_penalty_days_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employee_manager" ADD CONSTRAINT "employee_manager_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employee_manager" ADD CONSTRAINT "employee_manager_manager_id_fkey" FOREIGN KEY ("manager_id") REFERENCES "employees"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employee_manager" ADD CONSTRAINT "employee_manager_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shifts" ADD CONSTRAINT "shifts_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employee_shifts" ADD CONSTRAINT "employee_shifts_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employee_shifts" ADD CONSTRAINT "employee_shifts_shift_id_fkey" FOREIGN KEY ("shift_id") REFERENCES "shifts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employee_shifts" ADD CONSTRAINT "employee_shifts_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "organization_rules" ADD CONSTRAINT "organization_rules_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "organization_rules" ADD CONSTRAINT "organization_rules_rule_id_fkey" FOREIGN KEY ("rule_id") REFERENCES "rules"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "attendance_mapping" ADD CONSTRAINT "attendance_mapping_swipe_report_id_fkey" FOREIGN KEY ("swipe_report_id") REFERENCES "swipe_reports"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "attendance" ADD CONSTRAINT "attendance_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "attendance" ADD CONSTRAINT "attendance_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "attendance_logs" ADD CONSTRAINT "attendance_logs_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "attendance_logs" ADD CONSTRAINT "attendance_logs_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
