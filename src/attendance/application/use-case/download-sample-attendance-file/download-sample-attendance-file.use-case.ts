import { UseCase } from '@/shared/domain/use-case';
import { Result } from '@/shared/domain/result';
import { StorageService } from '@/shared/domain/interfaces/storage-service.interface';
import { FileNotFoundError } from '@/attendance/domain/error/attendance.error';
import { DownloadSampleAttendanceFileResponse } from './download-sample-attendance-file-types';

export class DownloadSampleAttendanceFileUseCase
	implements UseCase<void, DownloadSampleAttendanceFileResponse>
{
	private static readonly S3_FILE_KEY = 'tc_general_files/sample_csv.xlsx';
	private static readonly FILE_NAME = 'sample_csv.xlsx';
	private static readonly CONTENT_TYPE =
		'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

	constructor(private readonly storageService: StorageService) {}

	async execute(): Promise<DownloadSampleAttendanceFileResponse> {
		try {
			console.log('📥 Attempting to download sample attendance file from S3');

			// Retrieve file from S3 using fixed path
			const fileBuffer = await this.storageService.getFile(
				DownloadSampleAttendanceFileUseCase.S3_FILE_KEY
			);

			// Return file buffer with metadata
			return Result.ok({
				fileBuffer,
				fileName: DownloadSampleAttendanceFileUseCase.FILE_NAME,
				contentType: DownloadSampleAttendanceFileUseCase.CONTENT_TYPE
			});
		} catch (error) {
			// Handle file not found or S3 errors
			console.error('❌ Error downloading sample attendance file:');
			console.error('Error:', error);
			if (error instanceof Error) {
				console.error('Error message:', error.message);
				console.error('Error stack:', error.stack);
			}
			return Result.fail(
				new FileNotFoundError('Sample attendance file not found in storage')
			);
		}
	}
}
