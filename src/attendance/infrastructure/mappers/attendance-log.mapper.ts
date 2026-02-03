import { AttendanceLog } from '@/attendance/domain/entities/attendance-log.entity';
import { AttendanceType } from '@/attendance/domain/interface/types';

export class AttendanceLogMapper {
	static toPersistence(log: AttendanceLog) {
		// Note: toPersistence only returns the fields that exist in AttendanceLog table
		// The related data (employee, organization, manager, shift) should be managed separately
		return {
			id: log.id,
			attendanceId: log.attendanceId,
			employeeId: log.employeeId,
			organizationId: log.organizationId,
			workDate: new Date(log.workDate),
			inTime: log.inTime ? new Date(log.inTime) : null,
			outTime: log.outTime ? new Date(log.outTime) : null,
			status: log.status,
			importStatus: log.importStatus,
			expectedStatus: log.expectedStatus,
			isDiscrepancy: log.isDiscrepancy,
			isManagerActionTaken: log.isManagerActionTaken,
			updatedBy: log.updatedBy,
			loggedAt: log.loggedAt,
			attendanceType: log.attendanceType as AttendanceType,
			timeSpent: log.timeSpent || null,
			createdAt: log.createdAt
		};
	}
}
