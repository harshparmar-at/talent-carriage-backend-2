import { Controller } from '@/shared/presentation/http/controller';
import { HttpRequest } from '@/shared/presentation/http/http-request';
import { HttpResponse } from '@/shared/presentation/http/http-response';
import { ResolveDiscrepancyUseCase } from '@/attendance/application/use-case/resolve-discrepancy/resolve-discrepancy.use-case';
import { ValidationError } from '@/shared/domain/errors/validation.error';
import { ResolveDiscrepancyDto } from '@/attendance/application/dtos/resolve-discrepancy.dto';
import { AttendanceStatus } from '@/attendance/domain/interface/types';
import { InvalidDiscrepancyInputError } from '@/attendance/domain/error/attendance.error';

export class ResolveDiscrepancyController implements Controller {
	constructor(private readonly resolveDiscrepancyUseCase: ResolveDiscrepancyUseCase) {}

	async handle(httpRequest: HttpRequest, httpResponse: HttpResponse) {
		try {
			const { attendanceId, status, updatedBy } = httpRequest.body;

			if (!attendanceId) {
				throw new InvalidDiscrepancyInputError('attendanceId is required');
			}
			if (!status) {
				throw new InvalidDiscrepancyInputError('status is required');
			}
			if (!updatedBy) {
				throw new InvalidDiscrepancyInputError('updatedBy is required');
			}

			if (!Object.values(AttendanceStatus).includes(status as AttendanceStatus)) {
				throw new InvalidDiscrepancyInputError(`Invalid status: ${status}`);
			}

			const dto: ResolveDiscrepancyDto = {
				attendanceId,
				status: status as AttendanceStatus,
				updatedBy
			};

			await this.resolveDiscrepancyUseCase.execute(dto);

			return httpResponse.ok({ message: 'Discrepancy resolved successfully' });
		} catch (error) {
			if (error instanceof ValidationError || error instanceof InvalidDiscrepancyInputError) {
				return httpResponse.badRequest({ message: error.message });
			}
			if (error instanceof Error) {
                if (error.message.includes("not found")) {
                     return httpResponse.badRequest({ message: error.message });
                }
				return httpResponse.serverError({ message: error.message });
			}
			return httpResponse.serverError({ message: 'Unexpected error' });
		}
	}
}
