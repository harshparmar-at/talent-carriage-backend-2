import { Attendance } from '@/attendance/domain/entities/attendance.entity';
import { PrismaClient, AttendanceStatus as PrismaAttendanceStatus } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Service to handle attendance updates from WhatsApp manager actions
 */
export class AttendanceUpdateService {
	/**
	 * Update attendance record when manager selects a status
	 */
	async updateAttendanceStatus(
		attendanceId: string,
		newStatus: PrismaAttendanceStatus,
		managerId: string
	): Promise<void> {
		console.log(
			`[AttendanceUpdate] Updating attendance ${attendanceId} to status: ${newStatus} by manager: ${managerId}`
		);

		// Fetch the current attendance record with mapping to get attendance type
		const attendance = await prisma.attendance.findUnique({
			where: { id: attendanceId },
			include: {
				attendanceMappings: {
					include: {
						swipeReport: true
					}
				}
			}
		});

		if (!attendance) {
			throw new Error(`Attendance record ${attendanceId} not found`);
		}

		// Store the old status for logging
		const oldStatus = attendance.status;

		try {
			// Update the attendance record
			await prisma.attendance.update({
				where: { id: attendanceId },
				data: {
					status: newStatus,
					isManagerActionTaken: true,
					updatedBy: managerId,
					updatedAt: new Date()
				}
			});
		} catch (error) {
			console.error(
				`[AttendanceUpdate] FAILED to update attendance ${attendanceId} by manager ${managerId}. Error:`,
				error
			);
			throw error;
		}

		console.log(
			`[AttendanceUpdate] Updated attendance ${attendanceId}: ${oldStatus || 'null'} → ${newStatus}`
		);

		// Get attendance type from swipe report or default
		// Use 'FullAttendance' as fallback string which matches the enum mapping
		const attendanceType =
			attendance.attendanceMappings?.[0]?.swipeReport?.attendanceType || 'FullAttendance';

		// Create attendance log entry
		try {
			await this.createAttendanceLog(
				attendance,
				oldStatus,
				newStatus,
				managerId,
				attendanceType
			);
			console.log(`[AttendanceUpdate] Created attendance log for ${attendanceId}`);
		} catch (logError) {
			console.error(
				`[AttendanceUpdate] FAILED to create attendance log for ${attendanceId}. Error:`,
				logError
			);
			// We don't throw here to ensure the user gets a success response for the status update
		}
	}

	/**
	 * Create an attendance log entry
	 */
	private async createAttendanceLog(
		attendance: any,
		oldStatus: PrismaAttendanceStatus | null,
		newStatus: PrismaAttendanceStatus,
		managerId: string,
		attendanceType: any
	): Promise<void> {
		await prisma.attendanceLog.create({
			data: {
				attendanceId: attendance.id,
				employeeId: attendance.employeeId,
				organizationId: attendance.organizationId,
				workDate: attendance.workDate,
				inTime: attendance.inTime,
				outTime: attendance.outTime,
				importStatus: oldStatus || attendance.expectedStatus, // Use old status as import status
				status: newStatus,
				expectedStatus: attendance.expectedStatus,
				isManagerActionTaken: true,
				isDiscrepancy: attendance.isDiscrepancy,
				attendanceType: attendanceType,
				timeSpent: attendance.timeSpent,
				updatedBy: managerId,
				loggedAt: new Date()
			}
		});
	}
}

export const attendanceUpdateService = new AttendanceUpdateService();
