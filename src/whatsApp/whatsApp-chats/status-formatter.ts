import { AttendanceStatus, LeaveRequestStatus } from '@/attendance/domain/interface/types';

/**
 * Convert snake_case AttendanceStatus to human-readable format
 */
export function formatStatusToHumanReadable(
	status: AttendanceStatus | LeaveRequestStatus | null | undefined
): string {
	if (!status) {
		return 'Not Set';
	}

	const statusMap: Record<string, string> = {
		present: 'Present',
		absent: 'Absent',
		on_approved_leave: 'On Approved Leave',
		pending_approval: 'Pending Approval',
		weekly_off: 'Weekly Off / Holiday',
		holiday: 'Holiday',
		unscheduled_work: 'Unscheduled Work',
		incomplete_hours: 'Incomplete Hours',
		late_coming: 'Late Coming',
		early_leaving: 'Early Leaving',
		present_overtime: 'Present (Overtime)',
		unauthorized_work: 'Unauthorized Work',
		full_day: 'Full Day',
		half_day: 'Half Day',
		pending_s: 'Pending S',
		lop: 'LOP',
		single_swipe: 'Single Swipe',
		// Leave statuses
		sl: 'SL',
		pl: 'PL',
		cl: 'CL',
		el: 'EL',
		half_day_cl: 'Half Day CL',
		half_day_pl: 'Half Day PL',
		half_day_sl: 'Half Day SL',
		comp_off: 'Comp Off',
		pending_l: 'Pending L',
		weekly_off_present: 'Weekly Off Present',
		approved: 'Approved',
		pending: 'Pending',
		rejected: 'Rejected',
		no_leave: 'No Leave'
	};

	return statusMap[status] || status;
}

/**
 * Capitalize first letter of every word in a string
 */
export function capitalizeWords(str: string): string {
	if (!str) return '';
	return str.toLowerCase().replace(/\b\w/g, (char) => char.toUpperCase());
}
