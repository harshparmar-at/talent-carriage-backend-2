import { UploadAttendanceFileUseCase } from '@/attendance/application/use-case/import-attendance/upload-attendance-file.use-case';
import { Controller } from '@/shared/presentation/http/controller';
import { HttpRequest } from '@/shared/presentation/http/http-request';
import { HttpResponse } from '@/shared/presentation/http/http-response';
import {
	InvalidFileFormatError,
	FileSizeExceededError,
	ExcelValidationError
} from '@/attendance/domain/error/attendance.error';
import { ValidationError } from '@/shared/domain/errors/validation.error';

export class UploadAttendanceFileController implements Controller {
	constructor(private readonly uploadAttendanceFileUseCase: UploadAttendanceFileUseCase) {}

	async handle(httpRequest: HttpRequest, httpResponse: HttpResponse) {
		try {
			const file = httpRequest.file;
			// Use type assertion if body type is unknown, assuming generic object
			const { organizationId } = httpRequest.body as { organizationId: string };

			if (!file) {
				return httpResponse.badRequest({
					message: 'No file uploaded'
				});
			}

			const result = await this.uploadAttendanceFileUseCase.execute({
				file: {
					buffer: file.buffer,
					originalFileName: file.originalname,
					mimeType: file.mimetype,
					size: file.size
				},
				organizationId
			});

			if (result.isSuccess) {
				const { message /* , fileUpload */ } = result.getValue();
				return httpResponse.created({
					success: true,
					data: {
						message
						// fileId: fileUpload.id,
						// fileName: fileUpload.originalFileName
					}
				});
			}

			const error = result.error();
			if (
				error instanceof ValidationError ||
				error instanceof InvalidFileFormatError ||
				error instanceof FileSizeExceededError
			) {
				return httpResponse.badRequest({
					message: error.message
				});
			}

			if (error instanceof ExcelValidationError) {
				return httpResponse.badRequest({
					message: error.message,
					errors: error.validationErrors
				});
			}

			return httpResponse.serverError({
				message: error instanceof Error ? error.message : 'An unexpected error occurred'
			});
		} catch (error) {
			if (error instanceof ExcelValidationError) {
				return httpResponse.badRequest({
					message: error.message,
					errors: error.validationErrors
				});
			}
			console.error('Unexpected error in UploadAttendanceFileController:', error);
			return httpResponse.serverError({
				message: 'An unexpected error occurred'
			});
		}
	}
}
