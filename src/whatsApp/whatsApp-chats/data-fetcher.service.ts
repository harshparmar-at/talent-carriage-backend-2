import { PrismaClient } from '@prisma/client';
import { EmployeeDiscrepancy } from './types';
import { AttendanceStatus, LeaveRequestStatus } from '@/attendance/domain/interface/types';

const prisma = new PrismaClient();

/**
 * Service to fetch attendance data from database
 */
export class DataFetcherService {
	/**
	 * Get all managers who have employees with discrepancies for a given date
	 */
	async getManagersWithDiscrepancies(date: Date): Promise<
		Array<{
			managerId: string;
			managerName: string;
			managerPhone: string;
			discrepancyCount: number;
		}>
	> {
		// Use UTC dates to match database storage
		const startOfDay = new Date(
			Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0, 0)
		);
		const endOfDay = new Date(
			Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59, 999)
		);

		// Get all attendance records with discrepancies
		const discrepancies = await prisma.attendance.findMany({
			where: {
				workDate: {
					gte: startOfDay,
					lte: endOfDay
				},
				isDiscrepancy: true,
				isManagerActionTaken: false,
				deletedAt: null
			},
			include: {
				employee: {
					include: {
						manager: {
							include: {
								manager: true
							}
						}
					}
				}
			}
		});

		// Group by manager
		const managerMap = new Map<string, { name: string; phone: string; count: number }>();

		for (const record of discrepancies) {
			const managerId = record.employee.manager?.managerId;
			const managerName = record.employee.manager?.manager?.name;
			const managerPhone = record.employee.manager?.manager?.phoneNumber;

			if (!managerId || !managerName) continue;

			const existing = managerMap.get(managerId);
			if (existing) {
				existing.count++;
			} else {
				managerMap.set(managerId, {
					name: managerName,
					phone: managerPhone || '',
					count: 1
				});
			}
		}

		// Convert to array
		const managers = Array.from(managerMap.entries()).map(([managerId, data]) => ({
			managerId,
			managerName: data.name,
			managerPhone: data.phone,
			discrepancyCount: data.count
		}));

		console.log(`[DataFetcher] Found ${managers.length} managers with discrepancies`);
		return managers;
	}

	/**
	 * Get employee discrepancies for a specific manager
	 */
	async getEmployeeDiscrepancies(managerId: string, date: Date): Promise<EmployeeDiscrepancy[]> {
		// Use UTC dates to match database storage
		const startOfDay = new Date(
			Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0, 0)
		);
		const endOfDay = new Date(
			Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59, 999)
		);

		const records = await prisma.attendance.findMany({
			where: {
				employee: {
					manager: {
						managerId: managerId
					}
				},
				workDate: {
					gte: startOfDay,
					lte: endOfDay
				},
				isDiscrepancy: true,
				isManagerActionTaken: false,
				deletedAt: null
			},
			include: {
				employee: {
					include: {
						employeeShift: {
							include: {
								shift: true
							}
						}
					}
				},
				attendanceMappings: {
					include: {
						swipeReport: {
							select: {
								status: true,
								timeSpent: true
							}
						}
					}
				}
			},
			orderBy: {
				employee: {
					name: 'asc'
				}
			}
		});

		const employees: EmployeeDiscrepancy[] = records.map((record) => {
			// Get import status from the first mapping (should only be one)
			const importStatus = record.attendanceMappings[0]?.swipeReport?.status;

			// Get shift details from employee.employeeShift.shift relation
			const shift = record.employee.employeeShift?.shift;

			return {
				id: record.id,
				employeeId: record.employeeId,
				employeeName: record.employee.name,
				workDate: this.formatDate(new Date(record.workDate)),
				shiftType: shift?.name ?? '',
				shiftStart: shift?.sessionOneStartTime
					? this.formatTime(shift.sessionOneStartTime)
					: '',
				shiftEnd: shift?.sessionTwoEndTime ? this.formatTime(shift.sessionTwoEndTime) : '',
				lateGrace: undefined,
				earlyGrace: undefined,
				inTime: record.inTime ? this.formatTime(record.inTime) : undefined,
				outTime: record.outTime ? this.formatTime(record.outTime) : undefined,
				expectedStatus: record.expectedStatus as AttendanceStatus,
				status: record.status as AttendanceStatus | null,
				importStatus: importStatus as AttendanceStatus | undefined,
				timeSpent: record.attendanceMappings[0]?.swipeReport?.timeSpent
					? this.formatDuration(record.attendanceMappings[0].swipeReport.timeSpent)
					: undefined
			};
		});

		console.log(
			`[DataFetcher] Found ${employees.length} employee discrepancies for manager ${managerId}`
		);
		return employees;
	}

	/**
	 * Get single employee discrepancy by attendance ID
	 */
	async getEmployeeDiscrepancyById(attendanceId: string): Promise<EmployeeDiscrepancy | null> {
		const record = await prisma.attendance.findUnique({
			where: { id: attendanceId },
			include: {
				employee: {
					include: {
						employeeShift: {
							include: {
								shift: true
							}
						}
					}
				},
				attendanceMappings: {
					include: {
						swipeReport: {
							select: {
								timeSpent: true
							}
						}
					}
				}
			}
		});

		if (!record) {
			return null;
		}

		// Get shift details from employee.employeeShift.shift relation
		const shift = record.employee.employeeShift?.shift;

		return {
			id: record.id,
			employeeId: record.employeeId,
			employeeName: record.employee.name,
			workDate: this.formatDate(new Date(record.workDate)),
			shiftType: shift?.name ?? '',
			shiftStart: shift?.sessionOneStartTime
				? this.formatTime(shift.sessionOneStartTime)
				: '',
			shiftEnd: shift?.sessionTwoEndTime ? this.formatTime(shift.sessionTwoEndTime) : '',
			lateGrace: undefined,
			earlyGrace: undefined,
			inTime: record.inTime ? this.formatTime(record.inTime) : undefined,
			outTime: record.outTime ? this.formatTime(record.outTime) : undefined,
			expectedStatus: record.expectedStatus as AttendanceStatus,
			status: record.status as AttendanceStatus | null,
			timeSpent: record.attendanceMappings[0]?.swipeReport?.timeSpent
				? this.formatDuration(record.attendanceMappings[0].swipeReport.timeSpent)
				: undefined
		};
	}

	/**
	 * Mark attendance as manager action taken (for ignore action)
	 */
	async markAsIgnored(attendanceId: string, managerId: string): Promise<void> {
		await prisma.attendance.update({
			where: { id: attendanceId },
			data: {
				isManagerActionTaken: true,
				updatedBy: managerId,
				updatedAt: new Date()
			}
		});

		console.log(
			`[DataFetcher] Marked attendance ${attendanceId} as ignored by manager ${managerId}`
		);
	}

	/**
	 * Update attendance status (for resolve action)
	 */
	async updateAttendanceStatus(
		attendanceId: string,
		status: AttendanceStatus,
		managerId: string
	): Promise<void> {
		await prisma.attendance.update({
			where: { id: attendanceId },
			data: {
				status,
				isManagerActionTaken: true,
				isDiscrepancy: false,
				updatedBy: managerId,
				updatedAt: new Date()
			}
		});

		console.log(
			`[DataFetcher] Updated attendance ${attendanceId} status to ${status} by manager ${managerId}`
		);
	}

	/**
	 * Format date to YYYY-MM-DD
	 */
	private formatDate(date: Date): string {
		return date.toISOString().split('T')[0];
	}

	/**
	 * Format duration (minutes) to HH:MM
	 */
	private formatDuration(minutes: number): string {
		const h = Math.floor(minutes / 60);
		const m = minutes % 60;
		return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
	}

	/**
	 * Format time to HH:MM
	 */
	private formatTime(date: Date): string {
		return date.toLocaleTimeString('en-GB', {
			timeZone: 'Asia/Kolkata',
			hour12: false,
			hour: '2-digit',
			minute: '2-digit'
		});
	}
}

export const dataFetcherService = new DataFetcherService();
