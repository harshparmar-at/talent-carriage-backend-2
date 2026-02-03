import { AttendanceRepository } from '@/attendance/domain/interface/repositories/attendance.repository';
import { AttendanceLogRepository } from '@/attendance/domain/interface/repositories/attendance-log.repository';
import { AttendanceLog } from '@/attendance/domain/entities/attendance-log.entity';
import { ResolveDiscrepancyDto } from '@/attendance/application/dtos/resolve-discrepancy.dto';

export class ResolveDiscrepancyUseCase {
	constructor(
		private readonly attendanceRepository: AttendanceRepository,
		private readonly attendanceLogRepository: AttendanceLogRepository
	) {}

	async execute(dto: ResolveDiscrepancyDto): Promise<void> {
		const { attendanceId, status, updatedBy } = dto;

		const attendance = (await this.attendanceRepository.findByIds([attendanceId]))[0];

		if (!attendance) {
			throw new Error(`Attendance record not found for ID: ${attendanceId}`);
		}

		const oldStatus = attendance.status;

		attendance.status = status;
		attendance.isManagerActionTaken = true;
		attendance.updatedBy = updatedBy;

		await this.attendanceRepository.update(attendance);

		const log = AttendanceLog.create({
			attendanceId: attendance.id,
			employeeId: attendance.employeeId,
			employeeName: attendance.employeeName,
			organizationId: attendance.organizationId,
			organizationName: attendance.organizationName,
			managerId: attendance.managerId,
			managerName: attendance.managerName,
			managerPhoneNumber: attendance.managerPhoneNumber,
			workDate: attendance.workDate,
			shiftType: attendance.shiftType,
			shiftStart: attendance.shiftStart,
			shiftEnd: attendance.shiftEnd,
			lateGrace: attendance.lateGrace,
			earlyGrace: attendance.earlyGrace,
			leaveRequestStatus: attendance.leaveRequestStatus,
			inTime: attendance.inTime,
			outTime: attendance.outTime,
			importStatus: oldStatus || attendance.expectedStatus,
			status: status,
			expectedStatus: attendance.expectedStatus,
			isManagerActionTaken: true,
			isDiscrepancy: attendance.isDiscrepancy,
			updatedBy: updatedBy,
			attendanceType: attendance.attendanceType,
			timeSpent: attendance.timeSpent,
			createdAt: new Date()
		});

		await this.attendanceLogRepository.bulkSave([log]);
	}
}
