/*
  Warnings:

  - You are about to drop the `discrepancy` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `expected_status` to the `attendance` table without a default value. This is not possible if the table is not empty.
  - Added the required column `import_status` to the `attendance` table without a default value. This is not possible if the table is not empty.
  - Added the required column `import_status` to the `attendance_logs` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "public"."discrepancy" DROP CONSTRAINT "discrepancy_attendance_id_fkey";

-- AlterTable
ALTER TABLE "attendance" ADD COLUMN     "expected_status" "AttendanceStatus" NOT NULL,
ADD COLUMN     "import_status" VARCHAR(20) NOT NULL,
ADD COLUMN     "is_discrepancy" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "is_manager_action_taken" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "updated_by" VARCHAR(20);

-- AlterTable
ALTER TABLE "attendance_logs" ADD COLUMN     "expected_status" "AttendanceStatus",
ADD COLUMN     "import_status" VARCHAR(20) NOT NULL,
ADD COLUMN     "is_discrepancy" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "is_manager_action_taken" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "updated_by" VARCHAR(20);

-- DropTable
DROP TABLE "public"."discrepancy";

-- DropEnum
DROP TYPE "public"."manager_action_status";
