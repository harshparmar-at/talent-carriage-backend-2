/*
  Warnings:

  - A unique constraint covering the columns `[employee_id,work_date]` on the table `swipe_reports` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "swipe_reports_employee_id_work_date_key" ON "swipe_reports"("employee_id", "work_date");
