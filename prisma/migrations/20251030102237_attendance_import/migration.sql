-- CreateTable
CREATE TABLE "attendance_imports" (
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
    "leave_request_status" VARCHAR(20),
    "clock_in_time" TIMESTAMP(3),
    "clock_out_time" TIMESTAMP(3),
    "status" VARCHAR(20) NOT NULL,
    "is_attendance_processed" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "attendance_imports_pkey" PRIMARY KEY ("id")
);
