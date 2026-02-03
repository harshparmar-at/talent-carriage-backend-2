import { GetDiscrepancyUseCase } from './get-discrepancy.use-case';
import { PrismaAttendanceRepository } from '@/attendance/infrastructure/repositories/prisma-attendance.repository';

export class GetDiscrepancyUseCaseFactory {
	create() {
		const attendanceRepository = new PrismaAttendanceRepository();

		return new GetDiscrepancyUseCase(attendanceRepository);
	}
}
