import { AttendanceMappingRepository } from '@/attendance/domain/interface/repositories/attendance-mapping.repository';
import { prisma } from '@/shared/infrastructure/database/prisma-client';
import { AttendanceMappingMapper } from '../mappers/attendance-mapping.mapper';
import { AttendanceMapping } from '@/attendance/domain/interface/types';

export class PrismaAttendanceMappingRepository implements AttendanceMappingRepository {
	async bulkSave(mappings: AttendanceMapping[]): Promise<void> {
		if (mappings.length === 0) {
			return;
		}

		const data = mappings.map((mapping) => AttendanceMappingMapper.toPersistence(mapping));

		await prisma.attendanceMapping.createMany({
			data
		});
	}
}
