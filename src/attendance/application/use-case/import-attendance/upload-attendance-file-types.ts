import { Result } from '@/shared/domain/result';
import { ValidationError } from '@/shared/domain/errors/validation.error';
import {
	InvalidFileFormatError,
	FileSizeExceededError,
	FileUploadError
} from '@/attendance/domain/error/attendance.error';
import { AttendanceFileUpload } from '@/attendance/domain/entities/attendance-file-upload.entity';

export interface UploadAttendanceFileRequest {
	file: {
		buffer: Buffer;
		originalFileName: string;
		mimeType: string;
		size: number;
	};
	organizationId: string;
}

export type UploadAttendanceFileResponse = Result<
	{ message: string; fileUpload?: AttendanceFileUpload },
	ValidationError | InvalidFileFormatError | FileSizeExceededError | FileUploadError
>;
