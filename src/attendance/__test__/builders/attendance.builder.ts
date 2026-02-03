import { Attendance, AttendanceProps } from '@/attendance/domain/entities/attendance.entity';
import {
	AttendanceStatus,
	AttendanceType,
	LeaveRequestStatus
} from '@/attendance/domain/interface/types';
import { randomUUID } from 'crypto';

interface AttendanceBuilderState {
	id?: string;
	employeeId?: string;
	employeeName?: string;
	organizationId?: string;
	organizationName?: string;
	managerId?: string;
	managerName?: string;
	managerPhoneNumber?: string;
	workDate?: string;
	shiftType?: string;
	shiftStart?: string;
	shiftEnd?: string;
	lateGrace?: number;
	earlyGrace?: number;
	leaveRequestStatus?: LeaveRequestStatus;
	inTime?: string;
	outTime?: string;
	status?: AttendanceStatus | null;
	importStatus?: AttendanceStatus;
	expectedStatus?: AttendanceStatus;
	updatedBy?: string | null;
	createdAt?: Date;
	updatedAt?: Date;
	deletedAt?: Date | null;
	isDiscrepancy?: boolean;
	isManagerActionTaken?: boolean;
}

export class AttendanceBuilder {
	private props: AttendanceBuilderState = {};

	withId(id: string): AttendanceBuilder {
		this.props.id = id;
		return this;
	}

	withEmployeeId(employeeId: string): AttendanceBuilder {
		this.props.employeeId = employeeId;
		return this;
	}

	withEmployeeName(employeeName: string): AttendanceBuilder {
		this.props.employeeName = employeeName;
		return this;
	}

	withOrganizationId(organizationId: string): AttendanceBuilder {
		this.props.organizationId = organizationId;
		return this;
	}

	withOrganizationName(organizationName: string): AttendanceBuilder {
		this.props.organizationName = organizationName;
		return this;
	}

	withManagerId(managerId: string): AttendanceBuilder {
		this.props.managerId = managerId;
		return this;
	}

	withManagerName(managerName: string): AttendanceBuilder {
		this.props.managerName = managerName;
		return this;
	}

	withManagerPhoneNumber(managerPhoneNumber: string): AttendanceBuilder {
		this.props.managerPhoneNumber = managerPhoneNumber;
		return this;
	}

	withWorkDate(workDate: string): AttendanceBuilder {
		this.props.workDate = workDate;
		return this;
	}

	withShiftType(shiftType: string): AttendanceBuilder {
		this.props.shiftType = shiftType;
		return this;
	}

	withShiftStart(shiftStart: string): AttendanceBuilder {
		this.props.shiftStart = shiftStart;
		return this;
	}

	withShiftEnd(shiftEnd: string): AttendanceBuilder {
		this.props.shiftEnd = shiftEnd;
		return this;
	}

	withLateGrace(lateGrace: number): AttendanceBuilder {
		this.props.lateGrace = lateGrace;
		return this;
	}

	withEarlyGrace(earlyGrace: number): AttendanceBuilder {
		this.props.earlyGrace = earlyGrace;
		return this;
	}

	withLeaveRequestStatus(leaveRequestStatus: LeaveRequestStatus): AttendanceBuilder {
		this.props.leaveRequestStatus = leaveRequestStatus;
		return this;
	}

	withInTime(inTime: string): AttendanceBuilder {
		this.props.inTime = inTime;
		return this;
	}

	withOutTime(outTime: string): AttendanceBuilder {
		this.props.outTime = outTime;
		return this;
	}

	withStatus(status: AttendanceStatus | null): AttendanceBuilder {
		this.props.status = status;
		return this;
	}

	withImportStatus(importStatus: AttendanceStatus): AttendanceBuilder {
		this.props.importStatus = importStatus;
		return this;
	}

	withExpectedStatus(expectedStatus: AttendanceStatus): AttendanceBuilder {
		this.props.expectedStatus = expectedStatus;
		return this;
	}

	withUpdatedBy(updatedBy: string | null): AttendanceBuilder {
		this.props.updatedBy = updatedBy;
		return this;
	}

	withCreatedAt(createdAt: Date): AttendanceBuilder {
		this.props.createdAt = createdAt;
		return this;
	}

	withUpdatedAt(updatedAt: Date): AttendanceBuilder {
		this.props.updatedAt = updatedAt;
		return this;
	}

	withDeletedAt(deletedAt: Date | null): AttendanceBuilder {
		this.props.deletedAt = deletedAt;
		return this;
	}

	withIsDiscrepancy(isDiscrepancy: boolean): AttendanceBuilder {
		this.props.isDiscrepancy = isDiscrepancy;
		return this;
	}

	withIsManagerActionTaken(isManagerActionTaken: boolean): AttendanceBuilder {
		this.props.isManagerActionTaken = isManagerActionTaken;
		return this;
	}

	build(): Attendance {
		const workDateStr = this.props.workDate || '2025-10-28';
		const workDate = new Date(workDateStr);

		const props: AttendanceProps = {
			id: this.props.id ?? randomUUID(),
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
			leaveRequestStatus: this.props.leaveRequestStatus ?? LeaveRequestStatus.NO_LEAVE,
			inTime: this.parseTime(workDateStr, this.props.inTime),
			outTime: this.parseTime(workDateStr, this.props.outTime),
			importStatus: this.props.importStatus ?? AttendanceStatus.PRESENT,
			expectedStatus: this.props.expectedStatus || AttendanceStatus.ABSENT,
			status: this.props.status ?? null,
			createdAt: this.props.createdAt ?? new Date(),
			updatedAt: this.props.updatedAt ?? new Date(),
			deletedAt: this.props.deletedAt ?? null,
			isDiscrepancy: this.props.isDiscrepancy ?? false,
			isManagerActionTaken: this.props.isManagerActionTaken ?? false,
			updatedBy: this.props.updatedBy ?? null,
			attendanceType: AttendanceType.FULL_ATTENDANCE,
			timeSpent: null
		};

		return new Attendance(props);
	}

	private parseTime(dateStr: string, timeStr?: string): Date | undefined {
		if (!timeStr) return undefined;
		// If it's already a full ISO string, use it
		if (timeStr.includes('T')) return new Date(timeStr);

		// Otherwise assume HH:mm format and combine with date
		const [hours, minutes] = timeStr.split(':');
		const paddedHours = hours.padStart(2, '0');
		const paddedMinutes = minutes.padStart(2, '0');
		return new Date(`${dateStr}T${paddedHours}:${paddedMinutes}:00Z`);
	}
}
