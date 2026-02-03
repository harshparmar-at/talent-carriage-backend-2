import { AttendanceLogRepository } from '@/attendance/domain/interface/repositories/attendance-log.repository';
import { AttendanceRepository } from '@/attendance/domain/interface/repositories/attendance.repository';
import { PrismaAttendanceLogRepository } from '@/attendance/infrastructure/repositories/prisma-attendance-log.repository';
import { PrismaAttendanceRepository } from '@/attendance/infrastructure/repositories/prisma-attendance.repository';
import { ResolveDiscrepancyUseCase } from '@/attendance/application/use-case/resolve-discrepancy/resolve-discrepancy.use-case';

export class ResolveDiscrepancyUseCaseFactory {
	static create(): ResolveDiscrepancyUseCase {
		const attendanceRepository: AttendanceRepository = new PrismaAttendanceRepository();
		const attendanceLogRepository: AttendanceLogRepository = new PrismaAttendanceLogRepository();
		return new ResolveDiscrepancyUseCase(attendanceRepository, attendanceLogRepository);
	}
}
