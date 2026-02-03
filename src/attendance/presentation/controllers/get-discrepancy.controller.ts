import { GetDiscrepancyUseCaseFactory } from '@/attendance/application/use-case/get-discrepancy/get-discrepancy.use-case.factory';
import { GetDiscrepancyError } from '@/attendance/domain/error/attendance.error';
import { ValidationError } from '@/shared/domain/errors/validation.error';
import { Controller } from '@/shared/presentation/http/controller';
import { HttpRequest } from '@/shared/presentation/http/http-request';
import { HttpResponse } from '@/shared/presentation/http/http-response';
import { GetDiscrepancyMapper } from '@/attendance/presentation/mappers/get-discrepancy.mapper';

export class GetDiscrepancyController implements Controller {
	constructor(
		private readonly getDiscrepancyUseCaseFactory: GetDiscrepancyUseCaseFactory,
	) {}

	async handle(httpRequest: HttpRequest, httpResponse: HttpResponse) {
		try {
			const { organizationId, managerId, date, page, limit, isResolved } = httpRequest.query;

			if (!organizationId || typeof organizationId !== 'string') {
				return httpResponse.badRequest({
					message: 'organizationId is required'
				});
			}

			let parsedDate: Date;
			if (date) {
				parsedDate = new Date(date as string);
				if (isNaN(parsedDate.getTime())) {
					return httpResponse.badRequest({
						message: 'Invalid date format. Use YYYY-MM-DD format (e.g., 2025-10-31)'
					});
				}
			} else {
				parsedDate = new Date();
				parsedDate.setDate(parsedDate.getDate() - 1);
			}

			const getDiscrepancyUseCase = this.getDiscrepancyUseCaseFactory.create();
			const normalizedManagerId =
				typeof managerId === 'string' && managerId.trim() !== '' ? managerId : undefined;

			const pageNum = page && typeof page === 'string' ? parseInt(page) : undefined;
			const limitNum = limit && typeof limit === 'string' ? parseInt(limit) : undefined;

			const isResolvedBool = isResolved === 'true';

			const result = await getDiscrepancyUseCase.execute({
				organizationId: organizationId,
				managerId: normalizedManagerId,
				date: parsedDate,
				page: pageNum,
				limit: limitNum,
				isResolved: isResolvedBool
			});

			if (result.isSuccess) {
				const { discrepancies, total, page, limit } = result.getValue();
				const discrepancyDto = GetDiscrepancyMapper.toDto(discrepancies);

				return httpResponse.ok({
					discrepancies: discrepancyDto,
					total,
					page,
					limit
				});
			}

			const error = result.error();
			if (error instanceof ValidationError) {
				return httpResponse.badRequest({
					message: error.message
				});
			}

			if (error instanceof GetDiscrepancyError) {
				return httpResponse.serverError({
					message: error.message
				});
			}

			return httpResponse.serverError({
				message: 'Failed to get discrepancy'
			});
		} catch (error) {
			return httpResponse.serverError({
				message: 'An unexpected error occurred while fetching discrepancies'
			});
		}
	}
}
