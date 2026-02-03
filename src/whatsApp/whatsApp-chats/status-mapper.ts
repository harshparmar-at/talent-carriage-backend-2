import { AttendanceStatus } from '@prisma/client';

/**
 * Maps WhatsApp template button payloads to AttendanceStatus enum values
 * 
 * Template buttons from tcdemotemplate2:
 * - "Present" → present
 * - "Absent" → absent
 * - "Late Coming" → late_coming
 * - "Early Leaving" → early_leaving
 * - "Weekly Off / Holiday" → weekly_off
 * - "Unscheduled Work" → unscheduled_work
 * - "Incomplete Hours" → incomplete_hours
 * - "On Approved Leave" → on_approved_leave
 * - "Present (Overtime)" → present_overtime
 * - "Unauthorized work" → unauthorized_work
 */
export function mapButtonPayloadToStatus(payload: string): AttendanceStatus | null {
	// Normalize the payload (trim and lowercase for comparison)
	const normalizedPayload = payload.trim().toLowerCase();

	const mapping: Record<string, AttendanceStatus> = {
		'present': AttendanceStatus.present,
		'absent': AttendanceStatus.absent,
		'late coming': AttendanceStatus.late_coming,
		'early leaving': AttendanceStatus.early_leaving,
		'weekly off / holiday': AttendanceStatus.weekly_off,
		'weekly off': AttendanceStatus.weekly_off,
		'holiday': AttendanceStatus.holiday,
		'unscheduled work': AttendanceStatus.unscheduled_work,
		'incomplete hours': AttendanceStatus.incomplete_hours,
		'on approved leave': AttendanceStatus.on_approved_leave,
		'present (overtime)': AttendanceStatus.present_overtime,
		'present overtime': AttendanceStatus.present_overtime,
		'unauthorized work': AttendanceStatus.unauthorized_work
	};

	const status = mapping[normalizedPayload];
	
	if (!status) {
		console.warn(`[StatusMapper] Unknown button payload: "${payload}"`);
		return null;
	}

	return status;
}

/**
 * Extract employee ID from status button payload
 * Expected format: "status_{employeeId}_{statusText}" or just the status text
 */
export function extractEmployeeIdFromPayload(payload: string): string | null {
	if (payload.startsWith('status_')) {
		const parts = payload.replace('status_', '').split('_');
		return parts[0] || null;
	}
	return null;
}
