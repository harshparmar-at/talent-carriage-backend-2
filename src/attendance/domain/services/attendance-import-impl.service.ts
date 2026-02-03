import { AttendanceImportService } from '@/attendance/domain/interface/services/attendance-import.service';
import { SwipeReportRepository } from '@/attendance/domain/interface/repositories/swipe-report.repository';
import { EmployeeRepository } from '@/employee/domain/interface/repositories/employee.repository';
import { SwipeReport } from '@/attendance/domain/entities/swipe-report.entity';
import { AttendanceStatus, AttendanceType } from '@/attendance/domain/interface/types';
import * as XLSX from 'xlsx';

export class AttendanceImportImplService implements AttendanceImportService {
	private static readonly REQUIRED_FIELDS = [
		'EMPLOYEE ID',
		'EMPLOYEE NAME',
		'COMPANY NAME',
		'DEPARTMENT',
		'DOJ'
	];

	constructor(
		private readonly swipeReportRepository: SwipeReportRepository,
		private readonly employeeRepository: EmployeeRepository
	) {}

	async importFromExcel(buffer: Buffer, organizationId: string): Promise<void> {
		const workbook = XLSX.read(buffer, { type: 'buffer' });
		const sheetName = workbook.SheetNames[0];
		const worksheet = workbook.Sheets[sheetName];
		const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[][];

		if (jsonData.length < 2) {
			throw new Error('Excel file is empty or has no data rows');
		}

		// Find the header row dynamically
		const headerRowIndex = this.findHeaderRow(jsonData);
		if (headerRowIndex === -1) {
			throw new Error(
				`Could not find header row. Expected to find at least one of the required columns (${AttendanceImportImplService.REQUIRED_FIELDS.join(', ')}) in any row.`
			);
		}

		const headers = jsonData[headerRowIndex];
		const dateColumns = this.identifyDateColumns(headers);
		const colIndices = {
			employeeId: headers.indexOf('EMPLOYEE ID'),
			employeeName: headers.indexOf('EMPLOYEE NAME'),
			location: headers.indexOf('LOCATION'),
			details: headers.indexOf('DETAILS')
		};

		const employees = await this.employeeRepository.findByOrganizationId(organizationId);

		const employeeMap = new Map();
		employees.forEach((emp) => {
			employeeMap.set(emp.code, emp);
		});

		const rowsByEmployee = new Map<string, any[][]>();
		const dataRows = jsonData.slice(headerRowIndex + 1);

		for (const row of dataRows) {
			const empIdRaw = row[colIndices.employeeId];
			if (!empIdRaw) continue;

			const empId = empIdRaw.toString();
			if (!rowsByEmployee.has(empId)) {
				rowsByEmployee.set(empId, []);
			}
			rowsByEmployee.get(empId)!.push(row);
		}

		const preparedReports: SwipeReport[] = [];

		for (const [employeeCode, rows] of rowsByEmployee) {
			let statusRow: any[] | null = null;
			let inTimeRow: any[] | null = null;
			let outTimeRow: any[] | null = null;
			let timeSpentRow: any[] | null = null;
			let attendanceTypeRow: any[] | null = null;

			for (const row of rows) {
				const details = row[colIndices.details]?.toString().trim();
				if (details === 'Status') statusRow = row;
				else if (details === 'InTime') inTimeRow = row;
				else if (details === 'OutTime') outTimeRow = row;
				else if (details === 'TimeSpent') timeSpentRow = row;
				else if (details === 'AttendanceType') attendanceTypeRow = row;
			}

			if (!statusRow || !inTimeRow || !outTimeRow) continue;

			const employeeInfo = employeeMap.get(employeeCode);
			if (!employeeInfo) continue;

			for (const dateCol of dateColumns) {
				const statusValue = statusRow[dateCol.colIndex];
				const mappedStatus = this.mapStatusToEnum(statusValue);
				if (!mappedStatus) continue;

				// Parse AttendanceType FIRST
				const attendanceTypeRaw = attendanceTypeRow
					? attendanceTypeRow[dateCol.colIndex]
					: null;
				const attendanceType =
					this.mapAttendanceType(attendanceTypeRaw) || AttendanceType.FULL_ATTENDANCE;

				// Parse TimeSpent SECOND
				const timeSpentRaw = timeSpentRow ? timeSpentRow[dateCol.colIndex] : null;
				const timeSpent = this.formatTimeSpent(timeSpentRaw, dateCol.date);

				// Determine if we should allow 00:00 (Midnight) as valid time
				const allowMidnight =
					attendanceType === AttendanceType.FULL_ATTENDANCE &&
					this.hasMinimumTimeSpent(timeSpent);

				// Parse In/Out Time LAST, using allowMidnight flag
				const inTimeValue = inTimeRow[dateCol.colIndex];
				const outTimeValue = outTimeRow[dateCol.colIndex];

				const outTimeStr = this.convertExcelTimeToString(outTimeValue, allowMidnight);
				const inTimeStr = this.convertExcelTimeToString(inTimeValue, allowMidnight);

				const inTime = this.combineDateTime(dateCol.date, inTimeStr);
				let outTime = this.combineDateTime(dateCol.date, outTimeStr);

				// Handle overnight shifts: if checkout time is earlier than check-in time,
				// it means the checkout happened on the next day
				if (outTime && inTime && outTime.getTime() < inTime.getTime()) {
					// Add 1 day to the checkout time
					outTime = new Date(outTime);
					outTime.setDate(outTime.getDate() + 1);
				}

				const shiftData = employeeInfo.employeeShift?.shift;

				preparedReports.push(
					SwipeReport.create({
						employeeId: employeeInfo.id,
						employeeName: employeeInfo.name,
						organizationId: employeeInfo.organizationId,
						organizationName: employeeInfo.organization.name,
						managerId: employeeInfo.manager?.managerId ?? '',
						managerName: employeeInfo.manager?.manager.name ?? '',
						managerPhoneNumber: employeeInfo.manager?.manager.phoneNumber ?? undefined,
						workDate: dateCol.date,
						shiftType: shiftData?.name ?? '',
						shiftStart: shiftData?.sessionOneStartTime ?? new Date(),
						shiftEnd: shiftData?.sessionTwoEndTime ?? new Date(),
						status: mappedStatus,
						timeSpent: timeSpent,
						attendanceType: attendanceType,
						isAttendanceProcessed: false,
						inTime: inTime ?? undefined,
						outTime: outTime ?? undefined
					})
				);
			}
		}

		if (preparedReports.length === 0) return;

		// Handle zipping for findExisting
		const employeeIds = preparedReports.map((r) => r.employeeId);
		const workDates = preparedReports.map((r) => r.workDate);

		const existingRecords = await this.swipeReportRepository.findExisting(
			employeeIds,
			workDates
		);

		const existingMap = new Map<string, SwipeReport>();
		existingRecords.forEach((r) => {
			const key = `${r.employeeId}_${r.workDate.getTime()}`;
			existingMap.set(key, r);
		});

		const toInsert: SwipeReport[] = [];
		const toUpdateIds: string[] = [];
		const toUpdateData: any[] = [];

		for (const report of preparedReports) {
			const key = `${report.employeeId}_${report.workDate.getTime()}`;
			const existing = existingMap.get(key);

			if (existing) {
				toUpdateIds.push(existing.id);
				toUpdateData.push({
					inTime: report.inTime,
					outTime: report.outTime,
					status: report.status,
					timeSpent: report.timeSpent,
					attendanceType: report.attendanceType,
					isAttendanceProcessed: false
				});
			} else {
				toInsert.push(report);
			}
		}

		if (toInsert.length > 0) {
			await this.swipeReportRepository.saveBulk(toInsert);
		}

		if (toUpdateIds.length > 0) {
			await this.swipeReportRepository.updateBulk(toUpdateIds, toUpdateData);
		}
	}

	private findHeaderRow(jsonData: any[][]): number {
		// Search for any of the required fields in any column of any row
		for (let i = 0; i < jsonData.length; i++) {
			const row = jsonData[i];

			// Check if this row contains any of the required fields
			for (let j = 0; j < row.length; j++) {
				const cell = row[j];
				if (cell) {
					const cellValue = cell.toString().trim().toUpperCase();

					// Check if this cell matches any required field
					const matchesRequiredField = AttendanceImportImplService.REQUIRED_FIELDS.some(
						(field) => field.toUpperCase() === cellValue
					);

					if (matchesRequiredField) {
						return i;
					}
				}
			}
		}
		return -1;
	}

	private hasMinimumTimeSpent(timeSpent: number | null): boolean {
		if (timeSpent === null || timeSpent === undefined) return false;
		// timeSpent is now in minutes. > 1 minute check.
		return timeSpent > 1;
	}

	private identifyDateColumns(
		headers: any[]
	): { colIndex: number; dateStr: string; date: Date }[] {
		const dateColumns: { colIndex: number; dateStr: string; date: Date }[] = [];
		const dateRegex = /^\d{2}-[A-Za-z]{3}-\d{4}$/;

		headers.forEach((value, colIndex) => {
			if (value && dateRegex.test(value.toString())) {
				const date = this.parseDateFromHeader(value.toString());
				if (date) {
					dateColumns.push({ colIndex, dateStr: value.toString(), date });
				}
			}
		});

		dateColumns.sort((a, b) => a.date.getTime() - b.date.getTime());
		if (dateColumns.length > 0) {
			dateColumns.pop(); // Exclude last column as per script logic
		}

		return dateColumns;
	}

	private parseDateFromHeader(dateStr: string): Date | null {
		const months: Record<string, number> = {
			JAN: 0,
			FEB: 1,
			MAR: 2,
			APR: 3,
			MAY: 4,
			JUN: 5,
			JUL: 6,
			AUG: 7,
			SEP: 8,
			OCT: 9,
			NOV: 10,
			DEC: 11
		};
		const parts = dateStr.split('-');
		if (parts.length !== 3) return null;
		const day = parseInt(parts[0], 10);
		const monthStr = parts[1].toUpperCase();
		const year = parseInt(parts[2], 10);
		const month = months[monthStr];
		if (isNaN(day) || month === undefined || isNaN(year)) return null;
		return new Date(Date.UTC(year, month, day));
	}

	private mapStatusToEnum(excelStatus: any): AttendanceStatus | null {
		if (!excelStatus || excelStatus === 'nan' || excelStatus.toString().trim() === '') {
			return AttendanceStatus.ABSENT;
		}
		const statusMap: Record<string, AttendanceStatus> = {
			'full day': AttendanceStatus.FULL_DAY,
			'half day': AttendanceStatus.HALF_DAY,
			absent: AttendanceStatus.ABSENT,
			'weekly off': AttendanceStatus.WEEKLY_OFF,
			sl: AttendanceStatus.SL,
			pl: AttendanceStatus.PL,
			el: AttendanceStatus.EL,
			cl: AttendanceStatus.CL,
			lop: AttendanceStatus.LOP,
			'pending-s': AttendanceStatus.PENDING_S,
			pendings: AttendanceStatus.PENDING_S,
			'pending-l': AttendanceStatus.PENDING_L,
			pendingl: AttendanceStatus.PENDING_L,
			compoff: AttendanceStatus.COMP_OFF,
			'comp off': AttendanceStatus.COMP_OFF,
			'half day cl': AttendanceStatus.HALF_DAY_CL,
			'half day pl': AttendanceStatus.HALF_DAY_PL,
			'half day sl': AttendanceStatus.HALF_DAY_SL,
			'single swipe': AttendanceStatus.SINGLE_SWIPE,
			holiday: AttendanceStatus.HOLIDAY,
			present: AttendanceStatus.PRESENT,
			'on approved leave': AttendanceStatus.ON_APPROVED_LEAVE,
			'pending approval': AttendanceStatus.PENDING_APPROVAL,
			'unscheduled work': AttendanceStatus.UNSCHEDULED_WORK,
			'incomplete hours': AttendanceStatus.INCOMPLETE_HOURS,
			'late coming': AttendanceStatus.LATE_COMING,
			'early leaving': AttendanceStatus.EARLY_LEAVING,
			'present overtime': AttendanceStatus.PRESENT_OVERTIME,
			'unauthorized work': AttendanceStatus.UNAUTHORIZED_WORK,
			'weekly off present': AttendanceStatus.WEEKLY_OFF_PRESENT
		};
		const normalized = excelStatus.toString().toLowerCase().trim();
		return statusMap[normalized] || AttendanceStatus.ABSENT;
	}

	private convertExcelTimeToString(excelTime: any, allowMidnight = false): string | null {
		if (
			(!excelTime || excelTime === 'nan') &&
			!(allowMidnight && (excelTime === 0 || excelTime === '00:00:00'))
		) {
			return null;
		}

		if (
			allowMidnight &&
			(excelTime === 0 || excelTime === '00:00' || excelTime === '00:00:00')
		) {
			return '00:00:00';
		}

		if (excelTime === 0 && !allowMidnight) return null;

		if (typeof excelTime === 'string' && excelTime.includes(':')) return excelTime;
		const timeDecimal = typeof excelTime === 'string' ? parseFloat(excelTime) : excelTime;
		if (isNaN(timeDecimal) || timeDecimal < 0 || timeDecimal >= 1) return null;
		const totalMinutes = Math.round(timeDecimal * 24 * 60);
		const hours = Math.floor(totalMinutes / 60);
		const minutes = totalMinutes % 60;
		return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:00`;
	}

	private combineDateTime(date: Date, timeStr: string | null): Date | null {
		if (!date || !timeStr || timeStr === 'nan') return null;
		const timeParts = timeStr.split(':');
		if (timeParts.length < 2) return null;
		const hours = parseInt(timeParts[0], 10);
		const minutes = parseInt(timeParts[1], 10);
		const seconds = timeParts[2] ? parseInt(timeParts[2], 10) : 0;
		if (isNaN(hours) || isNaN(minutes)) return null;

		// Forcefully interpret the time as IST (+05:30)
		// date is UTC midnight (e.g. 2023-01-01T00:00:00.000Z)
		// We want 2023-01-01T{hours}:{minutes}:{seconds}+05:30

		const year = date.getUTCFullYear();
		const month = String(date.getUTCMonth() + 1).padStart(2, '0');
		const day = String(date.getUTCDate()).padStart(2, '0');

		const hoursStr = String(hours).padStart(2, '0');
		const minutesStr = String(minutes).padStart(2, '0');
		const secondsStr = String(seconds).padStart(2, '0');

		// ISO 8601 with Offset
		const isoWithOffset = `${year}-${month}-${day}T${hoursStr}:${minutesStr}:${secondsStr}+05:30`;

		return new Date(isoWithOffset);
	}

	private formatTimeSpent(timeSpentRaw: any, workDate: Date): number | null {
		if (!timeSpentRaw || timeSpentRaw === 'nan' || timeSpentRaw.toString().trim() === '') {
			return null;
		}

		if (typeof timeSpentRaw === 'number') {
			// Excel time fraction (e.g. 0.5 = 12 hours)
			// Handle > 24 hours (e.g. 1.0 = 24 hours) correctly
			const totalMinutes = Math.round(timeSpentRaw * 24 * 60);
			return totalMinutes > 0 ? totalMinutes : null;
		}

		if (typeof timeSpentRaw === 'string') {
			// If string "HH:MM" or "HH:MM:SS"
			const parts = timeSpentRaw.split(':');
			if (parts.length >= 2) {
				const h = parseInt(parts[0], 10);
				const m = parseInt(parts[1], 10);
				if (!isNaN(h) && !isNaN(m)) {
					return h * 60 + m;
				}
			}
		}

		return null;
	}

	private mapAttendanceType(raw: any): AttendanceType | null {
		if (!raw || raw.toString().trim() === '') return null;
		const val = raw.toString().trim();

		// Exact matches based on discovered values and requirements
		if (val === 'FullAttendance') return AttendanceType.FULL_ATTENDANCE;
		if (val === 'No Attendance') return AttendanceType.NO_ATTENDANCE;
		if (val === 'SinglePunch') return AttendanceType.SINGLE_PUNCH;

		return null;
	}
}
