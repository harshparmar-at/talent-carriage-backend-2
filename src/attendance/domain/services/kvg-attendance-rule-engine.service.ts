import { AttendanceStatus, AttendanceType, ShiftConfig } from '@/attendance/domain/interface/types';

export interface KvgAttendanceData {
	shiftStart: string | Date;
	shiftEnd: string | Date;
	inTime?: Date | null;
	outTime?: Date | null;
	status: AttendanceStatus | null;
	attendanceType: AttendanceType;
	timeSpent?: number | null; // Minutes
}

export class KvgAttendanceRuleEngineService {
	processAttendance(
		attendance: KvgAttendanceData,
		_rules: any[],
		shiftConfig: ShiftConfig
	): AttendanceStatus {
		if (attendance.attendanceType === AttendanceType.NO_ATTENDANCE) {
			return this.processNoAttendance(attendance);
		}

		if (attendance.attendanceType === AttendanceType.SINGLE_PUNCH) {
			return this.processSinglePunch(attendance);
		}

		return this.processFullAttendance(attendance, shiftConfig);
	}

	private processNoAttendance(attendance: KvgAttendanceData): AttendanceStatus {
		const status = attendance.status;

		if (
			status === AttendanceStatus.SL ||
			status === AttendanceStatus.PL ||
			status === AttendanceStatus.CL ||
			status === AttendanceStatus.EL ||
			status === AttendanceStatus.COMP_OFF
		) {
			return AttendanceStatus.ON_APPROVED_LEAVE;
		}

		if (
			status === AttendanceStatus.HALF_DAY_CL ||
			status === AttendanceStatus.HALF_DAY_PL ||
			status === AttendanceStatus.HALF_DAY_SL ||
			status === AttendanceStatus.HALF_DAY
		) {
			return AttendanceStatus.ON_APPROVED_LEAVE;
		}

		return status === AttendanceStatus.FULL_DAY
			? AttendanceStatus.PRESENT
			: status || AttendanceStatus.ABSENT;
	}

	private processSinglePunch(attendance: KvgAttendanceData): AttendanceStatus {
		const status = attendance.status;

		if (
			status === AttendanceStatus.SL ||
			status === AttendanceStatus.PL ||
			status === AttendanceStatus.CL ||
			status === AttendanceStatus.EL ||
			status === AttendanceStatus.COMP_OFF
		) {
			return AttendanceStatus.ON_APPROVED_LEAVE;
		}

		if (
			status === AttendanceStatus.HALF_DAY_CL ||
			status === AttendanceStatus.HALF_DAY_PL ||
			status === AttendanceStatus.HALF_DAY_SL ||
			status === AttendanceStatus.HALF_DAY
		) {
			return AttendanceStatus.ON_APPROVED_LEAVE;
		}

		if (status === AttendanceStatus.WEEKLY_OFF || status === AttendanceStatus.HOLIDAY) {
			return status;
		}

		if (attendance.inTime || attendance.outTime) {
			return AttendanceStatus.PRESENT;
		}

		return status || AttendanceStatus.ABSENT;
	}

	private processFullAttendance(
		attendance: KvgAttendanceData,
		shiftConfig: ShiftConfig
	): AttendanceStatus {
		// 1. Check Shift & map status
		const status = attendance.status;

		if (
			status === AttendanceStatus.SL ||
			status === AttendanceStatus.PL ||
			status === AttendanceStatus.CL ||
			status === AttendanceStatus.EL ||
			status === AttendanceStatus.COMP_OFF
		) {
			return AttendanceStatus.ON_APPROVED_LEAVE;
		}

		if (
			status === AttendanceStatus.HALF_DAY_CL ||
			status === AttendanceStatus.HALF_DAY_PL ||
			status === AttendanceStatus.HALF_DAY_SL ||
			status === AttendanceStatus.HALF_DAY
		) {
			const totalHours = this.calculateTotalHours(attendance.inTime, attendance.outTime);

			if (totalHours < shiftConfig.halfDayHours) {
				return AttendanceStatus.INCOMPLETE_HOURS;
			}

			return AttendanceStatus.ON_APPROVED_LEAVE;
		}

		if (status === AttendanceStatus.WEEKLY_OFF || status === AttendanceStatus.HOLIDAY) {
			return status;
		}

		if (!attendance.inTime && !attendance.outTime) {
			return AttendanceStatus.ABSENT;
		}

		if (attendance.inTime && attendance.outTime) {
			const start =
				attendance.inTime instanceof Date ? attendance.inTime : new Date(attendance.inTime);
			const end =
				attendance.outTime instanceof Date
					? attendance.outTime
					: new Date(attendance.outTime);

			if (start.getTime() === end.getTime()) {
				// Handle case where times are equal (likely 00:00) but we have valid timeSpent
				if (attendance.timeSpent) {
					// timeSpent is in minutes
					const minutes = attendance.timeSpent;
					const hours = minutes / 60;

					if (hours >= shiftConfig.fullDayHours) {
						return AttendanceStatus.PRESENT;
					}

					if (hours >= shiftConfig.halfDayHours) {
						return AttendanceStatus.HALF_DAY;
					}

					return AttendanceStatus.INCOMPLETE_HOURS;
				}
				return AttendanceStatus.ABSENT;
			}
		}

		if (status === AttendanceStatus.WEEKLY_OFF_PRESENT) {
			return AttendanceStatus.UNSCHEDULED_WORK;
		}

		if (status === AttendanceStatus.LOP) {
			return AttendanceStatus.ABSENT;
		}

		if (status === AttendanceStatus.PENDING_L) {
			return AttendanceStatus.PENDING_APPROVAL;
		}

		// 2. Time-based Checks
		const totalHours = this.calculateTotalHours(attendance.inTime, attendance.outTime);

		if (totalHours >= shiftConfig.fullDayHours) {
			return AttendanceStatus.PRESENT;
		}

		if (totalHours > shiftConfig.halfDayHours && totalHours < shiftConfig.fullDayHours) {
			return AttendanceStatus.HALF_DAY;
		}

		if (totalHours < shiftConfig.halfDayHours) {
			return AttendanceStatus.INCOMPLETE_HOURS;
		}

		// Fallback (e.g., if no swipe data but status was somehow empty? or just standard absent/incomplete)
		// Logic implies if we have swipes we likely returned above.
		// If no swipes:
		if (!attendance.inTime || !attendance.outTime) {
			// If status was something else not caught above?
			// The requirements say "except all this scenarios check for employee's inTime and outTime"
			// If we are here, it likely means we don't have enough time for half day or we don't have swipes.
			// "if the total time is less than the half time of that shift than expected status will be incomplete_hours"
			// 0 is less than half time.
			return AttendanceStatus.INCOMPLETE_HOURS;
		}

		return AttendanceStatus.INCOMPLETE_HOURS;
	}

	private calculateTotalHours(
		inTime?: string | Date | null,
		outTime?: string | Date | null
	): number {
		if (!inTime || !outTime) return 0;

		const start = inTime instanceof Date ? inTime : new Date(inTime);
		const end = outTime instanceof Date ? outTime : new Date(outTime);

		if (isNaN(start.getTime()) || isNaN(end.getTime())) return 0;

		const durationMs = end.getTime() - start.getTime();
		// Handle overnight shifts if necessary, assuming swipes are correct dates for now.
		// If duration is negative, it might mean day wrap, but typically `workDate` + time is used.
		// Assuming Swipes provided are absolute DateTime objects as per defined schema.
		if (durationMs < 0) {
			// This is just a fallback for safety, though mostly swipes should be correct.
			// durationMs += 24 * 60 * 60 * 1000;
			return 0;
		}

		return durationMs / (1000 * 60 * 60);
	}
}
