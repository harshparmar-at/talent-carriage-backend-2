import { Attendance, AttendanceProps } from '../../entities/attendance.entity';

export interface AttendanceRepository {
	findByEmployeeAndDate(employeeId: string, workDate: Date): Promise<Attendance | null>;
	bulkSave(attendances: AttendanceProps[]): Promise<void>;
	update(attendance: AttendanceProps): Promise<void>;
	findByIds(ids: string[]): Promise<Attendance[]>;
	findDiscrepancies(
		organizationId: string,
		managerId?: string,
		date?: Date,
		page?: number,
		limit?: number,
		isResolved?: boolean
	): Promise<{ data: Attendance[]; total: number }>;
	findExistingAttendances(
		criteria: { employeeId: string; workDate: Date }[]
	): Promise<Attendance[]>;
	bulkUpdate(attendances: AttendanceProps[]): Promise<void>;
}
