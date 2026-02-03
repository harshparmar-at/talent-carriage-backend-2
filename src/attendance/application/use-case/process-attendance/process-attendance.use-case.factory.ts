import { ProcessAttendanceUseCase } from './process-attendance.use-case';
import { PrismaSwipeReportRepository } from '@/attendance/infrastructure/repositories/prisma-swipe-report.repository';
import { PrismaAttendanceLogRepository } from '@/attendance/infrastructure/repositories/prisma-attendance-log.repository';
import { PrismaAttendanceRepository } from '@/attendance/infrastructure/repositories/prisma-attendance.repository';
import { PrismaAttendanceMappingRepository } from '@/attendance/infrastructure/repositories/prisma-attendance-mapping.repository';
import { PrismaOrganizationRuleRepository } from '@/attendance/infrastructure/repositories/prisma-organization-rule.repository';
import { KvgAttendanceRuleEngineService } from '@/attendance/domain/services/kvg-attendance-rule-engine.service';

export class ProcessAttendanceUseCaseFactory {
	create() {
		const attendanceRepository = new PrismaAttendanceRepository();
		const attendanceLogRepository = new PrismaAttendanceLogRepository();
		const swipeReportRepository = new PrismaSwipeReportRepository();
		const attendanceMappingRepository = new PrismaAttendanceMappingRepository();
		const organizationRuleRepository = new PrismaOrganizationRuleRepository();
		const attendanceRuleEngineService = new KvgAttendanceRuleEngineService();

		return new ProcessAttendanceUseCase(
			attendanceRepository,
			organizationRuleRepository,
			attendanceLogRepository,
			swipeReportRepository,
			attendanceMappingRepository,
			attendanceRuleEngineService
		);
	}
}
