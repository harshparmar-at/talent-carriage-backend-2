import { UseCase } from '@/shared/domain/use-case';
import { Result } from '@/shared/domain/result';
import { ValidationError } from '@/shared/domain/errors/validation.error';
import {
	InvalidFileFormatError,
	FileSizeExceededError,
	FileUploadError,
	ExcelValidationError
} from '@/attendance/domain/error/attendance.error';
import { FileStorageService } from '@/attendance/domain/interface/services/file-storage.service';
import { AttendanceFileUpload } from '@/attendance/domain/entities/attendance-file-upload.entity';
import {
	UploadAttendanceFileRequest,
	UploadAttendanceFileResponse
} from './upload-attendance-file-types';
import { StorageService } from '@/shared/domain/interfaces/storage-service.interface';
import { AttendanceImportService } from '@/attendance/domain/interface/services/attendance-import.service';
import { ProcessAttendanceUseCase } from '@/attendance/application/use-case/process-attendance/process-attendance.use-case';
import { AttendanceValidationService } from '@/attendance/domain/interface/services/attendance-validation.service';
import * as path from 'path';

export class UploadAttendanceFileUseCase
	implements UseCase<UploadAttendanceFileRequest, UploadAttendanceFileResponse>
{
	private static readonly MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB in bytes
	private static readonly ALLOWED_MIME_TYPES = [
		'text/csv',
		'application/vnd.ms-excel',
		'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
	];
	private static readonly ALLOWED_EXTENSIONS = ['.csv', '.xlsx'];

	constructor(
		private readonly fileStorageService: FileStorageService,
		private readonly attendanceImportService: AttendanceImportService,
		private readonly processAttendanceUseCase: ProcessAttendanceUseCase,
		private readonly attendanceValidationService: AttendanceValidationService,
		private readonly storageService: StorageService
	) {}

	async execute(request: UploadAttendanceFileRequest): Promise<UploadAttendanceFileResponse> {
		try {
			// 1. Validate required fields
			this.validateRequiredFields(request);

			// 2. Validate file format
			this.validateFileFormat(request.file.originalFileName, request.file.mimeType);

			// 3. Validate file size
			this.validateFileSize(request.file.size);

			// 4. Validate Excel content
			console.log(`🔍 Validating Excel content...`);
			const validationResult = await this.attendanceValidationService.validateExcel(
				request.file.buffer
			);

			if (!validationResult.isValid) {
				console.error(
					`❌ Excel validation failed with ${validationResult.errors.length} errors`
				);
				throw new ExcelValidationError(validationResult.errors);
			}
			console.log(`✅ Excel validation passed`);

			// 4. Save file based on environment
			if (process.env.NODE_ENV === 'development') {
				// Save file using FileStorageService (Local Storage)
				await this.fileStorageService.saveFile({
					buffer: request.file.buffer,
					originalFileName: request.file.originalFileName,
					mimeType: request.file.mimeType,
					size: request.file.size
				});
				console.log(`💾 File saved locally (Development Mode)`);
			} else {
				// Save to S3 (Standard Storage Service)
				try {
					const now = new Date();
					const year = now.getFullYear();
					const month = String(now.getMonth() + 1).padStart(2, '0');
					const date = String(now.getDate()).padStart(2, '0');

					const fileName = `${Date.now()}-${request.file.originalFileName}`;
					const s3Key = `${request.organizationId}/${year}/${month}/${date}/${fileName}`;

					await this.storageService.upload(
						s3Key,
						request.file.buffer,
						request.file.mimeType
					);
					console.log(`☁️ File uploaded to S3: ${s3Key}`);
				} catch (s3Error) {
					console.error('Failed to upload to S3:', s3Error);
					return Result.fail(new FileUploadError());
				}
			}

			// 5. Create domain entity
			// const fileUpload = AttendanceFileUpload.create({
			// 	fileName: fileStorageResult.fileName,
			// 	originalFileName: request.file.originalFileName,
			// 	fileSize: request.file.size,
			// 	mimeType: request.file.mimeType,
			// 	organizationId: request.organizationId,
			// 	filePath: fileStorageResult.filePath
			// });

			// 6. Trigger import service
			console.log(`🚀 Importing attendance data for organization: ${request.organizationId}`);
			await this.attendanceImportService.importFromExcel(
				request.file.buffer,
				request.organizationId
			);

			// 7. Process attendance records
			console.log(`🔄 Processing attendance records...`);
			const processResult = await this.processAttendanceUseCase.execute();

			if (processResult.isFailure) {
				const errorMessage = processResult.errorMessage();
				console.error(`💥 Process attendance error: ${errorMessage}`);
				throw new Error(`Failed to process attendance: ${errorMessage}`);
			}

			const processedRecords = processResult.getValue();
			console.log(`✅ Successfully processed ${processedRecords.length} attendance records`);

			// 8. Return success result
			return Result.ok({
				message: `File uploaded, imported, and ${processedRecords.length} attendance records processed successfully`
				// fileUpload
			});
		} catch (error) {
			console.error('UseCase Error:', error);
			if (
				error instanceof ValidationError ||
				error instanceof InvalidFileFormatError ||
				error instanceof FileSizeExceededError ||
				error instanceof ExcelValidationError
			) {
				return Result.fail(error);
			}
			// Pass the error message if possible, or fail with FileUploadError
			return Result.fail(new FileUploadError());
		}
	}

	private validateRequiredFields(request: UploadAttendanceFileRequest): void {
		if (!request.organizationId || request.organizationId.trim() === '') {
			throw new ValidationError('Organization ID is required');
		}

		if (!request.file) {
			throw new ValidationError('File is required');
		}

		if (!request.file.buffer || request.file.buffer.length === 0) {
			throw new ValidationError('File buffer is empty');
		}

		if (!request.file.originalFileName) {
			throw new ValidationError('File name is required');
		}
	}

	private validateFileFormat(fileName: string, mimeType: string): void {
		// Check file extension
		const fileExtension = fileName.toLowerCase().substring(fileName.lastIndexOf('.'));
		const hasValidExtension =
			UploadAttendanceFileUseCase.ALLOWED_EXTENSIONS.includes(fileExtension);

		// Check MIME type
		const hasValidMimeType = UploadAttendanceFileUseCase.ALLOWED_MIME_TYPES.includes(mimeType);

		if (!hasValidExtension || !hasValidMimeType) {
			throw new InvalidFileFormatError();
		}
	}

	private validateFileSize(fileSize: number): void {
		if (fileSize > UploadAttendanceFileUseCase.MAX_FILE_SIZE) {
			throw new FileSizeExceededError();
		}

		if (fileSize === 0) {
			throw new ValidationError('File is empty');
		}
	}
}
