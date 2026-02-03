import { Attendance } from '@/attendance/domain/entities/attendance.entity';
import {
	AttendanceStatus,
	AttendanceType,
	LeaveRequestStatus
} from '@/attendance/domain/interface/types';
import {
	Attendance as PrismaAttendance,
	Employee,
	Organization,
	EmployeeManager,
	EmployeeShift,
	Shift,
	AttendanceMapping as PrismaAttendanceMapping,
	SwipeReport as PrismaSwipeReport
} from '@prisma/client';

// Type for Attendance with all required relations
type AttendanceWithRelations = PrismaAttendance & {
	employee: Employee & {
		manager:
			| (EmployeeManager & {
					manager: Employee;
			  })
			| null;
		employeeShift:
			| (EmployeeShift & {
					shift: Shift;
			  })
			| null;
	};
	organization: Organization;
	attendanceMappings: (PrismaAttendanceMapping & {
		swipeReport: PrismaSwipeReport;
	})[];
};

export class AttendanceMapper {
	static toDomain(prismaAttendance: AttendanceWithRelations): Attendance {
		// Extract manager details from employee.manager relation
		const managerData = prismaAttendance.employee.manager;
		const managerId = managerData?.managerId ?? '';
		const managerName = managerData?.manager.name ?? '';
		const managerPhoneNumber = managerData?.manager.phoneNumber || undefined;

		// Extract shift details from employee.employeeShift.shift relation
		const shiftData = prismaAttendance.employee.employeeShift!.shift;
		const shiftType = shiftData.name;
		const shiftStart = shiftData.sessionOneStartTime;
		const shiftEnd = shiftData.sessionTwoEndTime;

		// Note: lateGrace and earlyGrace are not stored in Shift table based on schema
		// If you need these, they might come from shift rules or organization rules
		const lateGrace = undefined;
		const earlyGrace = undefined;
		// Fetch all three fields from SwipeReport via attendanceMappings
		const importStatus = prismaAttendance.attendanceMappings[0]?.swipeReport
			?.status as AttendanceStatus;
		const attendanceType = prismaAttendance.attendanceMappings[0]?.swipeReport
			?.attendanceType as AttendanceType;
		const timeSpent = prismaAttendance.attendanceMappings[0]?.swipeReport?.timeSpent ?? null;

		const attendanceProps = {
			id: prismaAttendance.id,
			employeeId: prismaAttendance.employeeId,
			employeeName: prismaAttendance.employee.name,
			organizationId: prismaAttendance.organizationId,
			organizationName: prismaAttendance.organization.name,
			managerId,
			managerName,
			managerPhoneNumber,
			workDate: new Date(prismaAttendance.workDate),
			shiftType,
			shiftStart,
			shiftEnd,
			lateGrace,
			earlyGrace,
			leaveRequestStatus: undefined, // Not available in current schema
			inTime: prismaAttendance.inTime ?? undefined,
			outTime: prismaAttendance.outTime ?? undefined,
			importStatus: importStatus,
			status: prismaAttendance.status as AttendanceStatus | null,
			expectedStatus: prismaAttendance.expectedStatus as AttendanceStatus,
			isDiscrepancy: prismaAttendance.isDiscrepancy,
			isManagerActionTaken: prismaAttendance.isManagerActionTaken,
			updatedBy: prismaAttendance.updatedBy,
			attendanceType,
			timeSpent,
			createdAt: prismaAttendance.createdAt,
			updatedAt: prismaAttendance.updatedAt ?? undefined,
			deletedAt: prismaAttendance.deletedAt ?? undefined
		};
		// Pass attendanceType and timeSpent as transient fields to constructor
		return new Attendance(attendanceProps);
	}

	static toPersistence(
		attendance: Attendance
	): Omit<PrismaAttendance, 'createdAt' | 'updatedAt'> {
		// Note: toPersistence only returns the fields that exist in Attendance table
		// The related data (employee, shift, organization, manager) should be managed separately
		// attendanceType and timeSpent are stored in SwipeReport, not Attendance
		return {
			id: attendance.id,
			employeeId: attendance.employeeId,
			organizationId: attendance.organizationId,
			workDate: new Date(attendance.workDate),
			inTime: attendance.inTime ? new Date(attendance.inTime) : null,
			outTime: attendance.outTime ? new Date(attendance.outTime) : null,
			status: attendance.status,
			expectedStatus: attendance.expectedStatus,
			isDiscrepancy: attendance.isDiscrepancy,
			isManagerActionTaken: attendance.isManagerActionTaken,
			updatedBy: null,
			deletedAt: attendance.deletedAt ?? null
		};
	}

	static toPersistenceForUpdate(attendance: Attendance) {
		// For updates, we only update the fields that can change
		// attendanceType and timeSpent are not updated here (they come from SwipeReport)
		return {
			employeeId: attendance.employeeId,
			organizationId: attendance.organizationId,
			workDate: new Date(attendance.workDate),
			inTime: attendance.inTime ? new Date(attendance.inTime) : null,
			outTime: attendance.outTime ? new Date(attendance.outTime) : null,
			status: attendance.status,
			expectedStatus: attendance.expectedStatus,
			isDiscrepancy: attendance.isDiscrepancy,
			isManagerActionTaken: attendance.isManagerActionTaken,
			updatedBy: attendance.updatedBy,
			updatedAt: new Date()
		};
	}
}
