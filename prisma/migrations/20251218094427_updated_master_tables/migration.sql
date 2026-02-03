/*
  Warnings:

  - You are about to drop the `employee_penalty_days` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "public"."employee_penalty_days" DROP CONSTRAINT "employee_penalty_days_employee_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."employee_penalty_days" DROP CONSTRAINT "employee_penalty_days_organization_id_fkey";

-- AlterTable
ALTER TABLE "employees" ALTER COLUMN "department" DROP NOT NULL,
ALTER COLUMN "phone_number" DROP NOT NULL;

-- AlterTable
ALTER TABLE "shifts" ALTER COLUMN "half_day_hours" SET DATA TYPE DOUBLE PRECISION,
ALTER COLUMN "full_day_hours" SET DATA TYPE DOUBLE PRECISION;

-- DropTable
DROP TABLE "public"."employee_penalty_days";

-- CreateTable
CREATE TABLE "employee_penalties" (
    "id" UUID NOT NULL,
    "employee_id" UUID NOT NULL,
    "organization_id" UUID NOT NULL,
    "incident_date" DATE NOT NULL,

    CONSTRAINT "employee_penalties_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "employee_penalties" ADD CONSTRAINT "employee_penalties_employee_id_fkey" FOREIGN KEY ("employee_id") REFERENCES "employees"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "employee_penalties" ADD CONSTRAINT "employee_penalties_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
