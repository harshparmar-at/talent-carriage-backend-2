import { randomUUID } from 'crypto';
import { AttendanceStatus, AttendanceType, LeaveRequestStatus } from '../interface/types';

export interface AttendanceLogProps {
	id: string;
	attendanceId: string;
	employeeId: string;
	employeeName: string;
	organizationId: string;
	organizationName: string;
	managerId: string;
	managerName: string;
	managerPhoneNumber?: string | null;
	workDate: Date;
	shiftType: string;
	shiftStart: Date;
	shiftEnd: Date;
	lateGrace?: number | null;
	earlyGrace?: number | null;
	leaveRequestStatus?: LeaveRequestStatus;
	inTime?: Date | null;
	outTime?: Date | null;
	importStatus: AttendanceStatus;
	status: AttendanceStatus | null;
	expectedStatus: AttendanceStatus;
	isDiscrepancy: boolean;
	isManagerActionTaken: boolean;
	updatedBy?: string | null;
	timeSpent: number | null;
	attendanceType: AttendanceType;
	createdAt: Date;
	updatedAt?: Date | null;
	deletedAt?: Date | null;
	loggedAt: Date;
}

export class AttendanceLog {
	private props: AttendanceLogProps;

	constructor(props: AttendanceLogProps) {
		this.props = props;
	}

	static create(props: Omit<AttendanceLogProps, 'id' | 'loggedAt'>) {
		return new AttendanceLog({
			...props,
			id: randomUUID(),
			loggedAt: new Date()
		});
	}

	get id() {
		return this.props.id;
	}

	get attendanceId() {
		return this.props.attendanceId;
	}

	get employeeId() {
		return this.props.employeeId;
	}

	get employeeName() {
		return this.props.employeeName;
	}

	get organizationId() {
		return this.props.organizationId;
	}

	get organizationName() {
		return this.props.organizationName;
	}

	get managerId() {
		return this.props.managerId;
	}

	get managerName() {
		return this.props.managerName;
	}

	get managerPhoneNumber() {
		return this.props.managerPhoneNumber;
	}

	get workDate() {
		return this.props.workDate;
	}

	get shiftType() {
		return this.props.shiftType;
	}

	get shiftStart() {
		return this.props.shiftStart;
	}

	get shiftEnd() {
		return this.props.shiftEnd;
	}

	get lateGrace() {
		return this.props.lateGrace;
	}

	get earlyGrace() {
		return this.props.earlyGrace;
	}

	get leaveRequestStatus() {
		return this.props.leaveRequestStatus;
	}

	get inTime() {
		return this.props.inTime;
	}

	get outTime() {
		return this.props.outTime;
	}

	get status() {
		return this.props.status;
	}

	get createdAt() {
		return this.props.createdAt;
	}

	get updatedAt() {
		return this.props.updatedAt;
	}

	get deletedAt() {
		return this.props.deletedAt;
	}

	get loggedAt() {
		return this.props.loggedAt;
	}

	get importStatus() {
		return this.props.importStatus;
	}

	get expectedStatus() {
		return this.props.expectedStatus;
	}

	get isDiscrepancy() {
		return this.props.isDiscrepancy;
	}

	get isManagerActionTaken() {
		return this.props.isManagerActionTaken;
	}

	get updatedBy() {
		return this.props.updatedBy;
	}

	get timeSpent(): number | null {
		return this.props.timeSpent;
	}

	get attendanceType() {
		return this.props.attendanceType;
	}
}
