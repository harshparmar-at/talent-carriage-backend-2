import {
	AttendanceLog,
	AttendanceLogProps
} from '@/attendance/domain/entities/attendance-log.entity';
import {
	AttendanceStatus,
	AttendanceType,
	LeaveRequestStatus
} from '@/attendance/domain/interface/types';
import { randomUUID } from 'crypto';

interface AttendanceLogBuilderState {
	id?: string;
	attendanceId?: string;
	employeeId?: string;
	employeeName?: string;
	organizationId?: string;
	organizationName?: string;
	managerId?: string;
	managerName?: string;
	managerPhoneNumber?: string | null;
	workDate?: string;
	shiftType?: string;
	shiftStart?: string;
	shiftEnd?: string;
	lateGrace?: number | null;
	earlyGrace?: number | null;
	leaveRequestStatus?: LeaveRequestStatus;
	inTime?: string | null;
	outTime?: string | null;
	importStatus?: AttendanceStatus;
	status?: AttendanceStatus | null;
	expectedStatus?: AttendanceStatus;
	isDiscrepancy?: boolean;
	isManagerActionTaken?: boolean;
	attendanceType?: AttendanceType;
	updatedBy?: string | null;
	createdAt?: Date;
	updatedAt?: Date | null;
	deletedAt?: Date | null;
	loggedAt?: Date;
	timeSpent?: number | null;
}

export class AttendanceLogBuilder {
	// ...
	// adding withTimeSpent method
	withTimeSpent(timeSpent: number | null): AttendanceLogBuilder {
		this.props.timeSpent = timeSpent;
		return this;
	}

	// ...
	// updating build() props

	private props: AttendanceLogBuilderState = {};

	withId(id: string): AttendanceLogBuilder {
		this.props.id = id;
		return this;
	}

	withAttendanceId(attendanceId: string): AttendanceLogBuilder {
		this.props.attendanceId = attendanceId;
		return this;
	}

	withEmployeeId(employeeId: string): AttendanceLogBuilder {
		this.props.employeeId = employeeId;
		return this;
	}

	withEmployeeName(employeeName: string): AttendanceLogBuilder {
		this.props.employeeName = employeeName;
		return this;
	}

	withOrganizationId(organizationId: string): AttendanceLogBuilder {
		this.props.organizationId = organizationId;
		return this;
	}

	withOrganizationName(organizationName: string): AttendanceLogBuilder {
		this.props.organizationName = organizationName;
		return this;
	}

	withManagerId(managerId: string): AttendanceLogBuilder {
		this.props.managerId = managerId;
		return this;
	}

	withManagerName(managerName: string): AttendanceLogBuilder {
		this.props.managerName = managerName;
		return this;
	}

	withManagerPhoneNumber(managerPhoneNumber: string | null): AttendanceLogBuilder {
		this.props.managerPhoneNumber = managerPhoneNumber;
		return this;
	}

	withWorkDate(workDate: string): AttendanceLogBuilder {
		this.props.workDate = workDate;
		return this;
	}

	withShiftType(shiftType: string): AttendanceLogBuilder {
		this.props.shiftType = shiftType;
		return this;
	}

	withShiftStart(shiftStart: string): AttendanceLogBuilder {
		this.props.shiftStart = shiftStart;
		return this;
	}

	withShiftEnd(shiftEnd: string): AttendanceLogBuilder {
		this.props.shiftEnd = shiftEnd;
		return this;
	}

	withLateGrace(lateGrace: number | null): AttendanceLogBuilder {
		this.props.lateGrace = lateGrace;
		return this;
	}

	withEarlyGrace(earlyGrace: number | null): AttendanceLogBuilder {
		this.props.earlyGrace = earlyGrace;
		return this;
	}

	withLeaveRequestStatus(leaveRequestStatus: LeaveRequestStatus): AttendanceLogBuilder {
		this.props.leaveRequestStatus = leaveRequestStatus;
		return this;
	}

	withInTime(inTime: string | null): AttendanceLogBuilder {
		this.props.inTime = inTime;
		return this;
	}

	withOutTime(outTime: string | null): AttendanceLogBuilder {
		this.props.outTime = outTime;
		return this;
	}

	withImportStatus(importStatus: AttendanceStatus): AttendanceLogBuilder {
		this.props.importStatus = importStatus;
		return this;
	}

	withStatus(status: AttendanceStatus | null): AttendanceLogBuilder {
		this.props.status = status;
		return this;
	}

	withExpectedStatus(expectedStatus: AttendanceStatus): AttendanceLogBuilder {
		this.props.expectedStatus = expectedStatus;
		return this;
	}

	withIsDiscrepancy(isDiscrepancy: boolean): AttendanceLogBuilder {
		this.props.isDiscrepancy = isDiscrepancy;
		return this;
	}

	withAttendanceType(attendanceType: AttendanceType): AttendanceLogBuilder {
		this.props.attendanceType = attendanceType;
		return this;
	}

	withIsManagerActionTaken(isManagerActionTaken: boolean): AttendanceLogBuilder {
		this.props.isManagerActionTaken = isManagerActionTaken;
		return this;
	}

	withUpdatedBy(updatedBy: string | null): AttendanceLogBuilder {
		this.props.updatedBy = updatedBy;
		return this;
	}

	withCreatedAt(createdAt: Date): AttendanceLogBuilder {
		this.props.createdAt = createdAt;
		return this;
	}

	withUpdatedAt(updatedAt: Date | null): AttendanceLogBuilder {
		this.props.updatedAt = updatedAt;
		return this;
	}

	withDeletedAt(deletedAt: Date | null): AttendanceLogBuilder {
		this.props.deletedAt = deletedAt;
		return this;
	}

	withLoggedAt(loggedAt: Date): AttendanceLogBuilder {
		this.props.loggedAt = loggedAt;
		return this;
	}

	build(): AttendanceLog {
		const workDateStr = this.props.workDate || '2025-10-28';
		const workDate = new Date(workDateStr);

		const props: AttendanceLogProps = {
			id: this.props.id ?? randomUUID(),
			attendanceId: this.props.attendanceId ?? randomUUID(),
			employeeId: this.props.employeeId ?? '101',
			employeeName: this.props.employeeName ?? 'Alice Johnson',
			organizationId: this.props.organizationId ?? 'ORG001',
			organizationName: this.props.organizationName ?? 'Innovate Solutions',
			managerId: this.props.managerId ?? '2001',
			managerName: this.props.managerName ?? 'Akshat',
			managerPhoneNumber: this.props.managerPhoneNumber ?? '1234567890',
			workDate: workDate,
			shiftType: this.props.shiftType ?? 'general',
			shiftStart: new Date(this.props.shiftStart ?? '2025-10-28T09:00:00Z'),
			shiftEnd: new Date(this.props.shiftEnd ?? '2025-10-28T17:00:00Z'),
			lateGrace: this.props.lateGrace ?? 15,
			earlyGrace: this.props.earlyGrace ?? 15,
			inTime: this.parseTime(workDateStr, this.props.inTime),
			outTime: this.parseTime(workDateStr, this.props.outTime),
			importStatus: this.props.importStatus ?? AttendanceStatus.PRESENT,
			status: this.props.status ?? AttendanceStatus.PRESENT,
			expectedStatus: this.props.expectedStatus ?? AttendanceStatus.PRESENT,
			isDiscrepancy: this.props.isDiscrepancy ?? false,
			isManagerActionTaken: this.props.isManagerActionTaken ?? false,
			attendanceType: this.props.attendanceType || AttendanceType.FULL_ATTENDANCE,
			updatedBy: this.props.updatedBy ?? null,
			createdAt: this.props.createdAt ?? new Date(),
			updatedAt: this.props.updatedAt ?? new Date(),
			deletedAt: this.props.deletedAt ?? null,
			loggedAt: this.props.loggedAt ?? new Date(),
			timeSpent: this.props.timeSpent ?? null
		};

		return new AttendanceLog(props);
	}

	private parseTime(dateStr: string, timeStr?: string | null): Date | null {
		if (!timeStr) return null;
		// If it's already a full ISO string, use it
		if (timeStr.includes('T')) return new Date(timeStr);

		// Otherwise assume HH:mm format and combine with date
		const [hours, minutes] = timeStr.split(':');
		const paddedHours = hours.padStart(2, '0');
		const paddedMinutes = minutes.padStart(2, '0');
		return new Date(`${dateStr}T${paddedHours}:${paddedMinutes}:00Z`);
	}
}
