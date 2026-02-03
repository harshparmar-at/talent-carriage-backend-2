export enum AttendanceStatus {
	PRESENT = 'present',
	ABSENT = 'absent',
	ON_APPROVED_LEAVE = 'on_approved_leave',
	PENDING_APPROVAL = 'pending_approval',
	WEEKLY_OFF = 'weekly_off',
	HOLIDAY = 'holiday',
	UNSCHEDULED_WORK = 'unscheduled_work',
	INCOMPLETE_HOURS = 'incomplete_hours',
	LATE_COMING = 'late_coming',
	EARLY_LEAVING = 'early_leaving',
	PRESENT_OVERTIME = 'present_overtime',
	UNAUTHORIZED_WORK = 'unauthorized_work',
	FULL_DAY = 'full_day',
	HALF_DAY = 'half_day',
	PENDING_S = 'pending_s',
	LOP = 'lop',
	SINGLE_SWIPE = 'single_swipe',
	SL = 'sl',
	PL = 'pl',
	CL = 'cl',
	EL = 'el',
	HALF_DAY_CL = 'half_day_cl',
	HALF_DAY_PL = 'half_day_pl',
	HALF_DAY_SL = 'half_day_sl',
	COMP_OFF = 'comp_off',
	PENDING_L = 'pending_l',
	WEEKLY_OFF_PRESENT = 'weekly_off_present'
}

export enum AttendanceType {
	FULL_ATTENDANCE = 'FullAttendance',
	NO_ATTENDANCE = 'NoAttendance',
	SINGLE_PUNCH = 'SinglePunch'
}

export enum LeaveRequestStatus {
	APPROVED = 'approved',
	PENDING = 'pending',
	REJECTED = 'rejected',
	NO_LEAVE = 'no_leave'
}

export type AttendanceMapping = {
	swipeReportId: string;
	attendanceId: string;
};

export interface ShiftConfig {
	isLateRuleApplicable: boolean;
	isEarlyRuleApplicable: boolean;
	halfDayHours: number;
	fullDayHours: number;
}
