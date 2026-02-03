import { DownloadSampleAttendanceFileUseCaseFactory } from '@/attendance/application/use-case/download-sample-attendance-file/download-sample-attendance-file.use-case.factory';
import { FileNotFoundError } from '@/attendance/domain/error/attendance.error';
import { Controller } from '@/shared/presentation/http/controller';
import { HttpRequest } from '@/shared/presentation/http/http-request';
import { HttpResponse } from '@/shared/presentation/http/http-response';

export class DownloadSampleAttendanceFileController implements Controller {
	constructor(
		private readonly downloadSampleAttendanceFileUseCaseFactory: DownloadSampleAttendanceFileUseCaseFactory
	) {}

	async handle(httpRequest: HttpRequest, httpResponse: HttpResponse) {
		try {
			const downloadSampleAttendanceFileUseCase =
				this.downloadSampleAttendanceFileUseCaseFactory.create();

			const result = await downloadSampleAttendanceFileUseCase.execute();

			if (result.isSuccess) {
				const { fileBuffer, fileName, contentType } = result.getValue();

				// Access the underlying Express response to set headers and send buffer
				const res = (httpResponse as any).response;
				res.setHeader('Content-Type', contentType);
				res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
				res.setHeader('Content-Length', fileBuffer.length.toString());

				// Send file buffer
				return res.send(fileBuffer);
			}

			const error = result.error();
			if (error instanceof FileNotFoundError) {
				return httpResponse.notFound({
					message: error.message
				});
			}

			return httpResponse.serverError({
				message: 'Failed to download sample attendance file'
			});
		} catch (error) {
			console.error('Unexpected error in DownloadSampleAttendanceFileController:', error);
			return httpResponse.serverError({
				message: 'An unexpected error occurred while downloading the file'
			});
		}
	}
}
