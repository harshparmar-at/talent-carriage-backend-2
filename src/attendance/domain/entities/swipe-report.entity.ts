import { randomUUID } from 'crypto';
import { AttendanceStatus, AttendanceType } from '@/attendance/domain/interface/types';

export interface SwipeReportProps {
	id: string;
	employeeId: string;
	employeeName: string;
	organizationId: string;
	organizationName: string;
	managerId: string;
	managerName: string;
	managerPhoneNumber?: string;
	workDate: Date;
	shiftType: string;
	shiftStart: Date;
	shiftEnd: Date;
	lateGrace?: number;
	earlyGrace?: number;
	inTime?: Date;
	outTime?: Date;
	status: AttendanceStatus;
	isAttendanceProcessed: boolean;
	createdAt: Date;
	updatedAt?: Date;
	timeSpent: number | null;
	attendanceType: AttendanceType;
	deletedAt?: Date | null;
}

export class SwipeReport {
	private props: SwipeReportProps;

	constructor(props: SwipeReportProps) {
		this.props = props;
	}

	static create(props: Omit<SwipeReportProps, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt'>) {
		return new SwipeReport({
			...props,
			id: randomUUID(),
			createdAt: new Date(),
			updatedAt: new Date(),
			deletedAt: null
		});
	}

	set status(status: AttendanceStatus) {
		this.props.status = status;
	}

	get id() {
		return this.props.id;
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

	get inTime() {
		return this.props.inTime;
	}

	get outTime() {
		return this.props.outTime;
	}

	get status() {
		return this.props.status;
	}

	get isAttendanceProcessed() {
		return this.props.isAttendanceProcessed;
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
	get timeSpent(): number | null {
		return this.props.timeSpent;
	}

	get attendanceType() {
		return this.props.attendanceType;
	}
}
