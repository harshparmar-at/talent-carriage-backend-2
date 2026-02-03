import { SwipeReport, SwipeReportProps } from '@/attendance/domain/entities/swipe-report.entity';
import { AttendanceStatus, AttendanceType } from '@/attendance/domain/interface/types';
import { randomUUID } from 'crypto';

interface SwipeReportBuilderState {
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
	inTime?: string;
	outTime?: string;
	status?: AttendanceStatus;
	timeSpent?: number | null;
	attendanceType?: AttendanceType;
	isLateRuleApplicable?: boolean;
	isEarlyRuleApplicable?: boolean;
}

export class SwipeReportBuilder {
	private props: SwipeReportBuilderState = {};

	withId(id: string): SwipeReportBuilder {
		this.props.id = id;
		return this;
	}

	withEmployeeId(employeeId: string): SwipeReportBuilder {
		this.props.employeeId = employeeId;
		return this;
	}

	withEmployeeName(employeeName: string): SwipeReportBuilder {
		this.props.employeeName = employeeName;
		return this;
	}

	withOrganizationId(organizationId: string): SwipeReportBuilder {
		this.props.organizationId = organizationId;
		return this;
	}

	withOrganizationName(organizationName: string): SwipeReportBuilder {
		this.props.organizationName = organizationName;
		return this;
	}

	withManagerId(managerId: string): SwipeReportBuilder {
		this.props.managerId = managerId;
		return this;
	}

	withManagerName(managerName: string): SwipeReportBuilder {
		this.props.managerName = managerName;
		return this;
	}

	withManagerPhoneNumber(managerPhoneNumber: string): SwipeReportBuilder {
		this.props.managerPhoneNumber = managerPhoneNumber;
		return this;
	}

	withWorkDate(workDate: string): SwipeReportBuilder {
		this.props.workDate = workDate;
		return this;
	}

	withShiftType(shiftType: string): SwipeReportBuilder {
		this.props.shiftType = shiftType;
		return this;
	}

	withShiftStart(shiftStart: string): SwipeReportBuilder {
		this.props.shiftStart = shiftStart;
		return this;
	}

	withShiftEnd(shiftEnd: string): SwipeReportBuilder {
		this.props.shiftEnd = shiftEnd;
		return this;
	}

	withLateGrace(lateGrace: number): SwipeReportBuilder {
		this.props.lateGrace = lateGrace;
		return this;
	}

	withEarlyGrace(earlyGrace: number): SwipeReportBuilder {
		this.props.earlyGrace = earlyGrace;
		return this;
	}

	withInTime(inTime: string): SwipeReportBuilder {
		this.props.inTime = inTime;
		return this;
	}

	withOutTime(outTime: string): SwipeReportBuilder {
		this.props.outTime = outTime;
		return this;
	}

	withStatus(status: AttendanceStatus): SwipeReportBuilder {
		this.props.status = status;
		return this;
	}

	withTimeSpent(timeSpent: number): SwipeReportBuilder {
		this.props.timeSpent = timeSpent;
		return this;
	}

	withAttendanceType(attendanceType: AttendanceType): SwipeReportBuilder {
		this.props.attendanceType = attendanceType;
		return this;
	}

	withIsLateRuleApplicable(isLateRuleApplicable: boolean): SwipeReportBuilder {
		this.props.isLateRuleApplicable = isLateRuleApplicable;
		return this;
	}

	withIsEarlyRuleApplicable(isEarlyRuleApplicable: boolean): SwipeReportBuilder {
		this.props.isEarlyRuleApplicable = isEarlyRuleApplicable;
		return this;
	}

	build(): SwipeReport {
		const workDateStr = this.props.workDate || '2025-10-28';
		const workDate = new Date(workDateStr);

		const props: SwipeReportProps = {
			id: this.props.id || randomUUID(),
			employeeId: this.props.employeeId || '101',
			employeeName: this.props.employeeName || 'Alice Johnson',
			organizationId: this.props.organizationId || 'ORG001',
			organizationName: this.props.organizationName || 'Innovate Solutions',
			managerId: this.props.managerId || '2001',
			managerName: this.props.managerName || 'Akshat',
			managerPhoneNumber: this.props.managerPhoneNumber || '1234567890',
			workDate: workDate,
			shiftType: this.props.shiftType || 'general',
			shiftStart: new Date(this.props.shiftStart || '2025-10-28T09:00:00Z'),
			shiftEnd: new Date(this.props.shiftEnd || '2025-10-28T17:00:00Z'),
			lateGrace: this.props.lateGrace || 15,
			earlyGrace: this.props.earlyGrace || 15,
			inTime: this.parseTime(workDateStr, this.props.inTime),
			outTime: this.parseTime(workDateStr, this.props.outTime),
			status: this.props.status || AttendanceStatus.ABSENT,
			timeSpent: this.props.timeSpent || null,
			attendanceType: this.props.attendanceType || AttendanceType.FULL_ATTENDANCE,
			isAttendanceProcessed: false,
			createdAt: new Date(),
			updatedAt: new Date(),
			deletedAt: null
		};

		return new SwipeReport(props);
	}

	create(): SwipeReport {
		const workDateStr = this.props.workDate || '2025-10-28';
		const workDate = new Date(workDateStr);

		const props = {
			employeeId: this.props.employeeId || '101',
			employeeName: this.props.employeeName || 'Alice Johnson',
			organizationId: this.props.organizationId || 'ORG001',
			organizationName: this.props.organizationName || 'Innovate Solutions',
			managerId: this.props.managerId || '2001',
			managerName: this.props.managerName || 'Akshat',
			managerPhoneNumber: this.props.managerPhoneNumber || '1234567890',
			workDate: workDate,
			shiftType: this.props.shiftType || 'general',
			shiftStart: new Date(this.props.shiftStart || '2025-10-28T09:00:00Z'),
			shiftEnd: new Date(this.props.shiftEnd || '2025-10-28T17:00:00Z'),
			lateGrace: this.props.lateGrace || 15,
			earlyGrace: this.props.earlyGrace || 15,
			inTime: this.parseTime(workDateStr, this.props.inTime),
			outTime: this.parseTime(workDateStr, this.props.outTime),
			status: this.props.status || AttendanceStatus.ABSENT,
			timeSpent: this.props.timeSpent || null,
			attendanceType: this.props.attendanceType || AttendanceType.FULL_ATTENDANCE,
			isAttendanceProcessed: false
		};

		return SwipeReport.create(props);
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
