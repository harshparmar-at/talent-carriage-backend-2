import { randomUUID } from 'crypto';
import { AttendanceStatus, AttendanceType, LeaveRequestStatus } from '../interface/types';

export interface AttendanceProps {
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
	leaveRequestStatus?: LeaveRequestStatus;
	inTime?: Date;
	outTime?: Date;
	importStatus: AttendanceStatus;
	status: AttendanceStatus | null;
	expectedStatus: AttendanceStatus;
	isDiscrepancy: boolean;
	isManagerActionTaken: boolean;
	updatedBy: string | null;
	attendanceType: AttendanceType;
	timeSpent: number | null;
	createdAt: Date;
	updatedAt?: Date | null;
	deletedAt?: Date | null;
}

// expectedStatus is now required input because calculation logic moved to Service
export interface CreateAttendanceProps
	extends Omit<
		AttendanceProps,
		| 'id'
		| 'createdAt'
		| 'updatedAt'
		| 'deletedAt'
		| 'status'
		| 'isDiscrepancy'
		| 'isManagerActionTaken'
	> {}

export class Attendance {
	private props: AttendanceProps;

	constructor(props: AttendanceProps) {
		this.props = props;
	}

	static create(props: CreateAttendanceProps) {
		const expectedStatus = props.expectedStatus;

		const hasDiscrepancy = this.determineDiscrepancyState(
			expectedStatus,
			props.attendanceType,
			props.inTime,
			props.outTime
		);

		const finalStatus = hasDiscrepancy ? null : expectedStatus;

		return new Attendance({
			...props,
			id: randomUUID(),
			status: finalStatus,
			expectedStatus: expectedStatus,
			isDiscrepancy: hasDiscrepancy,
			isManagerActionTaken: false,
			attendanceType: props.attendanceType,
			timeSpent: props.timeSpent,
			createdAt: new Date(),
			updatedAt: new Date(),
			deletedAt: null
		});
	}

	set status(status: AttendanceStatus | null) {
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

	get attendanceType(): AttendanceType {
		return this.props.attendanceType;
	}

	set updatedBy(updatedBy: string | null) {
		this.props.updatedBy = updatedBy;
	}

	set importStatus(importStatus: AttendanceStatus) {
		this.props.importStatus = importStatus;
	}

	set expectedStatus(expectedStatus: AttendanceStatus) {
		this.props.expectedStatus = expectedStatus;
	}

	set isDiscrepancy(isDiscrepancy: boolean) {
		this.props.isDiscrepancy = isDiscrepancy;
	}

	set isManagerActionTaken(isManagerActionTaken: boolean) {
		this.props.isManagerActionTaken = isManagerActionTaken;
	}

	private static determineDiscrepancyState(
		expectedStatus: AttendanceStatus,
		attendanceType: AttendanceType,
		swipeIn?: Date,
		swipeOut?: Date
	): boolean {
		if (this.isPresent(expectedStatus)) {
			return false;
		}

		if (this.isOnApprovedLeave(expectedStatus)) {
			return false;
		}

		if (this.isValidWeeklyOffOrHoliday(expectedStatus, swipeIn, swipeOut)) {
			return false;
		}

		if (attendanceType === AttendanceType.NO_ATTENDANCE) {
			return false;
		}

		return true;
	}

	private static isPresent(expectedStatus: AttendanceStatus): boolean {
		return expectedStatus === AttendanceStatus.PRESENT;
	}

	private static isOnApprovedLeave(expectedStatus: AttendanceStatus): boolean {
		return expectedStatus === AttendanceStatus.ON_APPROVED_LEAVE;
	}

	private static isValidWeeklyOffOrHoliday(
		expectedStatus: AttendanceStatus,
		swipeIn?: Date,
		swipeOut?: Date
	): boolean {
		const hasNoSwipes = !swipeIn && !swipeOut;
		const isWeeklyOffOrHoliday =
			expectedStatus === AttendanceStatus.WEEKLY_OFF ||
			expectedStatus === AttendanceStatus.HOLIDAY;

		return hasNoSwipes && isWeeklyOffOrHoliday;
	}

	public updateFromSwipeReport(
		inTime: Date | null | undefined,
		outTime: Date | null | undefined,
		importStatus: AttendanceStatus,
		expectedStatus: AttendanceStatus,
		attendanceType: AttendanceType
	): void {
		// Convert null to undefined for optional props
		const newInTime = inTime === null ? undefined : inTime;
		const newOutTime = outTime === null ? undefined : outTime;

		this.props.inTime = newInTime;
		this.props.outTime = newOutTime;
		this.props.importStatus = importStatus;

		const hasDiscrepancy = Attendance.determineDiscrepancyState(
			expectedStatus,
			attendanceType,
			newInTime,
			newOutTime
		);

		// If there is a discrepancy, existing status becomes null (to be resolved)
		// If no discrepancy, status matches expectedStatus
		const finalStatus = hasDiscrepancy ? null : expectedStatus;

		this.props.status = finalStatus;
		this.props.expectedStatus = expectedStatus;
		this.props.isDiscrepancy = hasDiscrepancy;
		this.props.isManagerActionTaken = false;
		this.props.updatedBy = null;
	}
}
