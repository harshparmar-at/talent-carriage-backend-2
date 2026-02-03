import { AttendanceStatus, AttendanceType } from '@/attendance/domain/interface/types';

export interface GetSwipeRecordsResponseDto {
	id: string;
	employeeId: string;
	employeeName: string;
	organizationId: string;
	organizationName: string;
	managerId: string;
	managerName: string;
	workDate: string;
	shiftType: string;
	shiftStart: string;
	shiftEnd: string;
	inTime?: string;
	outTime?: string;
	status: AttendanceStatus;
	attendanceType: AttendanceType;
	timeSpent?: string;
}
