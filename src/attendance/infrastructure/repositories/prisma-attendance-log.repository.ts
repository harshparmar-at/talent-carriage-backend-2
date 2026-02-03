import { AttendanceLogRepository } from '@/attendance/domain/interface/repositories/attendance-log.repository';
import { AttendanceLog } from '@/attendance/domain/entities/attendance-log.entity';
import { prisma } from '@/shared/infrastructure/database/prisma-client';
import { AttendanceLogMapper } from '../mappers/attendance-log.mapper';

export class PrismaAttendanceLogRepository implements AttendanceLogRepository {
	async bulkSave(logs: AttendanceLog[]): Promise<void> {
		if (logs.length === 0) {
			return;
		}

		const data = logs.map((log) => AttendanceLogMapper.toPersistence(log));

		await prisma.attendanceLog.createMany({
			data
		});
	}
}
