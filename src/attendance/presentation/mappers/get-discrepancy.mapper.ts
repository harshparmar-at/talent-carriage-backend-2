import { Attendance } from '@/attendance/domain/entities/attendance.entity';
import { GetDiscrepancyResponseDto } from '@/attendance/presentation/interfaces/get-discrepancy-response.dto';

export class GetDiscrepancyMapper {
	static toDto(discrepancy: Attendance[]): GetDiscrepancyResponseDto[] {
		return discrepancy.map((attendance) => {
			return {
				id: attendance.id,
				employeeId: attendance.employeeId,
				employeeName: attendance.employeeName,
				organizationId: attendance.organizationId,
				organizationName: attendance.organizationName,
				managerId: attendance.managerId,
				managerName: attendance.managerName,
				managerPhoneNumber: attendance.managerPhoneNumber,
				workDate: attendance.workDate.toISOString(),
				shiftType: attendance.shiftType,
				shiftStart: attendance.shiftStart.toISOString(),
				shiftEnd: attendance.shiftEnd.toISOString(),
				lateGrace: attendance.lateGrace,
				earlyGrace: attendance.earlyGrace,
				leaveRequestStatus: attendance.leaveRequestStatus,
				inTime: attendance.inTime?.toISOString(),
				outTime: attendance.outTime?.toISOString(),
				importStatus: attendance.importStatus,
				expectedStatus: attendance.expectedStatus,
				status: attendance.status,
				timeSpent: attendance.timeSpent?.toString(),
				attendanceType: attendance.attendanceType
			};
		});
	}
}
