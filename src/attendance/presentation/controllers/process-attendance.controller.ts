import { ProcessAttendanceUseCaseFactory } from '@/attendance/application/use-case/process-attendance/process-attendance.use-case.factory';
import { ProcessAttendanceError } from '@/attendance/domain/error/attendance.error';
import { Controller } from '@/shared/presentation/http/controller';
import { HttpRequest } from '@/shared/presentation/http/http-request';
import { HttpResponse } from '@/shared/presentation/http/http-response';

export class ProcessAttendanceController implements Controller {
	constructor(
		private readonly processAttendanceUseCaseFactory: ProcessAttendanceUseCaseFactory
	) {}

	async handle(httpRequest: HttpRequest, httpResponse: HttpResponse) {
		try {
			const processAttendanceUseCase = this.processAttendanceUseCaseFactory.create();
			const result = await processAttendanceUseCase.execute();

			if (result.isSuccess) {
				return httpResponse.ok({ success: true });
			}

			const error = result.error();
			if (error instanceof ProcessAttendanceError) {
				return httpResponse.serverError({
					message: error.message
				});
			}

			return httpResponse.serverError({
				message: error.message
			});
		} catch (error) {
			return httpResponse.serverError({
				message: 'An unexpected error occurred while processing the attendance'
			});
		}
	}
}
