import { DownloadSampleAttendanceFileUseCase } from './download-sample-attendance-file.use-case';
import { S3StorageService } from '@/shared/infrastructure/services/storage.service';

export class DownloadSampleAttendanceFileUseCaseFactory {
	create() {
		const bucketName = process.env.S3_BUCKET_NAME || 'NOT_SET';
		if (bucketName === 'NOT_SET') {
			console.warn(
				'⚠️ S3_BUCKET_NAME not configured. S3 Storage Service will not work correctly.'
			);
		}
		const storageService = new S3StorageService(bucketName);

		return new DownloadSampleAttendanceFileUseCase(storageService);
	}
}
