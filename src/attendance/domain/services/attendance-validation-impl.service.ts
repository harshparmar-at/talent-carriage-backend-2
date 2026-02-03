import { AttendanceValidationService } from '../interface/services/attendance-validation.service';
import {
	ValidationResult,
	ValidationErrorDetail
} from '@/attendance/domain/interface/types/validation-error.types';
import * as XLSX from 'xlsx';

export class AttendanceValidationImplService implements AttendanceValidationService {
	private static readonly REQUIRED_FIELDS = [
		'EMPLOYEE ID',
		'EMPLOYEE NAME',
		'COMPANY NAME',
		'DEPARTMENT',
		'DOJ'
	];

	private static readonly REQUIRED_DETAILS_TYPES = [
		'Shift',
		'Status',
		'InTime',
		'OutTime',
		'TimeSpent',
		'AttendanceType'
	];
	private static readonly IGNORED_DETAILS_TYPES = [
		'LateMinutes',
		'LatePenality',
		'EarlyMinutes',
		'EarlyPenality',
		'PenalityStatus',
		'Attendance'
	];

	async validateExcel(buffer: Buffer): Promise<ValidationResult> {
		const errors: ValidationErrorDetail[] = [];

		try {
			const workbook = XLSX.read(buffer, { type: 'buffer' });
			const sheetName = workbook.SheetNames[0];
			const worksheet = workbook.Sheets[sheetName];
			const jsonData = XLSX.utils.sheet_to_json(worksheet, {
				header: 1,
				raw: false
			}) as any[][];

			if (jsonData.length < 2) {
				errors.push({
					row: 0,
					field: 'Sheet',
					message: 'Excel file is empty or has no data rows'
				});
				return { isValid: false, errors };
			}

			// Find the header row by looking for "S.NO" or "EMPLOYEE ID" in the first column
			const headerRowIndex = this.findHeaderRow(jsonData);

			if (headerRowIndex === -1) {
				errors.push({
					row: 0,
					field: 'Headers',
					message: `Could not find header row. Expected to find at least one of the required columns (${AttendanceValidationImplService.REQUIRED_FIELDS.join(', ')}) in any row.`
				});
				return { isValid: false, errors };
			}

			const headers = jsonData[headerRowIndex];

			// Validate headers exist
			this.validateHeaders(headers, errors, headerRowIndex + 1);

			// Identify date columns
			const dateColumns = this.identifyDateColumns(headers);

			// Validate date column headers format
			this.validateDateColumnHeaders(headers, dateColumns, errors, headerRowIndex + 1);

			// Get column indices
			const colIndices = this.getColumnIndices(headers);

			// Group rows by employee and validate (skip rows before and including header)
			const dataRows = jsonData.slice(headerRowIndex + 1);
			this.validateDataRows(dataRows, colIndices, dateColumns, errors, headerRowIndex + 2);
		} catch (error) {
			errors.push({
				row: 0,
				field: 'File',
				message: `Failed to parse Excel file: ${error instanceof Error ? error.message : 'Unknown error'}`
			});
		}

		return {
			isValid: errors.length === 0,
			errors
		};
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
					const matchesRequiredField =
						AttendanceValidationImplService.REQUIRED_FIELDS.some(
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

	private validateHeaders(
		headers: any[],
		errors: ValidationErrorDetail[],
		headerRowNumber: number
	): void {
		AttendanceValidationImplService.REQUIRED_FIELDS.forEach((field) => {
			if (!headers.includes(field)) {
				errors.push({
					row: headerRowNumber,
					field,
					message: `Required column "${field}" is missing from headers`
				});
			}
		});

		// Validate DETAILS column exists
		if (!headers.includes('DETAILS')) {
			errors.push({
				row: headerRowNumber,
				field: 'DETAILS',
				message: 'Required column "DETAILS" is missing from headers'
			});
		}
	}

	private identifyDateColumns(headers: any[]): { colIndex: number; dateStr: string }[] {
		const dateColumns: { colIndex: number; dateStr: string }[] = [];
		// DD-MMM-YYYY (Valid)
		const validDateRegex = /^\d{2}-[A-Za-z]{3}-\d{4}$/;
		// DD-MM-YYYY (Invalid format but should still validate data)
		const invalidFormatRegex = /^\d{2}-\d{2}-\d{4}$/;

		headers.forEach((value, colIndex) => {
			if (!value) return;
			const valStr = value.toString();

			// Include if it matches valid regex, OR invalid regex, OR is a number (Excel serial)
			// checking > 20000 to avoid confusing small numbers with dates (Excel dates > 20000 are years 1954+)
			// and < 100000 (year 2173) typically
			if (
				validDateRegex.test(valStr) ||
				invalidFormatRegex.test(valStr) ||
				(typeof value === 'number' && value > 20000 && value < 100000)
			) {
				dateColumns.push({ colIndex, dateStr: valStr });
			}
		});

		return dateColumns;
	}

	private validateDateColumnHeaders(
		headers: any[],
		dateColumns: { colIndex: number; dateStr: string }[],
		errors: ValidationErrorDetail[],
		headerRowNumber: number
	): void {
		if (dateColumns.length === 0) {
			errors.push({
				row: headerRowNumber,
				field: 'Date Columns',
				message:
					'No date columns found in headers. Expected format: DD-MMM-YYYY (e.g., 01-DEC-2025)'
			});
		}

		// Check for invalid date column formats
		const invalidDateRegex = /^\d{2}-\d{2}-\d{4}$/; // DD-MM-YYYY format
		const knownNonDateColumns = [
			'S.NO',
			'EMPLOYEE ID',
			'EMPLOYEE NAME',
			'COMPANY NAME',
			'LOCATION',
			'DEPARTMENT',
			'SECTION',
			'MANAGER ID',
			'MANAGER NAME',
			'MANAGER PH NO',
			'DOJ',
			'DATEOFRELIVING',
			'DETAILS',
			'TOTAL TIMESPENT',
			'PRESENT',
			'LEAVES',
			'ABSENT',
			'WEEKLYOFF',
			'HOLIDAYS',
			'TOTAL LATECOUNT',
			'TOTAL EARLYCOUNT',
			'LATE PENALITYDAYS',
			'EARLY PENALITYDAYS',
			'TOTAL PENALITYDAYS'
		];

		headers.forEach((value, colIndex) => {
			if (!value) return;

			const valueStr = value.toString();

			// Skip known non-date columns
			if (knownNonDateColumns.includes(valueStr)) return;

			// Check if it's a number (Excel serial date)
			if (typeof value === 'number') {
				errors.push({
					row: headerRowNumber,
					column: `Column ${colIndex + 1}`,
					field: 'Date Column Header',
					message: `Date column header at position ${colIndex + 1} has invalid format. Found Excel serial number "${value}". Expected format: DD-MMM-YYYY (e.g., 01-DEC-2025)`,
					value: value
				});
			}
			// Check if it's DD-MM-YYYY format
			else if (invalidDateRegex.test(valueStr)) {
				errors.push({
					row: headerRowNumber,
					column: `Column ${colIndex + 1}`,
					field: 'Date Column Header',
					message: `Date column header "${valueStr}" has invalid format DD-MM-YYYY. Expected format: DD-MMM-YYYY (e.g., 01-DEC-2025)`,
					value: valueStr
				});
			}
		});
	}

	private getColumnIndices(headers: any[]): Record<string, number> {
		return {
			employeeId: headers.indexOf('EMPLOYEE ID'),
			employeeName: headers.indexOf('EMPLOYEE NAME'),
			companyName: headers.indexOf('COMPANY NAME'),
			department: headers.indexOf('DEPARTMENT'),
			doj: headers.indexOf('DOJ'),
			dateOfRelieving: headers.indexOf('DATEOFRELIVING'),
			details: headers.indexOf('DETAILS')
		};
	}

	private validateDataRows(
		dataRows: any[][],
		colIndices: Record<string, number>,
		dateColumns: { colIndex: number; dateStr: string }[],
		errors: ValidationErrorDetail[],
		rowOffset: number
	): void {
		const rowsByEmployee = new Map<string, { rows: any[][]; rowNumbers: number[] }>();

		// Group rows by employee
		dataRows.forEach((row, index) => {
			const rowNumber = index + rowOffset; // rowOffset accounts for header row position and data start

			// Skip completely empty rows
			if (this.isRowCompletelyEmpty(row)) {
				return;
			}

			// 1. Validate required fields for EVERY row immediately
			this.validateRequiredFields(row, rowNumber, colIndices, errors);

			// 2. Validate row data (Shift, InTime, OutTime) immediately
			// This ensures even rows without Employee ID get their data validated
			const detailsValue = row[colIndices.details];
			if (detailsValue) {
				const detailsType = detailsValue.toString().trim();

				if (AttendanceValidationImplService.REQUIRED_DETAILS_TYPES.includes(detailsType)) {
					const empIdRaw = row[colIndices.employeeId];
					const empId = empIdRaw ? empIdRaw.toString() : undefined;

					this.validateSingleRowData(row, rowNumber, detailsType, dateColumns, errors);
				} else if (
					AttendanceValidationImplService.IGNORED_DETAILS_TYPES.includes(detailsType)
				) {
					// Perfectly valid but ignored type - do nothing
				} else {
					errors.push({
						row: rowNumber,
						field: 'DETAILS',
						message: `Invalid DETAILS row type: "${detailsType}". Allowed values are: ${AttendanceValidationImplService.REQUIRED_DETAILS_TYPES.join(', ')}`,
						value: detailsType
					});
				}
			}

			const empIdRaw = row[colIndices.employeeId];
			// Only group if we have an ID
			if (empIdRaw) {
				const empId = empIdRaw.toString();
				if (!rowsByEmployee.has(empId)) {
					rowsByEmployee.set(empId, { rows: [], rowNumbers: [] });
				}
				rowsByEmployee.get(empId)!.rows.push(row);
				rowsByEmployee.get(empId)!.rowNumbers.push(rowNumber);
			}
		});
	}

	private validateRequiredFields(
		row: any[],
		rowNumber: number,
		colIndices: Record<string, number>,
		errors: ValidationErrorDetail[]
	): void {
		const fieldValidations = [
			{ field: 'EMPLOYEE ID', index: colIndices.employeeId },
			{ field: 'EMPLOYEE NAME', index: colIndices.employeeName },
			{ field: 'COMPANY NAME', index: colIndices.companyName },
			{ field: 'DEPARTMENT', index: colIndices.department },
			{ field: 'DOJ', index: colIndices.doj }
		];

		fieldValidations.forEach(({ field, index }) => {
			if (index === -1) return; // Column not found in headers

			const value = row[index];
			if (!value || value.toString().trim() === '') {
				errors.push({
					row: rowNumber,
					field,
					message: `${field} cannot be empty`,
					value: value
				});
			}
		});
	}

	private validateSingleRowData(
		row: any[],
		rowNumber: number,
		type: string,
		dateColumns: { colIndex: number; dateStr: string }[],
		errors: ValidationErrorDetail[]
	): void {
		switch (type) {
			case 'Shift':
				// Validate Shift row - data cannot be empty
				dateColumns.forEach((dateCol) => {
					const value = row[dateCol.colIndex];
					if (!value || value.toString().trim() === '') {
						errors.push({
							row: rowNumber,
							column: dateCol.dateStr,
							field: 'Shift',
							message: `Shift data cannot be empty for date ${dateCol.dateStr}`
						});
					}
				});
				break;

			case 'Status':
				// Note: Empty status will be marked as "absent" during import
				// This is just a validation warning, not an error
				// We can skip this validation as per requirement #3
				break;

			case 'InTime':
				// Validate InTime row - data cannot be empty (00:00:00 is valid)
				dateColumns.forEach((dateCol) => {
					const value = row[dateCol.colIndex];
					if (value === undefined || value === null || value === '') {
						errors.push({
							row: rowNumber,
							column: dateCol.dateStr,
							field: 'InTime',
							message: `InTime data cannot be empty for date ${dateCol.dateStr}. At least 00:00:00 should be present.`
						});
					}
				});
				break;

			case 'OutTime':
				// Validate OutTime row - data cannot be empty (00:00:00 is valid)
				dateColumns.forEach((dateCol) => {
					const value = row[dateCol.colIndex];
					if (value === undefined || value === null || value === '') {
						errors.push({
							row: rowNumber,
							column: dateCol.dateStr,
							field: 'OutTime',
							message: `OutTime data cannot be empty for date ${dateCol.dateStr}. At least 00:00:00 should be present.`
						});
					}
				});
				break;

			case 'TimeSpent':
				// Validate TimeSpent row - data cannot be empty (00:00:00 is valid)
				dateColumns.forEach((dateCol) => {
					const value = row[dateCol.colIndex];

					if (value === undefined || value === null || value === '') {
						errors.push({
							row: rowNumber,
							column: dateCol.dateStr,
							field: 'TimeSpent',
							message: `TimeSpent data cannot be empty for date ${dateCol.dateStr}. At least 00:00:00 should be present.`
						});
					}
				});
				break;

			case 'AttendanceType':
				// Validate AttendanceType row - data cannot be empty
				dateColumns.forEach((dateCol) => {
					const value = row[dateCol.colIndex];
					if (!value || value.toString().trim() === '') {
						errors.push({
							row: rowNumber,
							column: dateCol.dateStr,
							field: 'AttendanceType',
							message: `AttendanceType data cannot be empty for date ${dateCol.dateStr}`
						});
					}
				});
				break;
		}
	}

	private isRowCompletelyEmpty(row: any[]): boolean {
		return row.every((cell) => cell === undefined || cell === null || cell === '');
	}
}
