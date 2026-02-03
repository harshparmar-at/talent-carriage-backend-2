import { Result } from '@/shared/domain/result';
import { ValidationError } from '@/shared/domain/errors/validation.error';
import { GetDiscrepancyRequest, GetDiscrepancyResponse } from './get-discrepancy-types';
import { UseCase } from '@/shared/domain/use-case';
import { GetDiscrepancyError } from '@/attendance/domain/error/attendance.error';
import { AttendanceRepository } from '@/attendance/domain/interface/repositories/attendance.repository';

export class GetDiscrepancyUseCase
	implements UseCase<GetDiscrepancyRequest, GetDiscrepancyResponse>
{
	constructor(private readonly attendanceRepository: AttendanceRepository) {}

	async execute(request: GetDiscrepancyRequest): Promise<GetDiscrepancyResponse> {
		try {
			const page = request.page && request.page > 0 ? request.page : 1;
			const limit = request.limit && request.limit > 0 ? request.limit : 25;

			const result = await this.attendanceRepository.findDiscrepancies(
				request.organizationId,
				request.managerId,
				request.date,
				page,
				limit,
				request.isResolved
			);

			return Result.ok({
				discrepancies: result.data,
				total: result.total,
				page,
				limit
			});
		} catch (error) {
			if (error instanceof ValidationError) {
				return Result.fail(error);
			}
			return Result.fail(new GetDiscrepancyError());
		}
	}
}
