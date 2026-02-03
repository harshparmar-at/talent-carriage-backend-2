import { Controller } from '@/shared/presentation/http/controller';
import { HttpRequest } from '@/shared/presentation/http/http-request';
import { HttpResponse } from '@/shared/presentation/http/http-response';
import { GetSwipeRecordsUseCase } from '@/attendance/application/use-case/get-swipe-records/get-swipe-records.use-case';
import { GetSwipeRecordsRequest } from '@/attendance/application/use-case/get-swipe-records/get-swipe-records-types';
import { GetSwipeRecordsMapper } from '@/attendance/presentation/mappers/get-swipe-records.mapper';
import { Response } from 'express';
import { ValidationError } from '@/shared/domain/errors/validation.error';
import { GetSwipeRecordsError } from '@/attendance/domain/error/attendance.error';
import {
	InvalidOrganizationIdError,
	OrganizationNotFoundError
} from '@/organization/domain/error/organization.error';

export class GetSwipeRecordsController implements Controller {
	constructor(private readonly getSwipeRecordsUseCase: GetSwipeRecordsUseCase) {}

	async handle(request: HttpRequest, response: HttpResponse): Promise<Response> {
		const { organizationId, date, page, limit } = request.query;


		const dateObj = date ? new Date(date as string) : undefined;
		if (dateObj && isNaN(dateObj.getTime())) {
			return response.badRequest({
				success: false,
				error: 'Invalid Date format'
			});
		}

		const useCaseRequest: GetSwipeRecordsRequest = {
			organizationId: organizationId as string,
			date: dateObj,
			page: page ? parseInt(page as string, 10) : undefined,
			limit: limit ? parseInt(limit as string, 10) : undefined
		};

		const result = await this.getSwipeRecordsUseCase.execute(useCaseRequest);

		if (result.isFailure) {
			const error = result.error();

			if (error instanceof ValidationError) {
				return response.badRequest({
					error: error.message
				});
			}

			if (error instanceof InvalidOrganizationIdError) {
				return response.badRequest({
					error: error.message
				});
			}

			if (error instanceof OrganizationNotFoundError) {
				return response.notFound({
					error: error.message
				});
			}

			if (error instanceof GetSwipeRecordsError) {
				return response.serverError({
					error: error.message
				});
			}

			return response.badRequest({
				error: result.errorMessage()
			});
		}

		const { swipeRecords, total, page: currentPage, limit: currentLimit } = result.getValue();

		return response.ok({
			swipeRecords: GetSwipeRecordsMapper.toDto(swipeRecords),
			total,
			page: currentPage,
			limit: currentLimit
		});
	}
}
