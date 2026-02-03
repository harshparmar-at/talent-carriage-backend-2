import { AttendanceStatus, LeaveRequestStatus } from '../interface/types';

export interface AttendanceData {
	shiftStart: string;
	shiftEnd: string;
	lateGrace?: number;
	earlyGrace?: number;
	leaveRequestStatus?: LeaveRequestStatus;
	swipeIn?: string;
	swipeOut?: string;
	status: AttendanceStatus | null;
}

export class AttendanceRuleEngineService {
	private readonly HALF_DAY_HOURS = 4;
	processAttendance(attendance: AttendanceData): AttendanceStatus {
		const leaveRequestStatus = this.checkLeaveStatus(attendance.leaveRequestStatus);
		if (leaveRequestStatus) {
			return leaveRequestStatus;
		}

		const unscheduledWorkStatus = this.checkUnscheduledWork(attendance);
		if (unscheduledWorkStatus) {
			return unscheduledWorkStatus;
		}

		const absenceStatus = this.checkAbsence(attendance);
		if (absenceStatus) {
			return absenceStatus;
		}

		const incompleteHoursStatus = this.checkIncompleteHours(attendance);
		if (incompleteHoursStatus) {
			return incompleteHoursStatus;
		}

		const lateComingStatus = this.checkLateComing(attendance);
		if (lateComingStatus) {
			return lateComingStatus;
		}

		const earlyLeavingStatus = this.checkEarlyLeaving(attendance);
		if (earlyLeavingStatus) {
			return earlyLeavingStatus;
		}

		return AttendanceStatus.PRESENT;
	}

	private checkLeaveStatus(leaveRequestStatus?: LeaveRequestStatus): AttendanceStatus | null {
		if (leaveRequestStatus === LeaveRequestStatus.APPROVED) {
			return AttendanceStatus.ON_APPROVED_LEAVE;
		}

		if (leaveRequestStatus === LeaveRequestStatus.PENDING) {
			return AttendanceStatus.PENDING_APPROVAL;
		}

		return null;
	}

	private checkUnscheduledWork(attendanceRecord: AttendanceData): AttendanceStatus | null {
		const hasBothSwipes = attendanceRecord.swipeIn && attendanceRecord.swipeOut;
		const isOffDay =
			attendanceRecord.status === AttendanceStatus.WEEKLY_OFF ||
			attendanceRecord.status === AttendanceStatus.HOLIDAY;

		if (hasBothSwipes && isOffDay) {
			return AttendanceStatus.UNSCHEDULED_WORK;
		}

		return null;
	}

	private checkAbsence(attendanceRecord: AttendanceData): AttendanceStatus | null {
		if (!attendanceRecord.swipeIn) {
			return (attendanceRecord.status as AttendanceStatus) || AttendanceStatus.ABSENT;
		}

		if (!attendanceRecord.swipeOut) {
			return AttendanceStatus.INCOMPLETE_HOURS;
		}

		return null;
	}

	private checkIncompleteHours(attendanceRecord: AttendanceData): AttendanceStatus | null {
		const totalHoursWorked = this.calculateTotalHours(
			attendanceRecord.swipeIn!,
			attendanceRecord.swipeOut!
		);

		if (this.hasIncompleteHours(totalHoursWorked)) {
			return AttendanceStatus.INCOMPLETE_HOURS;
		}

		return null;
	}

	private hasIncompleteHours(totalHoursWorked: number): boolean {
		return totalHoursWorked < this.HALF_DAY_HOURS;
	}

	private checkLateComing(attendanceRecord: AttendanceData): AttendanceStatus | null {
		const shiftStartMinutes = this.parseTime(attendanceRecord.shiftStart);
		const lateGraceCutoffMinutes = shiftStartMinutes + (attendanceRecord.lateGrace || 0);
		const swipeInMinutes = this.parseTime(attendanceRecord.swipeIn!);

		if (swipeInMinutes > lateGraceCutoffMinutes) {
			return AttendanceStatus.LATE_COMING;
		}

		return null;
	}

	private checkEarlyLeaving(attendanceRecord: AttendanceData): AttendanceStatus | null {
		const shiftEndMinutes = this.parseTime(attendanceRecord.shiftEnd);
		const earlyGraceCutoffMinutes = shiftEndMinutes - (attendanceRecord.earlyGrace || 0);
		const swipeOutMinutes = this.parseTime(attendanceRecord.swipeOut!);

		if (swipeOutMinutes < earlyGraceCutoffMinutes) {
			return AttendanceStatus.EARLY_LEAVING;
		}

		return null;
	}

	private parseTime(timeStr: string) {
		if (!timeStr) return 0;

		// Handle ISO DateTime strings (e.g., "2025-10-31T09:00:00Z")
		// Extract time portion and convert to minutes
		const date = new Date(timeStr);
		if (!isNaN(date.getTime())) {
			// Valid date object - extract hours and minutes
			const hours = date.getUTCHours();
			const minutes = date.getUTCMinutes();
			return hours * 60 + minutes;
		}

		// Fallback: Handle simple "HH:MM" format
		const [hours, minutes] = timeStr.split(':').map(Number);
		if (isNaN(hours) || isNaN(minutes)) return 0;
		return hours * 60 + minutes;
	}

	private calculateTotalHours(swipeIn: string, swipeOut: string) {
		if (!swipeIn || !swipeOut) return 0;
		const inMinutes = this.parseTime(swipeIn);
		const outMinutes = this.parseTime(swipeOut);
		let durationMinutes = outMinutes - inMinutes;
		if (durationMinutes < 0) durationMinutes += 24 * 60;

		return durationMinutes / 60;
	}
}
