-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "AttendanceStatus" ADD VALUE 'full_day';
ALTER TYPE "AttendanceStatus" ADD VALUE 'half_day';
ALTER TYPE "AttendanceStatus" ADD VALUE 'pending_s';
ALTER TYPE "AttendanceStatus" ADD VALUE 'lop';
ALTER TYPE "AttendanceStatus" ADD VALUE 'single_swipe';
ALTER TYPE "AttendanceStatus" ADD VALUE 'sl';
ALTER TYPE "AttendanceStatus" ADD VALUE 'pl';
ALTER TYPE "AttendanceStatus" ADD VALUE 'cl';
ALTER TYPE "AttendanceStatus" ADD VALUE 'half_day_cl';
ALTER TYPE "AttendanceStatus" ADD VALUE 'half_day_pl';
ALTER TYPE "AttendanceStatus" ADD VALUE 'half_day_sl';
ALTER TYPE "AttendanceStatus" ADD VALUE 'comp_off';
ALTER TYPE "AttendanceStatus" ADD VALUE 'pending_l';
ALTER TYPE "AttendanceStatus" ADD VALUE 'weekly_off_present';
