-- CreateEnum
CREATE TYPE "manager_action_status" AS ENUM ('pending', 'resolved', 'rejected');

-- CreateTable
CREATE TABLE "attendance" (
    "id" UUID NOT NULL,
    "employee_id" VARCHAR(20) NOT NULL,
    "employee_name" VARCHAR(200) NOT NULL,
    "organization_id" VARCHAR(20) NOT NULL,
    "organization_name" VARCHAR(200) NOT NULL,
    "manager_id" VARCHAR(20) NOT NULL,
    "manager_name" VARCHAR(200) NOT NULL,
    "manager_email" VARCHAR(100),
    "work_date" DATE NOT NULL,
    "shift_type" VARCHAR(20) NOT NULL,
    "shift_start_time" TIME NOT NULL,
    "shift_end_time" TIME NOT NULL,
    "late_arrival_grace_minutes" INTEGER NOT NULL DEFAULT 0,
    "early_departure_grace_minutes" INTEGER NOT NULL DEFAULT 0,
    "leave_request_status" VARCHAR(20) NOT NULL DEFAULT 'Pending',
    "clock_in_time" TIMESTAMP(3),
    "clock_out_time" TIMESTAMP(3),
    "status" VARCHAR(20),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "attendance_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "discrepancy" (
    "id" UUID NOT NULL,
    "attendance_id" UUID NOT NULL,
    "expected_status" VARCHAR(20),
    "manager_action_status" "manager_action_status" NOT NULL DEFAULT 'pending',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "discrepancy_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "attendance_logs" (
    "id" UUID NOT NULL,
    "attendance_id" UUID NOT NULL,
    "employee_id" VARCHAR(20) NOT NULL,
    "employee_name" VARCHAR(200) NOT NULL,
    "organization_id" VARCHAR(20) NOT NULL,
    "organization_name" VARCHAR(200) NOT NULL,
    "manager_id" VARCHAR(20) NOT NULL,
    "manager_name" VARCHAR(200) NOT NULL,
    "manager_email" VARCHAR(100),
    "work_date" DATE NOT NULL,
    "shift_type" VARCHAR(20) NOT NULL,
    "shift_start_time" TIME NOT NULL,
    "shift_end_time" TIME NOT NULL,
    "late_arrival_grace_minutes" INTEGER NOT NULL DEFAULT 0,
    "early_departure_grace_minutes" INTEGER NOT NULL DEFAULT 0,
    "leave_request_status" VARCHAR(20) NOT NULL DEFAULT 'Pending',
    "clock_in_time" TIMESTAMP(3),
    "clock_out_time" TIMESTAMP(3),
    "status" VARCHAR(20),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),
    "deleted_at" TIMESTAMP(3),
    "logged_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "attendance_logs_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "discrepancy" ADD CONSTRAINT "discrepancy_attendance_id_fkey" FOREIGN KEY ("attendance_id") REFERENCES "attendance"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "attendance_logs" ADD CONSTRAINT "attendance_logs_attendance_id_fkey" FOREIGN KEY ("attendance_id") REFERENCES "attendance"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
