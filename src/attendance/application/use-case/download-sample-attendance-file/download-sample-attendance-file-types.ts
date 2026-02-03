import { Result } from '@/shared/domain/result';
import { FileNotFoundError } from '@/attendance/domain/error/attendance.error';

export type DownloadSampleAttendanceFileResponse = Result<
	{
		fileBuffer: Buffer;
		fileName: string;
		contentType: string;
	},
	FileNotFoundError
>;
