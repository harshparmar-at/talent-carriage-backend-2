import { AttendanceStatus, AttendanceType, LeaveRequestStatus } from '@/attendance/domain/interface/types';

export interface GetDiscrepancyResponseDto {
	id: string;
	employeeId: string;
	employeeName: string;
	organizationId: string;
	organizationName: string;
	managerId: string;
	managerName: string;
	managerPhoneNumber?: string;
	workDate: string;
	shiftType: string;
	shiftStart: string;
	shiftEnd: string;
	lateGrace?: number;
	earlyGrace?: number;
	leaveRequestStatus?: LeaveRequestStatus;
	inTime?: string;
	outTime?: string;
	importStatus: AttendanceStatus;
	expectedStatus: AttendanceStatus;
	status: AttendanceStatus | null;
	timeSpent?: string;
	attendanceType: AttendanceType;
}
