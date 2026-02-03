import { AttendanceStatus } from '@/attendance/domain/interface/types';

export interface ResolveDiscrepancyDto {
	attendanceId: string;
	status: AttendanceStatus;
	updatedBy: string;
}
