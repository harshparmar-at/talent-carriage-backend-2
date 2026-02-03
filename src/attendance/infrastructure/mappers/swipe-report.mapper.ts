import { SwipeReport } from '@/attendance/domain/entities/swipe-report.entity';
import { AttendanceStatus, AttendanceType } from '@/attendance/domain/interface/types';
import {
	SwipeReport as PrismaSwipeReport,
	Employee,
	Organization,
	EmployeeManager,
	EmployeeShift,
	Shift
} from '@prisma/client';

// Type for SwipeReport with all required relations
type SwipeReportWithRelations = PrismaSwipeReport & {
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
};

export class SwipeReportMapper {
	static toDomain(prismaSwipeReport: SwipeReportWithRelations): SwipeReport {
		// Extract manager details from employee.manager relation
		const managerData = prismaSwipeReport.employee.manager;
		const managerId = managerData?.managerId ?? '';
		const managerName = managerData?.manager.name ?? '';
		const managerPhoneNumber = managerData?.manager.phoneNumber || undefined;

		// Extract shift details from employee.employeeShift.shift relation
		const shiftData = prismaSwipeReport.employee.employeeShift!.shift;
		const shiftType = shiftData?.name ?? '';
		const shiftStart = shiftData?.sessionOneStartTime;
		const shiftEnd = shiftData?.sessionTwoEndTime;

		// Note: lateGrace and earlyGrace are not stored in Shift table based on schema
		// If you need these, they might come from shift rules or organization rules
		// For now, setting them as undefined
		const lateGrace = undefined;
		const earlyGrace = undefined;

		const swipeRecordProps = {
			id: prismaSwipeReport.id,
			employeeId: prismaSwipeReport.employeeId,
			employeeName: prismaSwipeReport.employee.name,
			organizationId: prismaSwipeReport.organizationId,
			organizationName: prismaSwipeReport.organization.name,
			managerId,
			managerName,
			managerPhoneNumber,
			workDate: prismaSwipeReport.workDate,
			shiftType,
			shiftStart,
			shiftEnd,
			lateGrace,
			earlyGrace,
			inTime: prismaSwipeReport.inTime ?? undefined,
			outTime: prismaSwipeReport.outTime ?? undefined,
			status: prismaSwipeReport.status as AttendanceStatus,
			isAttendanceProcessed: prismaSwipeReport.isAttendanceProcessed,
			createdAt: prismaSwipeReport.createdAt,
			updatedAt: prismaSwipeReport.updatedAt ?? undefined,
			attendanceType: prismaSwipeReport.attendanceType as AttendanceType,
			timeSpent: prismaSwipeReport.timeSpent,
			deletedAt: prismaSwipeReport.deletedAt
		};
		return new SwipeReport(swipeRecordProps);
	}

	static toPersistence(
		swipeRecord: SwipeReport
	): Omit<PrismaSwipeReport, 'createdAt' | 'updatedAt'> {
		// Note: toPersistence only returns the fields that exist in SwipeReport table
		// The related data (employee, shift, organization, manager) should be managed separately
		return {
			id: swipeRecord.id,
			employeeId: swipeRecord.employeeId,
			organizationId: swipeRecord.organizationId,
			workDate: new Date(swipeRecord.workDate),
			inTime: swipeRecord.inTime ? new Date(swipeRecord.inTime) : null,
			outTime: swipeRecord.outTime ? new Date(swipeRecord.outTime) : null,
			status: swipeRecord.status as AttendanceStatus,
			attendanceType: swipeRecord.attendanceType as AttendanceType,
			timeSpent: swipeRecord.timeSpent ?? null,
			isAttendanceProcessed: swipeRecord.isAttendanceProcessed,
			deletedAt: swipeRecord.deletedAt ?? null
		};
	}
}
