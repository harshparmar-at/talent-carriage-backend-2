/*
  Warnings:

  - You are about to drop the column `import_status` on the `attendance` table. All the data in the column will be lost.
  - The `status` column on the `attendance_logs` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - Changed the type of `status` on the `attendance_imports` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Made the column `expected_status` on table `attendance_logs` required. This step will fail if there are existing NULL values in that column.
  - Changed the type of `import_status` on the `attendance_logs` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- AlterTable
ALTER TABLE "attendance" DROP COLUMN "import_status";

-- AlterTable
ALTER TABLE "attendance_imports" DROP COLUMN "status",
ADD COLUMN     "status" "AttendanceStatus" NOT NULL;

-- AlterTable
ALTER TABLE "attendance_logs" DROP COLUMN "status",
ADD COLUMN     "status" "AttendanceStatus",
ALTER COLUMN "expected_status" SET NOT NULL,
DROP COLUMN "import_status",
ADD COLUMN     "import_status" "AttendanceStatus" NOT NULL;

-- CreateTable
CREATE TABLE "attendance_mapping" (
    "id" UUID NOT NULL,
    "attendance_import_id" UUID NOT NULL,
    "attendance_id" UUID NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "attendance_mapping_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "attendance_mapping" ADD CONSTRAINT "attendance_mapping_attendance_import_id_fkey" FOREIGN KEY ("attendance_import_id") REFERENCES "attendance_imports"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "attendance_mapping" ADD CONSTRAINT "attendance_mapping_attendance_id_fkey" FOREIGN KEY ("attendance_id") REFERENCES "attendance"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
