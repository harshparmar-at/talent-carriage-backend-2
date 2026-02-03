export class ProcessAttendanceError extends Error {
	readonly code: string;

	constructor(
		message: string = 'Failed to process attendance',
		code: string = 'PROCESS_ATTENDANCE_FAILED'
	) {
		super(message);
		this.name = 'ProcessAttendance';
		this.code = code;
	}
}

export class GetDiscrepancyError extends Error {
	readonly code: string;

	constructor(
		message: string = 'Failed to get discrepancy',
		code: string = 'GET_DISCREPANCY_FAILED'
	) {
		super(message);
		this.name = 'GetDiscrepancy';
		this.code = code;
	}
}

export class ResolveDiscrepancyError extends Error {
	readonly code: string;

	constructor(
		message: string = 'Failed to resolve discrepancy',
		code: string = 'RESOLVE_DISCREPANCY_FAILED'
	) {
		super(message);
		this.name = 'ResolveDiscrepancyError';
		this.code = code;
	}
}

export class InvalidDiscrepancyInputError extends Error {
	readonly code: string;

	constructor(message: string, code: string = 'INVALID_DISCREPANCY_INPUT') {
		super(message);
		this.name = 'InvalidDiscrepancyInputError';
		this.code = code;
	}
}

export class InvalidFileFormatError extends Error {
	readonly code: string;

	constructor(
		message: string = 'Invalid file format. Only .csv and .xlsx files are allowed',
		code: string = 'INVALID_FILE_FORMAT'
	) {
		super(message);
		this.name = 'InvalidFileFormatError';
		this.code = code;
	}
}

export class FileSizeExceededError extends Error {
	readonly code: string;

	constructor(
		message: string = 'File size exceeds the maximum limit of 10MB',
		code: string = 'FILE_SIZE_EXCEEDED'
	) {
		super(message);
		this.name = 'FileSizeExceededError';
		this.code = code;
	}
}

export class FileUploadError extends Error {
	readonly code: string;

	constructor(message: string = 'Failed to upload file', code: string = 'FILE_UPLOAD_FAILED') {
		super(message);
		this.name = 'FileUploadError';
		this.code = code;
	}
}

export class GetSwipeRecordsError extends Error {
	readonly code: string;

	constructor(
		message: string = 'Failed to fetch swipe records',
		code: string = 'GET_SWIPE_RECORDS_FAILED'
	) {
		super(message);
		this.name = 'GetSwipeRecordsError';
		this.code = code;
	}
}

export class ExcelValidationError extends Error {
	readonly code: string;
	readonly validationErrors: Array<{
		row: number;
		column?: string;
		field: string;
		message: string;
		value?: any;
	}>;

	constructor(
		validationErrors: Array<{
			row: number;
			column?: string;
			field: string;
			message: string;
			value?: any;
		}>,
		code: string = 'EXCEL_VALIDATION_FAILED'
	) {
		const errorCount = validationErrors.length;
		super(`Excel validation failed with ${errorCount} error(s)`);
		this.name = 'ExcelValidationError';
		this.code = code;
		this.validationErrors = validationErrors;
	}
}

export class FileNotFoundError extends Error {
	readonly code: string;

	constructor(message: string = 'File not found in storage', code: string = 'FILE_NOT_FOUND') {
		super(message);
		this.name = 'FileNotFoundError';
		this.code = code;
	}
}
